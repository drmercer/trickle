import { internalMutation } from "../_generated/server";

export default internalMutation(async ({ db }) => {
  let modified = 0;
  let count = 0;
  const query = db.query('tasks').filter(q => q.neq(q.field('urgentAt'), undefined));
  for await (const task of query) {
    count++;
    if (modified < 1000 && task.urgentAt !== undefined) {
      await db.replace(task._id, {
        ...task,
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
