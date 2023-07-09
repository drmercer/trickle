import { useHeadTask, useTaskStore } from "../../db/hooks/taskstore";
import { stripLink, taskLink } from "../../fn/task/link";
import { isUrgentNow } from "../../fn/task/urgent";
import { useNow } from "../../hooks/datetime";
import { useBumpUrgentTasksWithSoundAndNotification } from "../../hooks/urgent";
import { StandardLayout } from "../layouts/StandardLayout";
import { TaskQuickActionsBar } from "../TaskQuickActionsBar";
import { TaskText } from "../TaskText";
import s from './FocusPage.module.css';
import { AppBar } from "../AppBar";
import { Card } from "../ui/Card";
import { useAutoAnimate } from "@formkit/auto-animate/react";
import { ProjectLink } from "../ProjectLink";
import { PlanPageContents } from "./plan/PlanPageContents";
import { SelectedProjectProvider } from "../providers/SelectedProjectProvider";
import { Project, ProjectId } from "../../types/project";
import { useTaskAdd, useTaskUpdate } from "../../db/hooks/task";
import { InitialGap } from "../../fn/task/plan";
import { NewTask, Task } from "../../types/task";
import { defaultPlanningText } from "../../fn/task/planning";
import { classList } from "../../fn/classlist";
import { usePipMode } from "../../hooks/pip";
import { Button } from "../ui/Button";
import { useCompleteTask } from "../../hooks/quickactions";
import { ReactNode } from "react";
import { stringifyUserDate } from "../../utils/userdate";

interface FocusTaskCardProps {
  headTask: Task
  children?: ReactNode
  startPip?: (pipActive: boolean) => void
  pipActive?: boolean
}

function FocusTaskCard({ headTask, children, startPip, pipActive }: FocusTaskCardProps) {
  const now = useNow();
  const { byProject } = useTaskStore();
  const childrenCount = headTask?.instanceOfProject ? (byProject.get(headTask.instanceOfProject)?.length ?? 0) : undefined;
  const [headTaskText, link] = headTask ? taskLink(headTask.text) : [];

  return <Card className={classList(s.card, s.focusTask, !!children && s.planning)} maxWidth={null}>
    <div className={s.focusTaskTitle} >
      <a href={link} target='_blank' rel='noreferrer'>
        <TaskText>{headTaskText}</TaskText>
      </a>
    </div>
    {isUrgentNow(now)(headTask) && <p className={s.urgent}>
      Urgent as of {stringifyUserDate(headTask.urgentAt ?? new Date())}
    </p>}
    <div className={s.focusTaskFooter}>
      <TaskQuickActionsBar t={headTask} />
      {startPip && (!pipActive ?
        <Button onClick={() => startPip(true)}>Pop-out mode</Button> :
        <Button onClick={() => startPip(false)}>Close pop-out</Button>)}
      {childrenCount !== undefined && <ProjectLink projectId={headTask.instanceOfProject}>({childrenCount})</ProjectLink>}
    </div>
    {children && <>
      <hr />
      {children}
    </>}
  </Card>
}

interface ProjectCardProps {
  p: Project | null
  editPlan: () => void;
  done?: () => void;
}

// TODO move "edit" logic, "done" logic, and project lookup into this component - just pass in the task
function ProjectCard({ p, done, editPlan }: ProjectCardProps) {
  return <Card className={classList(s.card, s.projectCard)} maxWidth={null}>
    {/* TODO replace <details> with custom disclosure so I can use autoAnimate - https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/ */}
    <details>
      <summary>{p ? stripLink(p.title) : 'My day'}</summary>
      <div className={s.buttons}>
        <Button onClick={editPlan}>Edit</Button>
        {done && <Button onClick={done}>Done for now</Button>}
      </div>
    </details>
  </Card>
}

export function FocusPage() {

  useBumpUrgentTasksWithSoundAndNotification();

  const { byProject, projects } = useTaskStore();
  const projectById = (pid: ProjectId | null) => projects.find(p => p.id === pid);
  const { headTask, ancestry } = useHeadTask();
  const addTask = useTaskAdd();
  const [headTaskCardWrapperRef] = useAutoAnimate();
  const [mainRef] = useAutoAnimate();
  const taskUpdate = useTaskUpdate();
  function completeTask(t: Task) {
    taskUpdate({
      _id: t._id,
      complete: true,
    });
  }

  const completeHeadTask = useCompleteTask(headTask);
  const pip = usePipMode(
    headTask && stripLink(headTask.text),
    headTask && projectById(headTask.projectId)?.title,
    () => {
      completeHeadTask?.();
    },
  );

  const planningProjectId = headTask?.special?.type === 'planning' ? headTask.special.project : undefined;

  function planProject(pid: ProjectId | null): void {
    const project = projectById(pid);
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
    addTask(newTask)
  }

  const isPlanning = planningProjectId !== undefined;

  return (
    <SelectedProjectProvider projectId={planningProjectId ?? null} setProjectId={planProject}>
      <StandardLayout header={<AppBar />} innerClassName={s.page}>
        <main className={s.main} ref={mainRef}>
          {/* No tasks */}
          {!headTask && <div>
            Nothing left in your plan - <ProjectLink projectId={null}>Plan more activities</ProjectLink>.
          </div>}
          {/* Focus mode */}
          {headTask && !isPlanning && <div key='focus-cards' className={s.focusTaskWrapper}>
            {/* Extra div because AutoAnimate doesn't like immediately nested refs */}
            <div ref={headTaskCardWrapperRef}>
              <ProjectCard p={null} editPlan={() => planProject(null)}></ProjectCard>
              {ancestry
                .filter(t => t !== headTask)
                .map(t => ({
                  t,
                  p: projectById(t.instanceOfProject)
                }))
                .map(({ t, p }) => (p &&
                  <ProjectCard key={`${t._id}&${p.id}`} p={p} editPlan={() => planProject(p.id)} done={() => completeTask(t)}></ProjectCard>
                ))
              }
              <FocusTaskCard key={headTask._id} headTask={headTask} {...pip} />
            </div>
          </div>}
          {/* Planning mode */}
          {headTask && isPlanning && <div key='planning-card' className={s.focusTaskWrapper}>
            <FocusTaskCard headTask={headTask}>
              {isPlanning && <PlanPageContents key={headTask._id} />}
            </FocusTaskCard>
          </div>}
        </main>
      </StandardLayout>
    </SelectedProjectProvider>
  )
}
