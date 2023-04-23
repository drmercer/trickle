import { ConvexHttpClient } from 'convex/browser';
import { API } from '../../../convex/_generated/api';
import { apiHandler } from '../../../src/backend/apihandler';
import { NewTask } from '../../../src/types/task';

/*
Example:

curl -iX POST http://localhost:3000/api/task/add \
  -H 'Authorization: Bearer API_KEY_HERE' \
  -H 'Content-Type: application/json' \
  --data-raw '{"task": {"text": "eat dinner"}}'

*/

interface AddTaskParams {
  task: NewTask
}

const handler = apiHandler<AddTaskParams>(async ({ body: params, apiKey }) => {
  const convex = new ConvexHttpClient<API>(process.env.NEXT_PUBLIC_CONVEX_URL!);
  await convex.mutation(
    'task/add',
    {
      apiKey,
      t: params.task,
    },
  );
  return { status: 204 };
});

export default handler;
