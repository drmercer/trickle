import { ConvexHttpClient } from 'convex/browser';
import { AddByGrantResult } from '../../../convex/task/addByGrant';
import { API } from '../../../convex/_generated/api';
import clientConfig from '../../../convex/_generated/clientConfig';
import { apiHandler } from '../../../src/backend/apihandler';
import { assertNever } from '../../../src/utils/assert';

/*
Example:

curl -iX POST http://localhost:3000/api/task/add \
  -H 'Authorization: Bearer grant GRANT_KEY_HERE' \
  -H 'Content-Type: application/json' \
  --data-raw '{"task": {"text": "eat dinner"}}'

*/

interface AddTaskParams {
  task: {
    text: string
    urgentAt?: number
  }
}

const handler = apiHandler<AddTaskParams>(async ({ body: params, grantKey }) => {
  const convex = new ConvexHttpClient<API>(clientConfig);
  const result = await convex.mutation('task/addByGrant')({
    ...params.task,
    urgentAt: params.task.urgentAt ?? null,
    grantKey,
  });
  if (result === AddByGrantResult.InvalidGrantKey) {
    return {
      status: 403,
      data: 'Invalid access key provided',
    };
  } else if (result === AddByGrantResult.Success) {
    return { status: 204 };
  } else {
    assertNever(result);
  }
});

export default handler;
