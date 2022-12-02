import { isUrgentNow } from './../fn/task/view';
import { useOpenTasks, usePlannedTasks, useTaskUpdates } from "../db/hooks/task";
import { useNow } from "./datetime";
import { useMemo } from 'react';
import { isUrgent } from '../types/task';
import { moveTasksToTop } from '../fn/task/plan';
import { useSafeEffect } from './debug';

export function useBumpUrgentTasks(workspaceId: string): void {
  const tasks = useOpenTasks(workspaceId);
  const plan = usePlannedTasks(workspaceId);
  const updateTasks = useTaskUpdates();

  const now = useNow();

  const urgent = useMemo(
    () => tasks?.filter(isUrgent)
      .filter(isUrgentNow(now))
      .sort((a, b) => a.urgentAt - b.urgentAt),
    [tasks, now]
  );

  useSafeEffect(() => {
    if (urgent?.length && plan) {
      const updates = moveTasksToTop(plan, urgent);
      if (updates.length) {
        updateTasks(updates);
      }
    }
  }, [updateTasks, urgent, plan])
}
