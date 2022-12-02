import { isUrgentNow } from './../fn/task/view';
import { useTaskList, useTaskUpdates } from "../db/hooks/task";
import { useNow } from "./datetime";
import { useEffect, useMemo } from 'react';
import { applyUpdates, isPlanned, isUrgent, TaskUpdate } from '../types/task';
import { moveTasksToTop, moveTaskToIdx } from '../fn/task/plan';

export function useBumpUrgentTasks(workspaceId: string): void {
  const tasks = useTaskList(workspaceId)?.filter(t => !t.complete);
  const plan = tasks?.filter(isPlanned);
  const updateTasks = useTaskUpdates();

  const now = useNow();

  const urgent = useMemo(
    () => tasks?.filter(isUrgent)
      .filter(isUrgentNow(now))
      .sort((a, b) => a.urgentAt - b.urgentAt),
    [tasks, now]
  );

  useEffect(() => {
    if (urgent?.length && plan) {
      const updates = moveTasksToTop(plan, urgent);
      updateTasks(updates);
    }
  }, [updateTasks, urgent, plan])
}
