import { mutation } from "../_generated/server";
import { Id } from "../_generated/dataModel";

export default mutation(async ({ db }, secret: string) => {
  const SECRET = (globalThis as any).process.env.ADMIN_SECRET as string;

  if (SECRET && SECRET === secret) {
    let cleanedCount = 0;
    for await (const task of db.query('tasks')) {
      const parentId = task.parentId;
      if (typeof parentId === 'string') {
        await db.patch(task._id, {
          parentId: new Id('tasks', parentId),
        });
        cleanedCount++;
      }
    };
    return `Cleaned ${cleanedCount} tasks!`;
  } else {
    return null;
  }
});
