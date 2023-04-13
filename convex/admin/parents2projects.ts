import { Id } from "../_generated/dataModel";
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

    const parentProjectId = task.parentId ? await migrateToProject(
      task.parentId,
      `${context} -> converting ${taskId}`,
    ) : null;

    const newProjectId = await db.insert('projects', {
      ownerId: task.ownerId,
      title: task.text,
      parentProjectId,
      archived: !!task.complete,
    });
    await db.patch(taskId, {
      instanceOfProject: newProjectId,
    })
    migrated.set(String(taskId), newProjectId);

    return newProjectId;
  }

  for await (const task of db.query('tasks')) {
    const projectId = task.parentId ? await migrateToProject(task.parentId, String(task._id)) : null;
    await db.patch(task._id, {
      parentId: null,
      projectId: projectId,
    });
  };

  return `Migrated ${[...migrated].length} tasks!`;
})
