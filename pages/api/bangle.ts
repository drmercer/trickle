import { ConvexHttpClient } from 'convex/browser';
import { API } from '../../convex/_generated/api';
import { apiHandler } from '../../src/backend/apihandler';
import { tasksStore } from '../../src/fn/task/store';
import { compactTasksByParent, CompactTasksByParent } from '../../src/types/compacttask';

/*
Example:

curl -i http://localhost:3000/api/bangle?g=GRANT_KEY_HERE

*/

export interface BangleData {
  p: CompactTasksByParent
}

export default apiHandler<{}, BangleData>(async ({ grantKey }) => {
  const convex = new ConvexHttpClient<API>(process.env.NEXT_PUBLIC_CONVEX_URL!);
  const tasks = await convex.query('task/list')(
    { grantKey },
  );
  const taskStore = tasksStore(tasks);
  const p: CompactTasksByParent = compactTasksByParent(taskStore.byParent);
  const data: BangleData = {
    p,
  };
  return {
    data,
  };
});
