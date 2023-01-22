import { isUrgentNow } from './../fn/task/view';
import { useTaskUpdates } from "../db/hooks/task";
import { useNow } from "./datetime";
import { useMemo } from 'react';
import { isUrgent, Task } from '../types/task';
import { moveTasksToTop } from '../fn/task/plan';
import { useSafeEffect } from './debug';
import { useSoundEffect } from './sound';
import { useTaskStore } from '../db/hooks/taskstore';
import { stripLink } from '../fn/task/link';

export function useBumpUrgentTasks(callback?: (topTask: Task) => void): void {
  const { open: tasks, planned: plan } = useTaskStore();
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
        callback?.(urgent[0]);
      }
    }
  }, [updateTasks, urgent, plan, callback])
}

export function useBumpUrgentTasksWithSoundAndNotification(): void {
  /*
   * Source: https://opengameart.org/content/short-alarm
   * Some other CC0 sound effect options:
   * https://opengameart.org/content/ui-sounds-0
   * https://opengameart.org/content/doorbell-ring
   * https://opengameart.org/content/church-bell
   * https://opengameart.org/content/warning-noise
   * https://opengameart.org/content/alarm-1
  */
  const playSoundEffect = useSoundEffect('/alarm2.mp3', 2);

  useBumpUrgentTasks(async (topTask) => {
    playSoundEffect();
    // Fire notification, if possible and desired
    // - Notification ctor is not allowed on mobile)
    // - Don't notify if user is currently using Trickle
    const shouldNotify =
      !navigator.userAgent.toLowerCase().includes('mobile') &&
      !document.hasFocus() &&
      (await window.Notification?.requestPermission()) === 'granted'
    if (shouldNotify) {
      const text = stripLink(topTask.text);
      const n = new Notification('Urgent task: ' + text, {
        body: 'Urgent as of ' + new Date(topTask.urgentAt || 0).toLocaleTimeString(),
        requireInteraction: true,
        timestamp: topTask.urgentAt || 0,
      });
      n.onclick = () => window.focus();
    }
  })
}
