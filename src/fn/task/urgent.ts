import {
  isUrgent,
  type Task,
  type TaskUpdate,
  type UrgentTask,
} from '../../types/task';
import { moveTasksToTop } from './plan';
import { getSafeUpdates } from './updates';

const UrgentLookAhead = 10 * 60 * 1000; // 10 mins

export const isUrgentNow = (currentTime: number) => (t: Task) => {
  return isUrgent(t) && t.urgent.at <= currentTime;
};

export const isUrgentSoon = (currentTime: number) => (t: Task) => {
  return (
    isUrgent(t) &&
    !isUrgentNow(currentTime)(t) &&
    t.urgent.at <= currentTime + UrgentLookAhead
  );
};

export function sortByUrgentAt(a: UrgentTask, b: UrgentTask) {
  return a.urgent.at - b.urgent.at;
}

/**
 * Question 1 described in docs/urgent.md
 */
export function getNextAutomaticUpdateTime(
  open: Task[],
  currentTime: number,
): number | undefined {
  const isAlreadyUrgent = isUrgentNow(currentTime);
  const nextUrgentTaskTime = open
    .filter(isUrgent)
    .filter((t) => !isAlreadyUrgent(t))
    .sort(sortByUrgentAt)?.[0]?.urgent.at;
  // include future schedule types here
  return nextUrgentTaskTime;
}

export function getDueAutomaticUpdates(
  open: Task[],
  currentTime: number,
): TaskUpdate[] {
  // add other automatic updates here if needed
  return getSafeUpdates(open, (open) => ({
    updates: getDueUrgentUpdates(open, currentTime),
    additions: [],
  })).updates;
}

/**
 * Question 2 described in docs/urgent.md
 */
export function getDueUrgentUpdates(
  open: Task[],
  currentTime: number,
): TaskUpdate[] {
  const isAlreadyUrgent = isUrgentNow(currentTime);
  // move all overdue urgent tasks to the top, but in reverse order - see docs/urgent.md
  const urgentTasks: UrgentTask[] = open
    .filter(isUrgent)
    .filter(isAlreadyUrgent)
    .filter((t) => {
      // only bump tasks that have not been bumped yet
      return (t.urgent.appliedAt || 0) < t.urgent.at;
    })
    .sort((a, b) => -sortByUrgentAt(a, b));

  if (!urgentTasks.length) {
    // short-circuit
    return [];
  }

  const moveUpdates = moveTasksToTop(open, urgentTasks);
  const appliedAtUpdates = urgentTasks.map(
    (t): TaskUpdate => ({
      _id: t._id,
      urgent: {
        ...t.urgent,
        appliedAt: currentTime,
      },
      // Allow snooze to end
      doable: t.doable && {
        ...t.doable,
        appliedAt: currentTime,
      },
    }),
  );
  const updates = moveUpdates.concat(appliedAtUpdates);
  // include future schedule types here
  return updates;
}

/**
 * Question 3 described in docs/urgent.md
 */
export function getMostRecentInterruption(
  open: Task[],
  currentTime: number,
): [when: number, t: Task] | undefined {
  const isAlreadyUrgent = isUrgentNow(currentTime);
  const mostRecent = open
    .filter(isUrgent)
    .filter(isAlreadyUrgent)
    .sort((a, b) => -sortByUrgentAt(a, b))?.[0];
  // include future schedule types here
  return mostRecent && [mostRecent.urgent.at, mostRecent];
}
