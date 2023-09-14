import { useAutoAnimate } from '@formkit/auto-animate/react';
import { useState } from 'react';
import { useAddProject } from '../../../db/hooks/project';
import {
  useTaskAdd,
  useTaskUpdates,
  useStableKeyGetter,
} from '../../../db/hooks/task';
import {
  useTasksByProject,
  useProjectById,
  useTaskStore,
} from '../../../db/hooks/taskstore';
import { stripLink } from '../../../fn/task/link';
import { sortByUrgentAt } from '../../../fn/task/urgent';
import { useNewTaskPlaceholder } from '../../../hooks/placeholder';
import { Project } from '../../../types/project';
import {
  isPlanned,
  UrgentTask,
  isUnplanned,
  isUrgent,
  Task,
} from '../../../types/task';
import { ProjectBreadcrumbs } from '../../ProjectBreadcrumbs';
import { TaskList } from '../../tasklist/TaskList';
import { TaskListItem } from '../../tasklist/TaskListItem';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { Input } from '../../ui/Input';
import s from './PlanPageContents.module.css';
import { ProjectLink } from '../../ProjectLink';
import { useSelectedProject } from '../../providers/SelectedProjectProvider';

export interface PlanPageProps {
  // nothing
}

export function PlanPageContents({}: PlanPageProps) {
  const projectId = useSelectedProject();
  const tasks: Task[] = useTasksByProject(projectId);
  const project: Project | undefined = useProjectById(projectId);
  const planned = tasks.filter(isPlanned);
  const scheduledUnplanned: UrgentTask[] = tasks
    .filter<Task>(isUnplanned)
    .filter(isUrgent);
  const unscheduledUnplanned = tasks
    .filter(isUnplanned)
    .filter((t) => !isUrgent(t));

  const childProjects = useTaskStore().projects.filter(
    (p) => p.parentProjectId === projectId,
  );
  const addProject = useAddProject();
  const addTask = useTaskAdd();
  const updateTasks = useTaskUpdates();

  const newTaskPlaceholderData = useNewTaskPlaceholder({
    showPlaceholder: true,
    projectId: projectId,
    tasks: planned,
    addTask,
    updateTasks,
  });
  const { addTaskAtPlaceholder, moveTaskToPlaceholder } =
    newTaskPlaceholderData;

  function addProjectInstance(p: Project) {
    return addTaskAtPlaceholder({
      text: p.title,
      instanceOfProject: p.id,
    });
  }

  const [pageRef] = useAutoAnimate();
  const [projectsRef] = useAutoAnimate();
  const [scheduledUnplannedRef] = useAutoAnimate();
  const [unscheduledUnplannedRef] = useAutoAnimate();
  const stableKey = useStableKeyGetter();

  const [selectedTaskId, setSelectedTaskId] = useState<string | undefined>(
    undefined,
  );

  function setTaskIsSelected(t: Task, isSelected: boolean) {
    if (isSelected) {
      setSelectedTaskId(t._id);
    } else if (selectedTaskId === t._id) {
      setSelectedTaskId(undefined);
    }
  }

  return (
    <div className={s.PlanPageContents} ref={pageRef}>
      <h1>
        {project?.title ? stripLink(project.title) + ' activities:' : 'My day'}
      </h1>
      <TaskList
        newTaskPlaceholderData={newTaskPlaceholderData}
        selectedTaskId={selectedTaskId}
        onSelectedChange={setTaskIsSelected}
      />
      {!!scheduledUnplanned.length && (
        <>
          <h2>Scheduled activities:</h2>
          <ul ref={scheduledUnplannedRef} className={s.unsortedTasks}>
            {scheduledUnplanned.sort(sortByUrgentAt).map((t) => (
              <li key={stableKey(t._id)}>
                <TaskListItem
                  task={t}
                  selected={t._id === selectedTaskId}
                  onSelectedChange={setTaskIsSelected}
                  togglePrioritized={() => moveTaskToPlaceholder(t._id)}
                />
              </li>
            ))}
          </ul>
        </>
      )}
      {!!unscheduledUnplanned.length && (
        <>
          <h2>Unprioritized activities:</h2>
          <ul ref={unscheduledUnplannedRef} className={s.unsortedTasks}>
            {unscheduledUnplanned.map((t) => (
              <li key={stableKey(t._id)}>
                <TaskListItem
                  task={t}
                  selected={t._id === selectedTaskId}
                  onSelectedChange={setTaskIsSelected}
                  togglePrioritized={() => moveTaskToPlaceholder(t._id)}
                />
              </li>
            ))}
          </ul>
        </>
      )}
      <h2>Projects</h2>
      <div>
        {!!childProjects.length ? (
          <ul ref={projectsRef} className={s.unsortedTasks}>
            {childProjects.map((p) => (
              <li key={p.id}>
                <Card>
                  <details>
                    <summary>{p.title}</summary>
                    <Button onClick={() => addProjectInstance(p)}>Add</Button>
                    &nbsp;
                    <ProjectLink projectId={p.id}>
                      {`Plan "${p.title}" activities`}
                    </ProjectLink>
                  </details>
                </Card>
              </li>
            ))}
          </ul>
        ) : (
          <p>No projects yet</p>
        )}
        <details>
          <summary>Add a project:</summary>
          <label>
            Project title:
            <Input
              className={s.input}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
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
        </details>
      </div>
    </div>
  );
}
