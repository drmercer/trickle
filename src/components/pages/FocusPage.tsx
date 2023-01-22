import { useHeadTaskAncestry } from "../../db/hooks/taskstore";
import { taskLink } from "../../fn/task/link";
import { isUrgentNow } from "../../fn/task/view";
import { useNow } from "../../hooks/datetime";
import { useBumpUrgentTasksWithSoundAndNotification } from "../../hooks/urgent";
import { AddTaskView } from "../AddTaskView";
import { StandardLayout } from "../layouts/StandardLayout";
import { Link } from "../ui/Link";
import { TaskQuickActionsBar } from "../TaskQuickActionsBar";
import { TaskText } from "../TaskText";
import s from './FocusPage.module.css';
import { AppBar } from "../AppBar";
import { Card } from "../ui/Card";
import { TaskAncestryBreadcrumbs } from "../TaskAncestryBreadcrumbs";

export function FocusPage() {

  useBumpUrgentTasksWithSoundAndNotification();

  const now = useNow();

  const headTaskAncestry = useHeadTaskAncestry();
  const headTask = headTaskAncestry[headTaskAncestry.length - 1];
  const [headTaskText, link] = headTask ? taskLink(headTask.text) : [];

  return (
    <StandardLayout header={<AppBar />} innerClassName={s.page}>
      <main className={s.main}>
        {!headTask && <div>
          Nothing left in your plan - <Link href='/app/plan'>Plan more activities</Link>.
        </div>}
        {headTask && <Card className={s.focusTask}>
          <header>
            <TaskAncestryBreadcrumbs task={headTask._id} />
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
