import {
  getDueAutomaticUpdates,
  getMostRecentInterruption,
  getNextAutomaticUpdateTime,
} from '../fn/task/urgent';
import { useTaskUpdates } from '../db/hooks/task';
import { useEffect, useRef } from 'react';
import type { Task } from '../types/task';
import { useSoundEffect } from './sound';
import { useTaskStore } from '../db/hooks/taskstore';
import { stripLink } from '../fn/task/link';
import { stringifyUserDateTime } from '../utils/userdate';

const NotifyBufferTime = 10 * 60 * 1000; // 10 minutes

export function useBumpUrgentTasks(notifyUser?: (topTask: Task) => void): void {
  const { open: tasks } = useTaskStore();
  const updateTasks = useTaskUpdates();

  // Whenever the plan changes, apply any overdue updates, and schedule the same thing for whenever the next update is due
  useEffect(() => {
    function applyOverdueUpdates() {
      const currentTime = Date.now();
      const updates = getDueAutomaticUpdates(tasks, currentTime);
      if (updates.length) {
        updateTasks(updates);
      }
      // return currentTime so that getDueAutomaticUpdates and getNextAutomaticUpdateTime are called with exactly the same currentTime
      return currentTime;
    }
    // Apply any updates due on page load (or whenever the plan changes)
    const currentTime = applyOverdueUpdates();

    // Schedule a fn to apply whatever updates are due next
    const nextUpdateTime = getNextAutomaticUpdateTime(tasks, currentTime);
    if (nextUpdateTime) {
      const millisUntilNextUpdate = nextUpdateTime - currentTime;
      const handle = setTimeout(applyOverdueUpdates, millisUntilNextUpdate);
      return () => clearTimeout(handle);
    }
  }, [tasks, updateTasks]);

  // Notify user whenever the most recent interruption changes
  const lastNotifyTimeRef = useRef(0);
  useEffect(() => {
    const currentTime = Date.now();
    const mostRecentInterruption = getMostRecentInterruption(
      tasks,
      currentTime,
    );
    if (mostRecentInterruption) {
      const cutoffTime = Math.max(
        currentTime - NotifyBufferTime,
        lastNotifyTimeRef.current,
      );
      const [when, task] = mostRecentInterruption;
      if (when > cutoffTime) {
        notifyUser?.(task);
        lastNotifyTimeRef.current = when;
      }
    }
  });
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

  // Keep track of notifications so we can close them when the window is focused
  const notificationsRef = useRef<Notification[]>([]);

  useBumpUrgentTasks(async (topTask) => {
    playSoundEffect();
    // Fire notification, if possible and desired
    // - Notification ctor is not allowed on mobile
    // - Don't notify if user is currently using Trickle
    const shouldNotify =
      !navigator.userAgent.toLowerCase().includes('mobile') &&
      !document.hasFocus() &&
      (await window.Notification?.requestPermission()) === 'granted';
    if (shouldNotify) {
      const text = stripLink(topTask.text);
      const n = new Notification('Urgent task: ' + text, {
        body:
          'Urgent as of ' +
          stringifyUserDateTime(topTask.urgent?.at ?? new Date()),
        requireInteraction: true,
        // eslint-disable-next-line no-restricted-syntax
        ['timestamp' as any]: topTask.urgent?.at || 0,
        icon: new URL('/favicon.svg', window.location.origin).href,
      });
      n.onclick = () => window.focus();
      notificationsRef.current.push(n);
    }
  });

  useEffect(() => {
    function clearNotifications() {
      notificationsRef.current.forEach((n) => n.close());
      notificationsRef.current = [];
    }
    window.addEventListener('focus', clearNotifications);
    return () => {
      window.removeEventListener('focus', clearNotifications);
    };
  }, []);
}
