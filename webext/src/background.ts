import { setValue, CurrentTask } from './storage.js';
import './debug.js';
import { getPageRules, isPageAllowed } from './pagerules.js';
import { getCurrentTask, type Task } from './task.js';
import { updateTabsForTaskChange } from './tasktabs.js';
import { getNeverCloseUrls } from './neverclose.js';

console.log('Background Trickle script! ' + new Date().toLocaleTimeString());

chrome.runtime.onMessage.addListener(async (msg) => {
  if (msg.type == '_CurrentTask') {
    await handleTaskMaybeChanged(msg.task);
  } else if (msg.type == '_OpenUrls') {
    const { urls, ifNotExists } = msg as {
      urls: string[];
      ifNotExists: boolean;
    };
    await handleOpenUrls(urls, ifNotExists);
  }
});

chrome.action.onClicked.addListener(async (tab) => {
  chrome.runtime.openOptionsPage();
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.url) {
    await handlePageVisited(tabId, changeInfo.url);
  }
});

async function handleTaskMaybeChanged(newTask: Task) {
  const oldTask: Task | undefined = await getCurrentTask();
  const neverCloseUrls = await getNeverCloseUrls();
  if (newTask._id !== oldTask?._id) {
    console.log(`Task changed to ${newTask.text} (was ${oldTask?.text})`);
    await setValue(CurrentTask, newTask);
    await updateTabsForTaskChange(neverCloseUrls, oldTask, newTask);
  }
}

async function handlePageVisited(tabId: number, url: string) {
  // if the page is only allowed for certain task "tags", and the current task doesn't have that tag, replace the page with a "blocked site" page
  const task = await getCurrentTask();
  if (!task) {
    console.warn('No current task, cannot enforce page rules');
    return;
  }
  const rules = await getPageRules();
  const isAllowed = isPageAllowed(task, rules, url);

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

async function handleOpenUrls(urls: string[], ifNotExists: boolean) {
  // TODO instead of querying tabs directly, remember which tabs were the "task URLs" and which URLs they were opened to.
  const existing = ifNotExists
    ? await chrome.tabs.query({
        url: urls,
      })
    : [];
  for (const url of urls ?? []) {
    const opened = existing.find((t) => t.url == url);
    if (!opened?.id) {
      await chrome.tabs.create({
        url,
      });
    } else {
      await chrome.tabs.update(opened.id, {
        active: true,
      });
      // hopefully this is _wanted_ focus theft...
      await chrome.windows.update(opened.windowId, {
        focused: true,
      });
    }
  }
}
