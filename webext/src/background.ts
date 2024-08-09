import { appendHistoryEntry, getHistory } from './history.js';
import { setValue, CurrentTask } from './storage.js';
import './debug.js';
import { TRICKLE_ORIGIN } from './shared.js';
import { isPageAllowed, PageRules } from './pagerules.js';
import { getCurrentTask, Task } from './task.js';

console.log('Background Trickle script! ' + new Date().toLocaleTimeString());

chrome.runtime.onMessage.addListener(async (msg) => {
  await handleTaskMaybeChanged(msg.task);
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.url) {
    await handlePageVisited(tabId, changeInfo.url);
  }
});

async function handleTaskMaybeChanged(newTask: Task) {
  console.log('Task changed to ', newTask.text);
  const oldTask: Task | undefined = await getCurrentTask();
  if (newTask._id !== oldTask?._id) {
    await setValue(CurrentTask, newTask);
    console.log('Current task changed:', newTask.text);
    if (oldTask) {
      const oldTaskTabs = (await chrome.tabs.query({ pinned: false })).filter(
        (t) =>
          !!t.id &&
          t.id !== chrome.tabs.TAB_ID_NONE &&
          !!t.url &&
          !t.url.startsWith(TRICKLE_ORIGIN) &&
          t.url !== 'about:blank', // Trickle doc-PIP windows have this URL
      );
      if (oldTaskTabs.length > 0) {
        await chrome.tabs.remove(oldTaskTabs.map((t) => t.id!));
      }
      // store old task with tab URLs
      await appendHistoryEntry({
        taskId: oldTask._id,
        taskTitle: oldTask.text,
        tabs: oldTaskTabs.map((t) => ({
          title: t.title!,
          url: t.url!,
        })),
      });
    }
    const history = await getHistory();
    // restore most recent tab URLs for the new task
    const newTaskTabUrls: string[] =
      history
        .findLast((entry) => entry.taskId === newTask._id)
        ?.tabs?.map((t) => t.url) ?? [];
    // - if task includes a URL, and it's not already in the list, add it.
    const taskUrls = newTask.text.match(/https?:\/\/\S+/g) ?? [];
    for (const taskUrl of taskUrls) {
      if (!newTaskTabUrls.includes(taskUrl)) {
        newTaskTabUrls.push(taskUrl);
      }
    }
    await Promise.all(
      newTaskTabUrls.map((url) => {
        return chrome.tabs.create({
          url,
          active: false,
        });
      }),
    );
  }
}

const pageRules: PageRules[] = [
  { tag: 'chat', allowedUrls: ['https://chat.mercerfamily.page'] },
];

async function handlePageVisited(tabId: number, url: string) {
  // if the page is only allowed for certain task "tags", and the current task doesn't have that tag, replace the page with a "blocked site" page
  const task = await getCurrentTask();
  if (!task) {
    console.warn('No current task, cannot enforce page rules');
    return;
  }
  const isAllowed = isPageAllowed(task, pageRules, url);

  if (!isAllowed) {
    const blockPageUrl = new URL(
      chrome.runtime.getURL('src/pages/blockedpage.html'),
    );
    blockPageUrl.searchParams.set('url', url);
    await chrome.tabs.update(tabId, {
      url: blockPageUrl.href,
    });
  }
}
