import type { TaskUpdate } from '../../src/types/task';
import { mutation } from "../_generated/server";

export default mutation(async ({ db }, updates: TaskUpdate[]) => {
  for (const update of updates) {
    // TODO check user auth here
    await db.patch(update._id, update);
  }
});
