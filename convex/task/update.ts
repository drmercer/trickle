import type { Task, TaskUpdate } from '../../src/types/task';
import { getAuthUser } from '../util/auth';
import { mutation } from "../_generated/server";

export default mutation(async ({ db, auth }, updates: TaskUpdate[]) => {
  const user = await getAuthUser({ db, auth });
  for (const update of updates) {
    const t: Task | undefined = await db.get(update._id);
    if (!t || !t.ownerId.equals(user._id)) {
      throw new Error('Task not found ' + update._id);
    }
    await db.patch(update._id, update);
  }
});
