import { getValue, setValue, TaskHistory } from './storage.js';

export interface HistoryEntry {
  taskId: string;
  taskTitle: string;
  tabs: {
    title: string;
    url: string;
  }[];
}

export async function appendHistoryEntry(
  entry: HistoryEntry,
): Promise<HistoryEntry[]> {
  const history = await getHistory();
  // TODO(maybe?) consolidate any old entries with the same taskId?
  history.push(entry);
  await setValue(TaskHistory, history);
  return history;
}

/**
 * IMPORTANT: if this data is ever shared (with Trickle web), consider stripping out the URLs first (and use the extension to open them).
 */
export async function getHistory(): Promise<HistoryEntry[]> {
  return (await getValue(TaskHistory, [])) as HistoryEntry[];
}
