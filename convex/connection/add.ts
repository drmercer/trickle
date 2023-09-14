import { NewConnection } from '../../src/types/connection';
import { MutationCtx, mutation } from '../_generated/server';
import { withAuthUser } from '../util/auth';
import { Doc, Id } from '../_generated/dataModel';
import { WithoutSystemFields } from 'convex/server';
import { deflateNewConnection } from '../util/convexconnection';

type P = { params: NewConnection };

// TODO figure out why I have to explicitly type this to get a MutationCtx
export default mutation(
  withAuthUser<Id<'connections'>, MutationCtx, P>(
    async ({ db, user }, { params }: P) => {
      // deflateNewConnection generates a new api key if needed
      const connection: WithoutSystemFields<Doc<'connections'>> =
        deflateNewConnection(params, user._id);
      return db.insert('connections', connection);
    },
  ),
);
