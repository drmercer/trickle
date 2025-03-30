import type { Task } from '../../src/types/task';
import { withAuth } from '../util/auth';
import { query } from '../_generated/server';
import type { Project } from '../../src/types/project';
import { inflateProject } from '../util/convexproject';
import { getUserTasks } from '../util/listtasks';

export default query(
  withAuth(
    async ({ db, user, connection }): Promise<[Task[], Project[]] | null> => {
      const ownerId = connection?.ownerId ?? user?._id;
      if (!ownerId) {
        return null;
      }

      const tasks = await getUserTasks(ownerId, db);

      const projectDocs = await db
        .query('projects')
        .withIndex('by_owner', (q) =>
          q.eq('ownerId', ownerId).eq('archived', false),
        )
        .collect();
      const projects: Project[] = projectDocs.map(inflateProject);

      return [tasks, projects];
    },
  ),
);
