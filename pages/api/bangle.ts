import { ConvexHttpClient } from 'convex/browser';
import { API } from '../../convex/_generated/api';
import { apiHandler } from '../../src/backend/apihandler';
import { stripLink } from '../../src/fn/task/link';
import { tasksStore } from '../../src/fn/task/store';
import { compactTasksByParent, CompactTasksByParent } from '../../src/types/compacttask';
import { isPlanned, isUrgent } from '../../src/types/task';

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
  const cleanTasks = tasks
    .filter(t => isPlanned(t) || isUrgent(t))
    .map(t => ({
      ...t,
      // strip links on server, for security and for smaller payload (since Bangle can't use them anyway)
      text: stripLink(t.text),
    }))
  const taskStore = tasksStore(cleanTasks);
  const p: CompactTasksByParent = compactTasksByParent(taskStore.byParent);
  const data: BangleData = {
    p,
  };
  return {
    data,
  };
});
