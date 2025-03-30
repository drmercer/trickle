import { withAuthUser } from '../util/auth';
import { query } from '../_generated/server';
import type { Connection } from '../../src/types/connection';
import { inflateConnection } from '../util/convexconnection';

export default query(
  withAuthUser(async ({ db, user }): Promise<Connection[]> => {
    const docs = await db
      .query('connections')
      .withIndex('by_owner', (q) => q.eq('ownerId', user._id))
      .collect();
    return docs.map(inflateConnection);
  }),
);
