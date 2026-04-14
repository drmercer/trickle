import type { ProjectId } from '../../types/project';
import {
  type Task,
  type TaskId,
  type TaskUpdate,
  type TaskUpdatesAndAdditionsWithIds,
  applyUpdates,
  applyUpdatesAndAdditions,
  newTempTaskId,
  sortByDisplayOrder,
  type TempTaskId,
} from '../../types/task';
import { isTruthy } from '../../utils/guards';
import { activeTaskAncestry } from './active';
import { defaultPlanningText } from './planning';
import { byIdFn, byProjectFn } from './store';
import { getSafeUpdates } from './updates';

interface MutationTriggeredUpdates extends TaskUpdatesAndAdditionsWithIds {
  newHeadTaskId: TaskId | undefined;
}

export function getMutationTriggeredUpdates(
  open: Task[],
  updates: TaskUpdate[],
  currentTime: number,
  newTasks: Task[] = [],
): MutationTriggeredUpdates {
  return getSafeUpdates(open, (open) =>
    _getMutationTriggeredUpdates(open, updates, currentTime, newTasks),
  );
}

type AutomaticUpdateProducer = (args: {
  activeBefore: Task[];
  activeAfter: Task[];
  byProjectAfter: (pid: ProjectId | null) => Task[];
  currentTime: number;
}) => Partial<MutationTriggeredUpdates>;

/** These are the rules for what to do in response to task updates */
const producers: AutomaticUpdateProducer[] = [
  // when the active task is going to change, update any now-doable tasks
  ({ activeBefore, activeAfter, byProjectAfter, currentTime }) => ({
    updates: getActiveTaskChangeUpdates(
      activeBefore,
      activeAfter,
      byProjectAfter,
      currentTime,
    ),
  }),
  // when there isn't going to be an active task, add a "plan my day" task
  ({ activeAfter, currentTime }) => ({
    additions: activeAfter.length
      ? []
      : [
          {
            text: defaultPlanningText(undefined),
            projectId: null,
            displayOrder: 1,
            special: {
              type: 'planning',
              project: null,
            },
            tempId: newTempTaskId(),
            activeSince: currentTime,
          },
        ],
  }),
  // whenever there's a new head task, record the ID
  ({ activeBefore, activeAfter }) => {
    const headTaskId = activeAfter.at(-1)?._id;
    const newHeadTaskId =
      activeBefore.at(-1)?._id !== headTaskId ? headTaskId : undefined;
    return { newHeadTaskId };
  },
  // when the head task changes, track active time
  ({ activeBefore, activeAfter, currentTime }) => {
    const updates: TaskUpdate[] = [];

    const oldHead = activeBefore.at(-1);
    const newHead = activeAfter.at(-1);

    if (oldHead?._id !== newHead?._id) {
      if (oldHead && oldHead.activeSince) {
        updates.push({
          _id: oldHead._id,
          activeTime:
            (oldHead.activeTime ?? 0) + (currentTime - oldHead.activeSince),
          activeSince: null,
        });
      }
      if (newHead && !newHead.activeSince) {
        updates.push({
          _id: newHead._id,
          activeSince: currentTime,
        });
      }
    } else if (newHead && !newHead.activeSince) {
      updates.push({
        _id: newHead._id,
        activeSince: currentTime,
      });
    }

    return { updates };
  },
];

function _getMutationTriggeredUpdates(
  open: Task[],
  updates: TaskUpdate[],
  currentTime: number,
  newTasks: Task[] = [],
): MutationTriggeredUpdates {
  const activeBefore = activeTaskAncestry(byIdFn(open), byProjectFn(open));
  // initial predictions given the original updates
  let updatedOpen = applyUpdates(open, updates)
    .concat(newTasks)
    .filter((t) => !t.complete)
    .sort(sortByDisplayOrder);
  let byProjectAfter = byProjectFn(updatedOpen);
  let activeAfter = activeTaskAncestry(byIdFn(updatedOpen), byProjectAfter);

  const allResults: MutationTriggeredUpdates = {
    additions: [],
    updates: [],
    newHeadTaskId: undefined,
  };

  for (const producer of producers) {
    const produced = producer({
      activeBefore,
      activeAfter,
      byProjectAfter,
      currentTime,
    });
    // update predictions if needed
    if (produced.additions?.length || produced.updates?.length) {
      updatedOpen = applyUpdatesAndAdditions(updatedOpen, {
        additions: produced.additions ?? [],
        updates: produced.updates ?? [],
      });
      byProjectAfter = byProjectFn(updatedOpen);
      activeAfter = activeTaskAncestry(byIdFn(updatedOpen), byProjectAfter);
    }
    // update allResults
    if (produced.additions) {
      allResults.additions.push(...produced.additions);
    }
    if (produced.updates) {
      for (const update of produced.updates) {
        const additionIndex = allResults.additions.findIndex(
          (a) => a.tempId === update._id,
        );
        const newTaskIndex = newTasks.findIndex((n) => n._id === update._id);

        if (additionIndex !== -1) {
          allResults.additions[additionIndex] = {
            ...allResults.additions[additionIndex],
            ...update,
          };
        } else if (newTaskIndex !== -1) {
          // If the update is for a task that was just added by the user,
          // we should actually return it as a new "addition" with the update merged in,
          // because the caller expects additions to contain all fields.
          const newTask = newTasks[newTaskIndex];
          allResults.additions.push({
            // eslint-disable-next-line no-restricted-syntax
            ...(newTask as any),
            ...update,
            tempId: newTask._id as TempTaskId,
          });
        } else {
          allResults.updates.push(update);
        }
      }
    }
    allResults.newHeadTaskId =
      produced.newHeadTaskId ?? allResults.newHeadTaskId;
  }

  if (
    allResults.additions.length ||
    allResults.updates.length ||
    allResults.newHeadTaskId
  ) {
    console.log('mutation-triggered updates:', allResults);
  }

  return allResults;
}

/**
 * When the active task just changed (at a given project "level"), what updates
 * might need to happen?
 */
export function getActiveTaskChangeUpdates(
  activeBefore: Task[],
  activeAfter: Task[],
  byProject: (pid: ProjectId | null) => Task[],
  currentTime: number,
): TaskUpdate[] {
  // apply "doable.appliedAt" on all past-doable tasks in the projects that changed

  const changedProjects = getAffectedProjects(activeBefore, activeAfter);

  return [...changedProjects].flatMap((pid): TaskUpdate[] => {
    const projectPlan = byProject(pid);
    return projectPlan
      .map((t): TaskUpdate | undefined => {
        if (
          t.doable &&
          t.doable.at <= currentTime &&
          (!t.doable.appliedAt || t.doable.appliedAt < t.doable.at)
        ) {
          return {
            _id: t._id,
            doable: {
              ...t.doable,
              appliedAt: currentTime,
            },
          };
        } else {
          return undefined;
        }
      })
      .filter(isTruthy);
  });
}

function getAffectedProjects(
  activeBefore: Task[],
  activeAfter: Task[],
): Set<ProjectId | null> {
  const affected = new Set<ProjectId | null>();

  for (let i = 0; i < Math.max(activeBefore.length, activeAfter.length); i++) {
    const before = activeBefore[i] as Task | undefined;
    const after = activeAfter[i] as Task | undefined;

    if (!before) {
      if (!after) {
        // should never happen but this check gives us type safety anyway
        break;
      } else {
        // project started
        affected.add(after.projectId ?? null);
      }
    } else if (!after) {
      // project ended
      affected.add(before.projectId ?? null);
    } else if (before._id !== after._id) {
      // active task in project(s) changed
      affected.add(before.projectId ?? null);
      affected.add(after.projectId ?? null);
    }
  }
  return affected;
}
