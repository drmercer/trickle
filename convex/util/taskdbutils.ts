import { GenericDatabaseReader, GenericDatabaseWriter } from 'convex/server';
import { TaskId } from '../../src/types/task';
import { DataModel, Doc } from '../_generated/dataModel';
import { UserId } from '../../src/types/user';
import { ConvexError } from 'convex/values';
import { deflateNewProject } from './convexproject';

export async function getTaskById(
  db: GenericDatabaseReader<DataModel>,
  ownerId: UserId,
  taskId: TaskId,
): Promise<Doc<'tasks'>> {
  const t = await db.get(taskId);
  if (!t || t.ownerId !== ownerId) {
    throw new ConvexError('Task not found ' + taskId);
  }
  return t;
}

export async function getOrCreateProjectForTask(
  db: GenericDatabaseWriter<DataModel>,
  ownerId: UserId,
  taskId: TaskId,
): Promise<Doc<'projects'>> {
  const task = await getTaskById(db, ownerId, taskId);
  if (task.instanceOfProject) {
    const p = await db.get(task.instanceOfProject);
    if (!p || p.ownerId !== ownerId) {
      throw new ConvexError('Project not found: ' + task.instanceOfProject);
    }
    return p;
  } else {
    const newProjectId = await db.insert('projects', {
      ownerId: task.ownerId,
      ...deflateNewProject({
        parentProjectId: task.projectId ?? null,
        title: task.text,
      }),
      archived: false,
    });
    await db.patch(task._id, { instanceOfProject: newProjectId });
    const p = await db.get(newProjectId);
    if (!p) {
      throw new ConvexError(
        `Unexpected: can't find new project ${newProjectId}`,
      );
    }
    return p;
  }
}
