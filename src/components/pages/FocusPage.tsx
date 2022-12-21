import { useTaskStore } from "../../db/hooks/taskstore";
import { partition } from "../../fn/generic/array";
import { taskLink } from "../../fn/task/link";
import { isUrgentNow } from "../../fn/task/view";
import { useNow } from "../../hooks/datetime";
import { useBumpUrgentTasksWithSoundAndNotification } from "../../hooks/urgent";
import { isUnplanned, isUrgent } from "../../types/task";
import { AddTaskView } from "../AddTaskView";
import { DebugLinks } from "../DebugLinks";
import { Link } from "../pres/Link";
import { TaskQuickActionsBar } from "../TaskQuickActionsBar";
import { TaskText } from "../TaskText";
import s from './FocusPage.module.css';

export function FocusPage() {

  useBumpUrgentTasksWithSoundAndNotification();

  const { open: tasks, planned: plan } = useTaskStore();
  const unplanned = tasks?.filter(isUnplanned);
  const [scheduled, unscheduled] = unplanned ? partition(unplanned, isUrgent) : [];

  const now = useNow();

  const scheduledCount = scheduled?.length;
  const unscheduledCount = unscheduled?.length;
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
          {tasks && `${plan?.length} items in your plan, ${scheduledCount ? `${scheduledCount} scheduled, and` : ''} ${unscheduledCount} to prioritize later`}
        </div>
        <AddTaskView currentPlan={plan ?? []} />
      </footer>
    </section>
  )
}
