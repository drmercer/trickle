import { ConvexHttpClient } from 'convex/browser';
import { api } from '../../convex/_generated/api';
import { apiHandler } from '../../src/backend/apihandler';
import { stripLink } from '../../src/fn/task/link';
import { tasksStore } from '../../src/fn/task/store';
import { compactProjects, CompactProjectsByParent, compactTasksByProject, CompactTasksByProject } from '../../src/types/compacttask';
import { isPlanned, isUrgent, TaskId } from '../../src/types/task';
import { headIfArray } from '../../src/fn/generic/array';
import { isTruthy } from '../../src/utils/guards';

/*
Example:

curl -i 'http://localhost:3000/api/bangle?ak=API_KEY_HERE'

curl -i 'http://localhost:3000/api/bangle?ak=API_KEY_HERE&c=d:COMPLETING_TASK_ID_HERE'

*/

export interface BangleData {
  t: CompactTasksByProject
  p: CompactProjectsByParent
}

export default apiHandler<{}, BangleData>(async ({ apiKey, req }) => {
  const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

  const commands: string[][] | undefined = headIfArray(req.query['c'])
    ?.split(',')
    .map(s => s.split(':'));
  if (commands) {
    const completed: TaskId[] = commands
      .map(([c, id]) => c === 'd' && id as TaskId)
      .filter(isTruthy)

    await convex.mutation(api.task.update.default, {
      apiKey,
      updates: completed.map(id => ({
        _id: id,
        complete: true,
      })),
    });
  }

  const [tasks, projects] = await convex.query(
    api.task.list.default,
    { apiKey },
  );
  const cleanTasks = tasks
    .filter(t => isPlanned(t) || isUrgent(t))
    .map(t => ({
      ...t,
      // strip links on server, for security and for smaller payload (since Bangle can't use them anyway)
      text: stripLink(t.text),
    }))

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
});
