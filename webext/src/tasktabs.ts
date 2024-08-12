import { appendHistoryEntry, getHistory } from './history.js';
import { TRICKLE_ORIGIN } from './shared.js';
import { getValue, GroupIdKey, setValue } from './storage.js';
import { getCurrentTask, Task } from './task.js';

export async function updateTabsForTaskChange(
  oldTask: Task | undefined,
  newTask: Task,
) {
  if (oldTask) {
    const oldTaskTabs = await getOpenTabsForTask(oldTask._id);
    if (oldTaskTabs.length > 0) {
      await chrome.tabs.remove(oldTaskTabs.map((t) => t.id!));
    }
    // clear stored group ID (the group should now be closed)
    await setValue(GroupIdKey, undefined);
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
  const newTabs = await Promise.all(
    newTaskTabUrls.map((url) => {
      return chrome.tabs.create({
        url,
        active: false,
      });
    }),
  );
  // IMPORTANT: if no tabs for the new task, we can't create the group yet. So we do it in markNewTabForCurrentTask() instead.
  if (chrome.tabGroups && newTaskTabUrls.length) {
    const newTabGroupId = await chrome.tabs.group({
      tabIds: newTabs.map((t) => t.id!),
    });
    await chrome.tabGroups.update(newTabGroupId, {
      title: '☂ ' + newTask.text,
      color: 'cyan',
    });
    await setValue(GroupIdKey, newTabGroupId);
  }
}

// TODO this is fired when the tabs are created by the extension... also I get this weird "tabs can only be moved to normal windows" error sometimes
// TODO this grabs trickle tabs too... and probably the PIP "tab" too...
export async function markNewTabForCurrentTask(tab: chrome.tabs.Tab) {
  const currentTask = await getCurrentTask();
  const existingGroupId: number | undefined = (await getValue(
    GroupIdKey,
  )) as any;
  // only group it if we can
  if (chrome.tabGroups && currentTask && tab.groupId === -1 && !!tab.id) {
    let hasExistingGroup = true;
    try {
      hasExistingGroup =
        existingGroupId != null &&
        !!(await chrome.tabGroups.get(existingGroupId));
    } catch {
      hasExistingGroup = false;
    }
    const newGroupId: number = await chrome.tabs.group({
      tabIds: [tab.id],
      groupId: hasExistingGroup ? existingGroupId : undefined,
    });
    await chrome.tabGroups.update(newGroupId, {
      title: '☂ ' + currentTask.text,
      color: 'cyan',
    });
    await setValue(GroupIdKey, newGroupId);
  }
}

async function getOpenTabsForTask(taskId: string): Promise<chrome.tabs.Tab[]> {
  const oldTabGroupId: number = (await getValue(GroupIdKey)) as any;
  if (chrome.tabGroups && oldTabGroupId != null) {
    return await chrome.tabs.query({ groupId: oldTabGroupId });
  } else {
    return (await chrome.tabs.query({ pinned: false })).filter(
      (t) =>
        !!t.id &&
        t.id !== chrome.tabs.TAB_ID_NONE &&
        !!t.url &&
        !t.url.startsWith(TRICKLE_ORIGIN) &&
        t.url !== 'about:blank',
    );
  }
}
