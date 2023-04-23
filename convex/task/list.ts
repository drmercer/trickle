import { sortByDisplayOrder, Task } from "../../src/types/task";
import { withAuth } from "../util/auth";
import { inflateTask } from "../util/convextask";
import { query } from "../_generated/server";
import { Project } from "../../src/types/project";
import { inflateProject } from "../util/convexproject";

export default query(withAuth(async ({ db, user, connection }): Promise<[Task[], Project[]]> => {
  const ownerId = connection?.ownerId ?? user?._id;
  if (!ownerId) {
    throw new Error('Not authenticated');
  }
  const documents = await db.query("tasks")
    .withIndex('by_owner', q =>
      // "complete" field is sorted like undefined, false, true
      q.eq('ownerId', ownerId).lt("complete", true)
    )
    .collect();
  const tasks: Task[] = documents
    .map(inflateTask)
    .sort(sortByDisplayOrder);

  const projectDocs = await db.query('projects')
    .withIndex('by_owner', q =>
      q.eq('ownerId', ownerId).eq("archived", false)
    )
    .collect();
  const projects: Project[] = projectDocs.map(inflateProject);

  return [tasks, projects];
}));
