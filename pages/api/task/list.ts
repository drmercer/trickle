import { apiHandler } from '../../../src/backend/apihandler';
import { Task, UrgentTask } from '../../../src/types/task';

/*
Example:

curl -i http://localhost:3000/api/task/list?api_key=API_KEY_HERE

*/

export interface TaskListApiResult {
  current?: Task
  scheduled: UrgentTask[]
}

const handler = apiHandler<{}, TaskListApiResult>(async ({ apiKey }) => {
  // const convex = new ConvexHttpClient<API>(process.env.NEXT_PUBLIC_CONVEX_URL!);
  // const tasks = await convex.query(
  //   'task/list',
  //   { apiKey },
  // );
  // const taskStore = tasksStore(tasks);
  // const headTasks = headTaskAncestry(p => taskStore.byParent.get(p) ?? []);
  // const data: TaskListApiResult = {
  //   current: last(headTasks)[1],
  //   scheduled: taskStore.scheduled,
  // }
  // return {
  //   data,
  // };
  throw new Error('Not implemented yet'); // TODO implement with projects
});

export default handler;
