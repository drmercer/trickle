import { ConvexHttpClient } from 'convex/browser';
import { API } from '../../../convex/_generated/api';
import { apiHandler } from '../../../src/backend/apihandler';
import { last } from '../../../src/fn/generic/array';
import { headTaskAncestry } from '../../../src/fn/task/parent';
import { tasksStore } from '../../../src/fn/task/store';
import { Task, UrgentTask } from '../../../src/types/task';

/*
Example:

curl -i http://localhost:3000/api/task/list?grant=GRANT_KEY_HERE

*/

export interface TaskListApiResult {
  current?: Task
  scheduled: UrgentTask[]
}

const handler = apiHandler<{}, TaskListApiResult>(async ({ grantKey }) => {
  const convex = new ConvexHttpClient<API>(process.env.NEXT_PUBLIC_CONVEX_URL!);
  const tasks = await convex.query('task/list')(
    { grantKey },
  );
  const taskStore = tasksStore(tasks);
  const headTasks = headTaskAncestry(p => taskStore.byParent.get(p) ?? []);
  const data: TaskListApiResult = {
    current: last(headTasks)[1],
    scheduled: taskStore.scheduled,
  }
  return {
    data,
  };
});

export default handler;
