import { ConvexHttpClient } from 'convex/browser';
import { api } from '../../../convex/_generated/api';
import { apiHandler } from '../../backend/apihandler';
import { stripLink } from '../../fn/task/link';
import { tasksStore } from '../../fn/task/store';
import {
  compactProjects,
  type CompactProjectsByParent,
  compactTasksByProject,
  type CompactTasksByProject,
} from '../../types/compacttask';
import {
  isPlanned,
  isUrgent,
  type TaskId,
  isRealTaskId,
} from '../../types/task';
import { headIfArray } from '../../fn/generic/array';
import { isTruthy } from '../../utils/guards';
import type { APIRoute } from 'astro';

/*
Example:

curl -i 'http://trickle.localhost:4321/api/bangle?ak=API_KEY_HERE'

curl -i 'http://trickle.localhost:4321/api/bangle?ak=API_KEY_HERE&c=d:COMPLETING_TASK_ID_HERE'

*/

export interface BangleData {
  t: CompactTasksByProject;
  p: CompactProjectsByParent;
}

export const prerender = false;

export const get: APIRoute = apiHandler<{}, BangleData>(
  async ({ apiKey, url }) => {
    const convex = new ConvexHttpClient(import.meta.env.PUBLIC_CONVEX_URL!);

    const commands: string[][] | undefined = headIfArray(
      url.searchParams.get('c'),
    )
      ?.split(',')
      .map((s) => s.split(':'));
    if (commands) {
      const completed: TaskId[] = commands
        .map(([c, id]) => c === 'd' && (id as TaskId))
        .filter(isTruthy)
        .filter(isRealTaskId);

      await convex.mutation(api.task.update.default, {
        apiKey,
        updates: completed.map((id) => ({
          _id: id,
          complete: true,
        })),
      });
    }

    const result = await convex.query(api.task.list.default, {
      apiKey,
    });
    if (!result) {
      throw new Error('Unauthenticated');
    }
    const [tasks, projects] = result;
    const cleanTasks = tasks
      .filter((t) => isPlanned(t) || isUrgent(t))
      .map((t) => ({
        ...t,
        // strip links on server, for security and for smaller payload (since Bangle can't use them anyway)
        text: stripLink(t.text),
      }));

    const taskStore = tasksStore(cleanTasks, projects);
    const t: CompactTasksByProject = compactTasksByProject(taskStore.byProject);
    const p: CompactProjectsByParent = compactProjects(projects);
    const data: BangleData = {
      t,
      p,
    };
    return {
      data,
    };
  },
);
