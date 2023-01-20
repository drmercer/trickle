import { useHeadTaskAncestry } from "../../db/hooks/taskstore";
import { last } from "../../fn/generic/array";
import { stripLink, taskLink } from "../../fn/task/link";
import { isUrgentNow } from "../../fn/task/view";
import { useNow } from "../../hooks/datetime";
import { useBumpUrgentTasksWithSoundAndNotification } from "../../hooks/urgent";
import { sid } from "../../types/task";
import { AddTaskView } from "../AddTaskView";
import { StandardLayout } from "../layouts/StandardLayout";
import { Link } from "../ui/Link";
import { TaskQuickActionsBar } from "../TaskQuickActionsBar";
import { TaskText } from "../TaskText";
import s from './FocusPage.module.css';
import { AppBar } from "../AppBar";
import { Card } from "../ui/Card";

export function FocusPage() {

  useBumpUrgentTasksWithSoundAndNotification();

  const now = useNow();

  const headTaskAncestry = useHeadTaskAncestry();
  const [ancestors, headTask] = last(headTaskAncestry);
  const [headTaskText, link] = headTask ? taskLink(headTask.text) : [];

  return (
    <StandardLayout header={<AppBar />} innerClassName={s.page}>
      <main className={s.main}>
        {!headTask && <div>
          No more planned tasks! <Link href='/app/plan'>Plan more tasks</Link>.
        </div>}
        {headTask && <Card className={s.focusTask}>
          <header>
            <span>
              <Link href='/app/plan'>My plan</Link>
            </span>
            {ancestors.map((a, i) => <span key={sid(a)}>
              {` > `}
              <Link href={`/app/plan/${sid(a)}`}>{stripLink(a.text)}</Link>
            </span>)}
          </header>
          <div className={s.focusTaskTitle} >
            <a href={link} target='_blank' rel='noreferrer'>
              <TaskText>{headTaskText}</TaskText>
            </a>
          </div>
          {isUrgentNow(now)(headTask) && <p className={s.urgent}>
            Urgent as of {new Date(headTask.urgentAt || 0).toLocaleTimeString()}
          </p>}
          <TaskQuickActionsBar t={headTask} />
        </Card>}
      </main>
      <footer className={s.footer}>
        <AddTaskView context={headTask?._id} />
      </footer>
    </StandardLayout>
  )
}
