import { useHeadTaskAncestry, useTaskStore } from "../../db/hooks/taskstore";
import { taskLink } from "../../fn/task/link";
import { isUrgentNow } from "../../fn/task/urgent";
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
import { ProjectBreadcrumbs } from "../ProjectBreadcrumbs";
import { useAutoAnimate } from "@formkit/auto-animate/react";

export function FocusPage() {

  useBumpUrgentTasksWithSoundAndNotification();

  const now = useNow();

  const { byProject } = useTaskStore();
  const headTaskAncestry = useHeadTaskAncestry();
  const headTask = headTaskAncestry[headTaskAncestry.length - 1];
  const [headTaskText, link] = headTask ? taskLink(headTask.text) : [];
  const childrenCount = (headTask?.instanceOfProject && byProject.get(headTask.instanceOfProject)?.length) ?? undefined;
  const [headTaskCardWrapperRef] = useAutoAnimate();

  return (
    <StandardLayout header={<AppBar />} innerClassName={s.page}>
      <main className={s.main} ref={headTaskCardWrapperRef}>
        {!headTask && <div>
          Nothing left in your plan - <Link href='/app/plan'>Plan more activities</Link>.
        </div>}
        {headTask && <Card className={s.focusTask} key={headTask._id}>
          <header>
            <ProjectBreadcrumbs includeSelf project={headTask.projectId} />
          </header>
          <div className={s.focusTaskTitle} >
            <a href={link} target='_blank' rel='noreferrer'>
              <TaskText>{headTaskText}</TaskText>
            </a>
          </div>
          {isUrgentNow(now)(headTask) && <p className={s.urgent}>
            Urgent as of {new Date(headTask.urgentAt || 0).toLocaleTimeString()}
          </p>}
          <div className={s.focusTaskFooter}>
            <TaskQuickActionsBar t={headTask} />
            {childrenCount !== undefined && <Link href={`/app/plan/${headTask._id}`}>({childrenCount})</Link>}
          </div>
        </Card>}
      </main>
      <footer className={s.footer}>
        <AddTaskView prioritizeLater context={headTask?._id} />
      </footer>
    </StandardLayout>
  )
}
