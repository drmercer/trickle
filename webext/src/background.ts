import { setValue, CurrentTask } from './storage.js';
import './debug.js';
import { getPageRules, isPageAllowed } from './pagerules.js';
import { getCurrentTask, Task } from './task.js';
import {
  markNewTabForCurrentTask,
  updateTabsForTaskChange,
} from './tasktabs.js';

console.log('Background Trickle script! ' + new Date().toLocaleTimeString());

chrome.runtime.onMessage.addListener(async (msg) => {
  await handleTaskMaybeChanged(msg.task);
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.url) {
    await handlePageVisited(tabId, changeInfo.url);
  }
});

chrome.tabs.onCreated.addListener(async (tab) => {
  await markNewTabForCurrentTask(tab);
});

async function handleTaskMaybeChanged(newTask: Task) {
  const oldTask: Task | undefined = await getCurrentTask();
  if (newTask._id !== oldTask?._id) {
    console.log(`Task changed to ${newTask.text} (was ${oldTask?.text})`);
    await setValue(CurrentTask, newTask);
    await updateTabsForTaskChange(oldTask, newTask);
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
