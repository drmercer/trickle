import type { Id } from '../../../convex/_generated/dataModel';
import type { ProjectId } from '../../types/project';
import { type Task, type TaskUpdate, applyUpdates } from '../../types/task';
import { isTruthy } from '../../utils/guards';
import { activeTaskAncestry } from './active';
import { byIdFn, byProjectFn } from './store';
import { getSafeUpdatesPlus } from './updates';

export interface MutationTriggeredUpdates {
  updates: TaskUpdate[];
  newHeadTask?: Id<'tasks'>;
}

export function getMutationTriggeredUpdates(
  open: Task[],
  updates: TaskUpdate[],
  currentTime: number,
): MutationTriggeredUpdates {
  return getSafeUpdatesPlus(
    open,
    (open) => _getMutationTriggeredUpdates(open, updates, currentTime),
    (result) => result.updates,
  );
}

function _getMutationTriggeredUpdates(
  open: Task[],
  updates: TaskUpdate[],
  currentTime: number,
): MutationTriggeredUpdates {
  const activeBefore = activeTaskAncestry(byIdFn(open), byProjectFn(open));
  const updatedOpen = applyUpdates(open, updates).filter((t) => !t.complete);
  const byProjectAfter = byProjectFn(updatedOpen);
  const activeAfter = activeTaskAncestry(byIdFn(updatedOpen), byProjectAfter);
  const dueUpdates = getActiveTaskChangeUpdates(
    activeBefore,
    activeAfter,
    byProjectAfter,
    currentTime,
  );
  return {
    updates: dueUpdates,
    // TODO(someday) remove NiceId type and just use Convex Id type everywhere
    newHeadTask: activeAfter[0]?._id as unknown as Id<'tasks'> | undefined,
  };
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
        affected.add(after.projectId);
      }
    } else if (!after) {
      // project ended
      affected.add(before.projectId);
    } else if (before._id !== after._id) {
      // active task in project(s) changed
      affected.add(before.projectId);
      affected.add(after.projectId);
    }
  }
  return affected;
}
