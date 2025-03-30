import { ConvexError } from 'convex/values';
import type { NewProject } from '../../src/types/project';
import type { Doc } from '../_generated/dataModel';
import { type MutationCtx, mutation } from '../_generated/server';
import { withAuth } from '../util/auth';
import { deflateNewProject } from '../util/convexproject';

type P = { p?: NewProject };

export default mutation(
  withAuth<void, MutationCtx, P>(async ({ db, user, connection }, { p }) => {
    if (!p) {
      // TODO use schema validation to not need this
      throw new ConvexError('No NewProject provided');
    }
    const ownerId = connection?.ownerId ?? user?._id;
    if (!ownerId) {
      throw new ConvexError('Not authenticated');
    }
    const message: Omit<Doc<'projects'>, '_id' | '_creationTime'> = {
      ownerId,
      ...deflateNewProject(p),
      archived: false,
    };
    await db.insert('projects', message);
  }),
);
