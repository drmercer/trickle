import { ConvexHttpClient } from 'convex/browser';
import type { NextApiRequest, NextApiResponse } from 'next';
import { AddByGrantResult } from '../../../convex/task/addByGrant';
import { API } from '../../../convex/_generated/api';
import clientConfig from '../../../convex/_generated/clientConfig';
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

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    const params = req.body as AddTaskParams;
    const grantKey = req.headers.authorization?.match(/bearer grant (.*)/i)?.[1]?.trim();
    if (!grantKey) {
      return res.status(401).send('No access key provided');
    }
    const convex = new ConvexHttpClient<API>(clientConfig);
    const result = await convex.mutation('task/addByGrant')({
      ...params.task,
      urgentAt: params.task.urgentAt ?? null,
      grantKey,
    });
    if (result === AddByGrantResult.InvalidGrantKey) {
      return res.status(403).send('Invalid access key provided');
    } else if (result === AddByGrantResult.Success) {
      return res.status(204).send('');
    } else {
      assertNever(result);
    }
  } catch (err) {
    console.error('Caught error in /api/task/add', err)
    return res.status(500).send('Internal server error');
  }
}
