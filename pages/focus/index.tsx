import { Link } from '../../src/components/pres/Link';
import { AddTaskView } from '../../src/components/AddTaskView';
import { TaskQuickActionsBar } from '../../src/components/TaskQuickActionsBar';
import { useOpenTasks, usePlannedTasks } from '../../src/db/hooks/task';
import s from './index.module.css';
import { DebugLinks } from '../../src/components/DebugLinks';
import { isUnplanned } from '../../src/types/task';
import { TaskText } from '../../src/components/TaskText';
import { useBumpUrgentTasksWithSoundAndNotification } from '../../src/hooks/urgent';
import { useNow } from '../../src/hooks/datetime';
import { isUrgentNow } from '../../src/fn/task/view';
import { taskLink } from '../../src/fn/task/link';

export default function Focus() {

  useBumpUrgentTasksWithSoundAndNotification();

  const tasks = useOpenTasks();
  const plan = usePlannedTasks();

  const now = useNow();

  const unplannedCount = tasks?.filter(isUnplanned).length;
  const headTask = plan?.[0];
  const [headTaskText, link] = headTask ? taskLink(headTask.text) : [];

  return (
    <section className={s.page}>
      <header>
        {'You\'re in focus mode | '}
        <Link href='/plan'>
          Exit focus mode
        </Link>
        {' | '}
        <DebugLinks />
      </header>
      <main className={s.main}>
        {!tasks && <div>
          Loading...
        </div>}
        {plan?.length === 0 && <div>
          No more planned tasks! Exit focus mode to continue.
        </div>}
        {headTask && <div className={s.focusTask}>
          <a href={link} target='_blank' rel='noreferrer'>
            <TaskText className={s.focusTaskTitle}>{headTaskText ?? 'Loading...'}</TaskText>
          </a>
          {isUrgentNow(now)(headTask) && <p className={s.urgent}>
            Urgent as of {new Date(headTask.urgentAt || 0).toLocaleTimeString()}
          </p>}
          <TaskQuickActionsBar t={headTask} plan={plan} />
        </div>}
      </main>
      <footer className={s.footer}>
        <div>
          {tasks && `${plan?.length} items in your plan, ${unplannedCount} to prioritize later`}
        </div>
        <AddTaskView currentPlan={plan ?? []} />
      </footer>
    </section>
  )
}
