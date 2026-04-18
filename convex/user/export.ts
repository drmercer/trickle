import { query } from '../_generated/server';
import { withAuthUser } from '../util/auth';
import { TrickleJsonFile } from '../../src/types/trckl';

export default query(
  withAuthUser(async ({ db, user }) => {
    const ownerId = user._id;

    const [connections, tasks, projects, activities, extensions] =
      await Promise.all([
        db
          .query('connections')
          .withIndex('by_owner', (q) => q.eq('ownerId', ownerId))
          .collect(),
        db
          .query('tasks')
          .withIndex('by_owner', (q) => q.eq('ownerId', ownerId))
          .collect(),
        db
          .query('projects')
          .withIndex('by_owner', (q) => q.eq('ownerId', ownerId))
          .collect(),
        db
          .query('activities')
          .withIndex('by_owner', (q) => q.eq('ownerId', ownerId))
          .collect(),
        db
          .query('extensions')
          .withIndex('by_owner', (q) => q.eq('ownerId', ownerId))
          .collect(),
      ]);

    const exportData: TrickleJsonFile = {
      connections: {},
      tasks: {},
      projects: {},
      activities: {},
      extensions: {},
    };

    for (const record of connections) {
      const { _id, ownerId: _, ...rest } = record;
      exportData.connections[_id] = rest;
    }
    for (const record of tasks) {
      const { _id, ownerId: _, ...rest } = record;
      exportData.tasks[_id] = rest;
    }
    for (const record of projects) {
      const { _id, ownerId: _, ...rest } = record;
      exportData.projects[_id] = rest;
    }
    for (const record of activities) {
      const { _id, ownerId: _, ...rest } = record;
      exportData.activities[_id] = rest;
    }
    for (const record of extensions) {
      const { _id, ownerId: _, ...rest } = record;
      exportData.extensions[_id] = rest;
    }

    return exportData;
  }),
);
