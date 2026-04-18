import { useCallback } from 'react';
import { useFileData } from '../../fs/TrcklProvider';
import type { Project } from '../../types/project';
import type { Task, TaskUpdatesAndAdditions } from '../../types/task';
import {
  addRecord,
  getRecords,
  patchRecord,
  type RecordPatch,
} from '../../types/trckl';

/**
 * The replacement for useQuery(api.task.list.default, {});
 */
export function useTaskList(): [Task[], Project[]] | null | undefined {
  const { data } = useFileData();
  const tasks = getRecords(data, 'tasks');
  const projects = getRecords(data, 'projects');
  return [tasks as Task[], projects as unknown as Project[]];
}

/**
 * The replacement for useMutation(api.task.update.default).
 *
 * Since this operates on local data, optimistic updates aren't necessary.
 */
export function useTaskMutation() {
  const { updateData } = useFileData();

  return useCallback(
    ({ updates, additions }: TaskUpdatesAndAdditions) => {
      updateData((data) => {
        let newData = data;
        for (const update of updates) {
          newData = patchRecord(
            newData,
            'tasks',
            update as RecordPatch<'tasks'>,
          );
        }
        for (const addition of additions) {
          newData = addRecord(newData, 'tasks', addition);
        }
        return newData;
      });
    },
    [updateData],
  );
}
