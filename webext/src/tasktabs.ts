import { appendHistoryEntry, getHistory } from './history.js';
import { isAllowedToClose } from './neverclose.js';
import { TRICKLE_ORIGIN } from './shared.js';
import type { Task } from './task.js';

export async function updateTabsForTaskChange(
  neverCloseUrls: string[],
  oldTask: Task | undefined,
  newTask: Task,
) {
  if (oldTask) {
    const oldTaskTabs = (await chrome.tabs.query({ pinned: false }))
      .map((t) => ({
        id: t.id!,
        title: t.title!,
        // if a navigation is pending, we want to save that URL instead of the pre-navigation URL
        url: t.pendingUrl ?? t.url ?? 'about:blank',
      }))
      .filter(
        (t) =>
          !!t.id &&
          t.id !== chrome.tabs.TAB_ID_NONE &&
          !t.url.startsWith(TRICKLE_ORIGIN) &&
          isAllowedToClose(neverCloseUrls, t.url) &&
          // trickle doc PIP window shows up as about:blank, so we have to filter this out
          t.url !== 'about:blank',
      );
    if (oldTaskTabs.length > 0) {
      await chrome.tabs.remove(oldTaskTabs.map((t) => t.id));
    }
    // store old task with tab URLs
    await appendHistoryEntry({
      taskId: oldTask._id,
      taskTitle: oldTask.text,
      // store tabs without id (just title and url)
      tabs: oldTaskTabs.map(({ id, ...t }) => t),
    });
  }
  const history = await getHistory();
  // restore most recent tab URLs for the new task
  const newTaskTabUrls: string[] =
    history
      .findLast((entry) => entry.taskId === newTask._id)
      ?.tabs?.map((t) => t.url) ?? [];
  if (newTaskTabUrls.length == 0) {
    // if no tabs were open for the task, and it includes URLs in the text, open them
    const taskTextUrls = newTask.text.match(/https?:\/\/\S+/g) ?? [];
    newTaskTabUrls.push(...taskTextUrls);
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
