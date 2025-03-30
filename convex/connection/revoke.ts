import type { ConnectionId } from '../../src/types/connection';
import { niceIdToConvexId } from '../../src/utils/convex';
import type { Doc } from '../_generated/dataModel';
import { type MutationCtx, mutation } from '../_generated/server';
import { withAuthUser } from '../util/auth';

type P = {
  id: ConnectionId;
};

export default mutation(
  withAuthUser<void, MutationCtx, P>(async ({ db, user }, { id }) => {
    const c: Doc<'connections'> | null = await db.get(
      niceIdToConvexId('connections', id),
    );
    const userId = user._id;
    if (!c) {
      console.error('Connection not found:', id);
    } else if (c.ownerId !== userId) {
      console.error('Connection not owned by user', { id, userId });
    } else {
      db.delete(c._id);
    }
  }),
);
