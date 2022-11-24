import { ConvexHttpClient } from 'convex/browser';
import type { NextApiRequest, NextApiResponse } from 'next';
import { API } from '../../../convex/_generated/api';
import clientConfig from '../../../convex/_generated/clientConfig';
import { Grant, grantIdByKey } from '../../../src/types/grant';
import { NewTask } from '../../../src/types/task';

/*
Example:

curl -iX POST http://localhost:3000/api/task/add \
  -H 'Authorization: Bearer grant CYW0j7tiJRSbv1u507Aw4huWRONG' \
  -H 'Content-Type: application/json' \
  --data-raw '{"task": {"text": "eat dinner"}}'

*/

interface AddTaskParams {
  task: {
    text: string
  }
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    const grantKey = req.headers.authorization?.match(/bearer grant (.*)/i)?.[1]?.trim();
    if (!grantKey) {
      return res.status(401).send('No access key provided');
    }
    const convex = new ConvexHttpClient<API>(clientConfig);
    let grant: Grant | null = null;
    try {
      // TODO this could be sped up by moving the grant check into a new "add task" mutation
      grant = await convex.query('grant/get')(grantIdByKey(grantKey));
      if (!grant) {
        return res.status(401).send('Invalid access key provided');
      }
    } catch (err) {
      console.warn('Grant lookup failed', err);
      return res.status(401).send('Invalid access key provided');
    }

    const params = req.body as AddTaskParams;

    console.log({ params });

    const newTask: NewTask = {
      workspaceId: grant.workspaceId,
      text: params.task.text,
    };

    await convex.mutation('task/add')(newTask);

    return res.status(204).send('');
  } catch (err) {
    console.error('Caught error in /api/task/add', err)
    return res.status(500).send('Internal server error');
  }
}
