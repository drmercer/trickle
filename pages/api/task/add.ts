import { ConvexHttpClient } from 'convex/browser';
import { API } from '../../../convex/_generated/api';
import clientConfig from '../../../convex/_generated/clientConfig';
import { apiHandler } from '../../../src/backend/apihandler';
import { NewTask } from '../../../src/types/task';

/*
Example:

curl -iX POST http://localhost:3000/api/task/add \
  -H 'Authorization: Bearer grant GRANT_KEY_HERE' \
  -H 'Content-Type: application/json' \
  --data-raw '{"task": {"text": "eat dinner"}}'

*/

interface AddTaskParams {
  task: NewTask
}

const handler = apiHandler<AddTaskParams>(async ({ body: params, grantKey }) => {
  const convex = new ConvexHttpClient<API>(clientConfig);
  await convex.mutation('task/add')(
    { grantKey },
    params.task,
  );
  return { status: 204 };
});

export default handler;
