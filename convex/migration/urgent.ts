import { internalMutation } from "../_generated/server";

export default internalMutation(async ({ db }) => {
  let modified = 0;
  let count = 0;
  const query = db.query('tasks').filter(q => q.gt(q.field('urgentAt'), 0));
  for await (const task of query) {
    count++;
    if (modified < 100 && task.urgentAt !== undefined) {
      await db.patch(task._id, {
        urgent: task.urgentAt ? {
          at: task.urgentAt,
          appliedAt: task.urgentAt < Date.now() ? task.urgentAt : undefined,
        } : undefined,
        urgentAt: undefined,
      });
      modified++;
    }
  }

  return {
    modified,
    count,
  };
})
