import { Grant } from "../../src/types/grant";
import { query } from "../_generated/server";

export default query(async ({ db }, workspaceId: string): Promise<Grant[]> => {
  const tasks = await db.query("grants").collect() as Grant[];
  return tasks.filter(t => t.workspaceId === workspaceId);
});
