import { Doc, Id } from "../_generated/dataModel";
import { internalMutation } from "../_generated/server";

export default internalMutation(async ({ db }) => {
  const migrated = new Map<string, Id<'projects'>>();

  async function migrateToProject(taskId: Id<'tasks'>, context: string): Promise<Id<"projects">> {
    const task = await db.get(taskId);
    if (!task) {
      throw new Error(`Task '${taskId} not found! Context: ${context}`)
    }
    const cachedProjectId = migrated.get(String(taskId));
    if (cachedProjectId) {
      return cachedProjectId;
    }

    console.log(`Converting task ${taskId} to project.`, task);

    // Get parent project both the new way (in case this task has already been processed) and the old way (by migrating the parent task)
    const parentProjectId: Id<'projects'> | null = task.projectId || (task.parentId ? await migrateToProject(
      task.parentId,
      `${context} -> ${task.parentId}`,
    ) : null);

    const doc: Omit<Doc<'projects'>, '_creationTime' | '_id'> = {
      ownerId: task.ownerId,
      title: task.text,
      parentProjectId,
      archived: !!task.complete,
    };
    const newProjectId = await db.insert('projects', doc);
    console.log(`Converted task ${taskId} to project ${newProjectId}`, doc);
    await db.patch(taskId, {
      instanceOfProject: newProjectId,
    })
    migrated.set(String(taskId), newProjectId);

    return newProjectId;
  }

  for await (const task of db.query('tasks')) {
    if (task.parentId) {
      console.debug(`Processing task ${task._id}, which has parent ${task.parentId}`);
      const projectId = await migrateToProject(task.parentId, String(task._id));
      console.debug(`  replacing parent ${task.parentId} with project ${projectId}`);
      await db.patch(task._id, {
        parentId: null,
        projectId: projectId,
      });
    }
  };

  console.log('migrated projects:', migrated);

  return `Migrated ${[...migrated].length} tasks!`;
})
