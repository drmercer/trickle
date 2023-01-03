import { ReactNode } from "react";
import { useHeadTaskAncestry, useTaskStore } from "../../db/hooks/taskstore";
import { last } from "../../fn/generic/array";
import { taskLink } from "../../fn/task/link";
import { isUrgentNow } from "../../fn/task/view";
import { useNow } from "../../hooks/datetime";
import { useBumpUrgentTasksWithSoundAndNotification } from "../../hooks/urgent";
import { sid } from "../../types/task";
import { AddTaskView } from "../AddTaskView";
import { DebugLinks } from "../DebugLinks";
import { StandardLayout } from "../layouts/StandardLayout";
import { Link } from "../pres/Link";
import { TaskQuickActionsBar } from "../TaskQuickActionsBar";
import { TaskText } from "../TaskText";
import s from './FocusPage.module.css';

export function FocusPage() {

  useBumpUrgentTasksWithSoundAndNotification();

  const {
    planned: plan,
    scheduledUnplanned: scheduled,
    unscheduledUnplanned: unscheduled,
  } = useTaskStore();

  const now = useNow();

  const scheduledCount = scheduled.length;
  const unscheduledCount = unscheduled.length;
  const headTaskAncestry = useHeadTaskAncestry();
  const [ancestors, headTask] = last(headTaskAncestry);
  const [headTaskText, link] = headTask ? taskLink(headTask.text) : [];

  return (
    <StandardLayout className={s.page}>
      <header>
        {'You\'re in focus mode | '}
        <Link href='/plan'>
          Exit focus mode
        </Link>
        {' | '}
        <DebugLinks />
      </header>
      <main className={s.main}>
        {!headTask && <div>
          No more planned tasks! Exit focus mode to continue.
        </div>}
        {headTask && <div className={s.focusTask}>
          <div>
            <span>
              <Link href='plan'>My plan</Link>
            </span>
            {ancestors.map((a, i) => <span key={sid(a)}>
              {` > `}
              <Link href={`/plan/${sid(a)}`}>{a.text}</Link>
            </span>)}
          </div>
          <a href={link} target='_blank' rel='noreferrer'>
            <TaskText className={s.focusTaskTitle}>{headTaskText}</TaskText>
          </a>
          {isUrgentNow(now)(headTask) && <p className={s.urgent}>
            Urgent as of {new Date(headTask.urgentAt || 0).toLocaleTimeString()}
          </p>}
          <TaskQuickActionsBar t={headTask} />
        </div>}
      </main>
      <footer className={s.footer}>
        <div>
          {`${plan?.length} items in your plan, ${scheduledCount ? `${scheduledCount} scheduled, and` : ''} ${unscheduledCount} to prioritize later`}
        </div>
        <AddTaskView />
      </footer>
    </StandardLayout>
  )
}
