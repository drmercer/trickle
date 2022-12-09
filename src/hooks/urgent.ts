import { isUrgentNow } from './../fn/task/view';
import { useOpenTasks, usePlannedTasks, useTaskUpdates } from "../db/hooks/task";
import { useNow } from "./datetime";
import { useMemo } from 'react';
import { isUrgent } from '../types/task';
import { moveTasksToTop } from '../fn/task/plan';
import { useSafeEffect } from './debug';
import { useSoundEffect } from './sound';

export function useBumpUrgentTasks(workspaceId: string, playSound = true): void {
  const tasks = useOpenTasks(workspaceId);
  const plan = usePlannedTasks(workspaceId);
  const updateTasks = useTaskUpdates();

  /*
   * Source: https://opengameart.org/content/short-alarm
   * Some other CC0 sound effect options:
   * https://opengameart.org/content/ui-sounds-0
   * https://opengameart.org/content/doorbell-ring
   * https://opengameart.org/content/church-bell
   * https://opengameart.org/content/warning-noise
   * https://opengameart.org/content/alarm-1
  */
  const playSoundEffect = useSoundEffect('/alarm.ogg');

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
        if (playSound) {
          playSoundEffect();
        }
      }
    }
  }, [updateTasks, urgent, plan])
}
