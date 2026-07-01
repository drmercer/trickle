import { useCallback } from 'react';
import { useFileData } from '../../fs/TrcklProvider';
import { addRecord, getRecords, type RecordFromFile } from '../../types/trckl';
import type { Task } from '../../types/task';

export type ActivityEntry = RecordFromFile<'activities'>;
export type ActivityWithTask = ActivityEntry & { task: Task };

export function useRecentActivities(): (ActivityEntry | ActivityWithTask)[] {
  const { data } = useFileData();
  const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;

  const activities = getRecords(data, 'activities')
    .filter((a) => a.timestamp >= oneDayAgo)
    .sort((a, b) => a.timestamp - b.timestamp);

  return activities.map((activity) => {
    if (activity.taskId) {
      const task = data.tasks[activity.taskId];
      if (task) {
        return {
          ...activity,
          task: { ...task, _id: activity.taskId } as unknown as Task,
        };
      }
    }
    return activity;
  }) as (ActivityEntry | ActivityWithTask)[];
}

export function useAddDistraction() {
  const { updateData } = useFileData();

  return useCallback(
    async (args: {
      description: string;
      startTime: number;
      endTime: number;
    }) => {
      await updateData((data) => {
        return addRecord(data, 'activities', {
          type: 'distraction',
          timestamp: args.startTime,
          description: args.description,
          duration: args.endTime - args.startTime,
        });
      });
    },
    [updateData],
  );
}
