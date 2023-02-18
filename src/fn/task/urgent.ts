import { applyUpdates, isPlanned, isUrgent, Task, TasksStore, TaskUpdate, UrgentTask } from "../../types/task";
import { moveTasksToTop } from "./plan";

const UrgentLookAhead = 10 * 60 * 1000; // 10 mins

export const isUrgentNow = (currentTime: number) => (t: Task) => {
  return isUrgent(t) && t.urgentAt <= currentTime;
}

export const isUrgentSoon = (currentTime: number) => (t: Task) => {
  return isUrgent(t) && !isUrgentNow(currentTime)(t) && t.urgentAt <= currentTime + UrgentLookAhead;
}

export function sortByUrgentAt(a: UrgentTask, b: UrgentTask) {
  return a.urgentAt - b.urgentAt;
}

/**
 * Question 1 described in docs/urgent.md
 */
export function getNextAutomaticUpdateTime(open: Task[], currentTime: number): number | undefined {
  const isAlreadyUrgent = isUrgentNow(currentTime);
  const nextUrgentTaskTime = open
    .filter(isUrgent)
    .filter(t => !isAlreadyUrgent(t))
    .sort(sortByUrgentAt)?.[0]?.urgentAt;
  // include future schedule types here
  return nextUrgentTaskTime;
}

/**
 * Question 2 described in docs/urgent.md
 */
export function getDueAutomaticUpdates(open: Task[], currentTime: number): TaskUpdate[] {
  const isAlreadyUrgent = isUrgentNow(currentTime);
  // move all overdue urgent tasks to the top, but in reverse order - see docs/urgent.md
  const urgentTasks = open
    .filter(isUrgent)
    .filter(isAlreadyUrgent)
    // TODO exclude tasks that have already notified the user (need to add "applied at" flag/timestamp for urgentAt)
    .sort((a, b) => -sortByUrgentAt(a, b));
  const updates = moveTasksToTop(open.filter(isPlanned), urgentTasks);
  // include future schedule types here
  return updates;
}

/**
 * Question 3 described in docs/urgent.md
 */
export function getMostRecentInterruption(open: Task[], currentTime: number): [when: number, t: Task] | undefined {
  const isAlreadyUrgent = isUrgentNow(currentTime);
  const mostRecent = open
    .filter(isUrgent)
    .filter(isAlreadyUrgent)
    .sort((a, b) => -sortByUrgentAt(a, b))?.[0];
  // include future schedule types here
  return mostRecent && [mostRecent.urgentAt, mostRecent];
}
