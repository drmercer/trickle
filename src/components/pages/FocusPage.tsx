import { useHeadTaskAncestry } from "../../db/hooks/taskstore";
import { last } from "../../fn/generic/array";
import { taskLink } from "../../fn/task/link";
import { isUrgentNow } from "../../fn/task/view";
import { useNow } from "../../hooks/datetime";
import { useBumpUrgentTasksWithSoundAndNotification } from "../../hooks/urgent";
import { sid } from "../../types/task";
import { AddTaskView } from "../AddTaskView";
import { DebugLinks } from "../DebugLinks";
import { StandardLayout } from "../layouts/StandardLayout";
import { Link } from "../ui/Link";
import { TaskQuickActionsBar } from "../TaskQuickActionsBar";
import { TaskText } from "../TaskText";
import s from './FocusPage.module.css';
import { AppBar } from "../AppBar";

export function FocusPage() {

  useBumpUrgentTasksWithSoundAndNotification();

  const now = useNow();

  const headTaskAncestry = useHeadTaskAncestry();
  const [ancestors, headTask] = last(headTaskAncestry);
  const [headTaskText, link] = headTask ? taskLink(headTask.text) : [];

  return (
    <StandardLayout header={<AppBar />} innerClassName={s.page}>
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
        <AddTaskView context={headTask?._id} />
      </footer>
    </StandardLayout>
  )
}
