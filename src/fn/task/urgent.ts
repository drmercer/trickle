import { isPlanned, isUrgent, Task, TaskUpdate, UrgentTask } from "../../types/task";
import { isTruthy } from "../../utils/guards";
import { groupBy } from "../generic/array";
import { moveTasksToTop } from "./plan";
import { getSafeUpdates } from "./updates";

const UrgentLookAhead = 10 * 60 * 1000; // 10 mins

export const isUrgentNow = (currentTime: number) => (t: Task) => {
  return isUrgent(t) && t.urgent.at <= currentTime;
}

export const isUrgentSoon = (currentTime: number) => (t: Task) => {
  return isUrgent(t) && !isUrgentNow(currentTime)(t) && t.urgent.at <= currentTime + UrgentLookAhead;
}

export function sortByUrgentAt(a: UrgentTask, b: UrgentTask) {
  return a.urgent.at - b.urgent.at;
}

/**
 * Question 1 described in docs/urgent.md
 */
export function getNextAutomaticUpdateTime(open: Task[], currentTime: number): number | undefined {
  const isAlreadyUrgent = isUrgentNow(currentTime);
  const nextUrgentTaskTime = open
    .filter(isUrgent)
    .filter(t => !isAlreadyUrgent(t))
    .sort(sortByUrgentAt)?.[0]?.urgent.at;
  // include future schedule types here
  return nextUrgentTaskTime;
}

export function getDueAutomaticUpdates(open: readonly Task[], currentTime: number): TaskUpdate[] {
  const { result: urgentUpdates, optimisticTasks } = getSafeUpdates(open, open => getDueUrgentUpdates(open, currentTime));
  // compute "doable" updates _after_ applying "urgent" updates.
  const { result: doableUpdates } = getSafeUpdates(optimisticTasks, open => getDueNondoableUpdates(open, currentTime));
  return [
    ...urgentUpdates,
    ...doableUpdates,
  ];
}

/**
 * Question 2 described in docs/urgent.md
 */
export function getDueUrgentUpdates(open: readonly Task[], currentTime: number): TaskUpdate[] {
  const isAlreadyUrgent = isUrgentNow(currentTime);
  // move all overdue urgent tasks to the top, but in reverse order - see docs/urgent.md
  const urgentTasks = open
    .filter(isUrgent)
    .filter(isAlreadyUrgent)
    .filter(t => {
      // only bump tasks that have not been bumped yet
      return (t.urgent.appliedAt || 0) < t.urgent.at;
    })
    .sort((a, b) => -sortByUrgentAt(a, b));

  if (!urgentTasks.length) {
    // short-circuit
    return [];
  }

  const updates = moveTasksToTop(open.filter(isPlanned), urgentTasks)
    .map(u => {
      const t = urgentTasks.find(t => t._id === u._id);
      if (!t) {
        // should never happen, but we don't bail out here so that the user still gets reminded in this case
        console.error('Failed to find task for update!!', u);
      }
      return {
        ...u,
        urgent: t?.urgent && {
          ...t.urgent,
          appliedAt: currentTime,
        },
      }
    })
    .filter(isTruthy);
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
  return mostRecent && [mostRecent.urgent.at, mostRecent];
}

export function getDueNondoableUpdates(open: readonly Task[], currentTime: number): TaskUpdate[] {
  const byProject = groupBy(
    open,
    (t) => t.projectId ?? null,
  );
  return [...byProject].flatMap(([_, projectTasks]): TaskUpdate[] => {
    const planned = projectTasks.filter(isPlanned);
    const firstDoableTaskIdx = planned.findIndex(t => !t.doable || t.doable.at <= currentTime);
    if (firstDoableTaskIdx > 0) {
      const firstDoableTask = planned[firstDoableTaskIdx];
      return moveTasksToTop(planned, [firstDoableTask]);
    } else {
      // no updates for this project
      return [];
    }
  })
}
