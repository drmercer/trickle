import { useHeadTask, useTaskStore } from "../../db/hooks/taskstore";
import { taskLink } from "../../fn/task/link";
import { isUrgentNow } from "../../fn/task/urgent";
import { useNow } from "../../hooks/datetime";
import { useBumpUrgentTasksWithSoundAndNotification } from "../../hooks/urgent";
import { StandardLayout } from "../layouts/StandardLayout";
import { TaskQuickActionsBar } from "../TaskQuickActionsBar";
import { TaskText } from "../TaskText";
import s from './FocusPage.module.css';
import { AppBar } from "../AppBar";
import { Card } from "../ui/Card";
import { ProjectBreadcrumbs } from "../ProjectBreadcrumbs";
import { useAutoAnimate } from "@formkit/auto-animate/react";
import { ProjectLink } from "../ProjectLink";
import { PlanPageContents } from "./plan/PlanPageContents";
import { SelectedProjectProvider } from "../providers/SelectedProjectProvider";
import { ProjectId } from "../../types/project";
import { useTaskAdd } from "../../db/hooks/task";
import { InitialGap } from "../../fn/task/plan";
import { NewTask } from "../../types/task";
import { useLogValues } from "../../hooks/debug";
import { defaultPlanningText } from "../../fn/task/planning";
import { classList } from "../../fn/classlist";
import { usePipMode } from "../../hooks/pip";
import { Button } from "../ui/Button";
import { useCompleteTask } from "../../hooks/quickactions";

export function FocusPage() {

  useBumpUrgentTasksWithSoundAndNotification();

  const now = useNow();

  const { byProject, projects } = useTaskStore();
  const { headTask } = useHeadTask();
  const addTask = useTaskAdd();
  const [headTaskText, link] = headTask ? taskLink(headTask.text) : [];
  const childrenCount = headTask?.instanceOfProject ? (byProject.get(headTask.instanceOfProject)?.length ?? 0) : undefined;
  const [headTaskCardWrapperRef] = useAutoAnimate();
  const completeTask = useCompleteTask(headTask);
  const { startPip, pipActive } = usePipMode(headTask?.text, completeTask && (() => {
    completeTask();
  }));

  const planningProjectId = headTask?.special?.type === 'planning' ? headTask.special.project : undefined;

  function planProject(pid: ProjectId | null): void {
    const project = projects.find(p => p.id === pid);
    const parentProjectId = null; // TODO should I put the "plan my tasks" task in a project? No works fairly well, but idk
    const displayOrder = (byProject.get(parentProjectId)?.[0]?.displayOrder ?? 0) - InitialGap;
    const newTask: NewTask = {
      text: defaultPlanningText(project),
      projectId: parentProjectId,
      displayOrder,
      special: {
        type: 'planning',
        project: pid,
      }
    };
    console.log('new task', newTask);
    addTask(newTask)
  }

  const isPlanning = planningProjectId !== undefined;

  useLogValues('head task', headTask, childrenCount)

  return (
    <SelectedProjectProvider projectId={planningProjectId ?? null} setProjectId={planProject}>
      <StandardLayout header={<AppBar />} innerClassName={s.page}>
        <main className={s.main} ref={headTaskCardWrapperRef}>
          {!headTask && <div>
            Nothing left in your plan - <ProjectLink projectId={null}>Plan more activities</ProjectLink>.
          </div>}
          {headTask && <Card className={classList(s.focusTask, isPlanning && s.planning)} key={headTask._id} maxWidth={null}>
            {!isPlanning && <header>
              <ProjectBreadcrumbs includeSelf project={headTask.projectId} />
            </header>}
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
              {!pipActive ?
                <Button onClick={() => startPip(true)}>PIP mode</Button> :
                <Button onClick={() => startPip(false)}>Exit PIP mode</Button>}
              {childrenCount !== undefined && <ProjectLink projectId={headTask.instanceOfProject}>({childrenCount})</ProjectLink>}
            </div>
            {isPlanning && <>
              <hr />
              <PlanPageContents />
            </>}
          </Card>}
        </main>
      </StandardLayout>
    </SelectedProjectProvider>
  )
}
