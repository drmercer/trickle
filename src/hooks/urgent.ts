import { UrgentTask } from './../types/task';
import { isUrgentNow } from './../fn/task/view';
import { useTaskUpdates } from "../db/hooks/task";
import { useNow } from "./datetime";
import { useMemo, useEffect, useRef, useCallback } from 'react';
import { isUrgent, Task } from '../types/task';
import { moveTasksToTop } from '../fn/task/plan';
import { useSafeEffect } from './debug';
import { useSoundEffect } from './sound';
import { useTaskStore } from '../db/hooks/taskstore';
import { stripLink } from '../fn/task/link';
import { takeWhile } from '../fn/generic/array';

export function useBumpUrgentTasks(callback?: (topTask: Task, isLate: boolean) => void): void {
  const { open: tasks, planned: plan } = useTaskStore();
  const updateTasks = useTaskUpdates();

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const scheduleBump = useCallback(function scheduleBump() {
    console.log('scheduleBump called');
    // Called to schedule the next bump
    const now = Date.now();
    const upcoming = tasks?.filter(isUrgent)
      // Don't touch already-urgent tasks, we only want whatever's up next
      .filter(t => !isUrgentNow(now)(t))
      .sort((a, b) => a.urgentAt - b.urgentAt)
    const next = upcoming[0];

    clearTimeout(timeoutRef.current);
    if (next) {
      const urgentAt = next.urgentAt;
      const nextUrgentTasks: UrgentTask[] = takeWhile(upcoming, (t) => t.urgentAt === urgentAt);

      console.log(`bump scheduled in ${((urgentAt - now) / 60 / 1000).toFixed(1)} minutes`);
      timeoutRef.current = setTimeout(() => {
        // move all the nextUrgentTasks to the top
        const updates = moveTasksToTop(plan, nextUrgentTasks);
        if (updates.length) {
          updateTasks(updates);
          // don't notify if it's >10min after the task
          const isLate = (now - urgentAt) > 10 * 60 * 1000;
          callback?.(nextUrgentTasks[0], isLate);
        } else {
          // For example, if the urgent tasks are already at the top
          console.warn(`I thought I was supposed to bump some tasks right now, but there's nothing to do`);
        }
        // Schedule next bump
        scheduleBump();
      }, urgentAt - now);
    }
  }, [callback, plan, tasks, updateTasks]);

  useEffect(() => {
    scheduleBump();

    return () => clearTimeout(timeoutRef.current);
  }, [scheduleBump]);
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

  useBumpUrgentTasks(async (topTask, isLate) => {
    if (!isLate) {
      playSoundEffect();
    }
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
