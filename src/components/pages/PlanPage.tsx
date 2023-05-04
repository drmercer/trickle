import { Link } from '../ui/Link';
import { useCallback, useState } from 'react';
import { AddTaskView } from '../AddTaskView';
import { TaskList } from '../tasklist/TaskList';
import { TaskListItem } from '../tasklist/TaskListItem';
import { isPlanned, isUnplanned, isUrgent, Task, UrgentTask } from '../../types/task';
import { useBumpUrgentTasksWithSoundAndNotification } from '../../hooks/urgent';
import { useProjectById, useTasksByProject, useTaskStore } from '../../db/hooks/taskstore';
import { StandardLayout } from '../layouts/StandardLayout';
import s from './PlanPage.module.css';
import { AppBar } from '../AppBar';
import { useAutoAnimate } from '@formkit/auto-animate/react'
import { stripLink } from '../../fn/task/link';
import { sortByUrgentAt } from '../../fn/task/urgent';
import { Project, ProjectId } from '../../types/project';
import { Input } from '../ui/Input';
import { useAddProject } from '../../db/hooks/project';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { useStableKeyGetter, useTaskAdd } from '../../db/hooks/task';
import { ProjectBreadcrumbs } from '../ProjectBreadcrumbs';
import { getDisplayOrderForMovingToIdx } from '../../fn/task/plan';

export interface PlanPageProps {
  projectId?: ProjectId | null
}

export default function PlanPage({ projectId = null }: PlanPageProps) {
  useBumpUrgentTasksWithSoundAndNotification();

  const tasks: Task[] = useTasksByProject(projectId);
  const project: Project | undefined = useProjectById(projectId);
  const planned = tasks.filter(isPlanned);
  const scheduledUnplanned: UrgentTask[] = tasks.filter<Task>(isUnplanned).filter(isUrgent);
  const unscheduledUnplanned = tasks.filter(isUnplanned).filter(t => !isUrgent(t));

  const childProjects = useTaskStore().projects.filter(p => p.parentProjectId === projectId);
  const addProject = useAddProject();
  const addTask = useTaskAdd();
  const addInstance = useCallback((p: Project) => {
    return addTask({
      projectId,
      text: p.title,
      instanceOfProject: p.id,
      // add to end of plan
      displayOrder: getDisplayOrderForMovingToIdx(planned, planned.length),
    });
  }, [addTask, planned, projectId]);

  const [projectsRef] = useAutoAnimate();
  const [scheduledUnplannedRef] = useAutoAnimate();
  const [unscheduledUnplannedRef] = useAutoAnimate();
  const stableKey = useStableKeyGetter();

  const [selectedTaskId, setSelectedTaskId] = useState<string | undefined>(undefined);

  function setTaskIsSelected(t: Task, isSelected: boolean) {
    if (isSelected) {
      setSelectedTaskId(t._id);
    } else if (selectedTaskId === t._id) {
      setSelectedTaskId(undefined);
    }
  }

  return (
    <StandardLayout header={<AppBar />} innerClassName={s.page}>
      <nav>
        <Link href='/app'>
          Back to focusing
        </Link>
        {' | '}
        <Link href='/app/connections'>
          Manage connections
        </Link>
      </nav>
      <ProjectBreadcrumbs className={s.breadcrumbs} project={projectId} />
      <h1>
        {project?.title ? stripLink(project.title) : 'My plan'}
      </h1>
      <h2>
        Planned activities:
      </h2>
      <TaskList
        projectId={projectId}
        tasks={planned}
        selectedTaskId={selectedTaskId}
        onSelectedChange={setTaskIsSelected}
        allowAddingTasks
      />
      {!!scheduledUnplanned.length && <>
        <h2>
          Scheduled activities:
        </h2>
        <ul ref={scheduledUnplannedRef as any} className={s.unsortedTasks}>
          {scheduledUnplanned.sort(sortByUrgentAt).map(t => (
            <li key={stableKey(t._id)}>
              <TaskListItem
                task={t}
                selected={t._id === selectedTaskId}
                onSelectedChange={setTaskIsSelected}
              />
            </li>
          ))}
        </ul>
      </>}
      <h2>
        Unprioritized activities:
      </h2>
      <ul ref={unscheduledUnplannedRef as any} className={s.unsortedTasks}>
        {unscheduledUnplanned.map(t => (
          <li key={stableKey(t._id)}>
            <TaskListItem
              task={t}
              selected={t._id === selectedTaskId}
              onSelectedChange={setTaskIsSelected}
            />
          </li>
        ))}
      </ul>
      {/* TODO delete this after add-at-pointer works */}
      <AddTaskView defaultProject={project?.id} hideProject />
      <h2>
        Projects
      </h2>
      <div>
        {!!childProjects.length ? <ul ref={projectsRef} className={s.unsortedTasks}>
          {childProjects.map(p => (
            <li key={p.id}>
              <Card>
                <Button onClick={() => addInstance(p)}>Add</Button>
                &nbsp;
                <Link href={`/app/plan/` + p.id}>
                  {p.title}
                </Link>
              </Card>
            </li>
          ))}
        </ul> : <p>No projects yet</p>}
        <label>
          Add a project:
          <Input
            className={s.input}
            onKeyDown={e => {
              if (e.key === "Enter") {
                e.preventDefault();
                addProject({
                  parentProjectId: projectId,
                  title: e.currentTarget.value,
                });
                e.currentTarget.value = '';
                e.currentTarget.focus();
              }
            }}
          />
        </label>
      </div>
    </StandardLayout>
  )
}
