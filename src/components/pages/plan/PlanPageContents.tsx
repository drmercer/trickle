import { useAutoAnimate } from '../../../deps/autoanimate/react';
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
import {
  useExtensionMessageHandler,
  useExtensions,
} from '../../providers/ExtensionsProvider';
import { useState, useId, useEffect } from 'react';
import { parseUserText } from '../../../fn/task/shorthand';
import { stripLink } from '../../../fn/task/link';
import { sortByUrgentAt } from '../../../fn/task/urgent';
import { useNewTaskPlaceholder } from '../../../hooks/placeholder';
import type { Project } from '../../../types/project';
import {
  isPlanned,
  type UrgentTask,
  isUnplanned,
  isUrgent,
  type Task,
} from '../../../types/task';
import { TaskList } from '../../tasklist/TaskList';
import { TaskListItem } from '../../tasklist/TaskListItem';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { ProjectLink } from '../../ProjectLink';
import { useSelectedProject } from '../../providers/SelectedProjectProvider';
import { ManageExtensionsButton } from './ManageExtensionsButton';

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

  const taskStore = useTaskStore();
  const childProjects = taskStore.projects.filter(
    (p) => p.parentProjectId === projectId,
  );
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
      instanceOfProject: p._id,
    });
  }

  const [pageRef] = useAutoAnimate();
  const [projectsRef] = useAutoAnimate();
  const [scheduledUnplannedRef] = useAutoAnimate();
  const [unscheduledUnplannedRef] = useAutoAnimate();
  const stableKey = useStableKeyGetter();

  const [extensions, dispatchExtensionAction] = useExtensions();
  const extensionMenuId = useId();

  const importableExtensions = extensions?.filter(
    (ext) =>
      ext.state.manifest?.import && ext.state.manifest.import.trim() !== '',
  );

  useExtensionMessageHandler(({ extension, message, dispatchAction }) => {
    if (message.type === 'import') {
      if (!extension.state.isOpen || !extension.state.manifest?.import) {
        return;
      }
      dispatchAction({
        type: 'TOGGLE_MODAL',
        payload: { extensionId: extension.record._id, isOpen: false },
      });
      message.tasks.forEach((taskString: string) => {
        if (typeof taskString !== 'string') {
          console.warn('Received non-string task in import:', taskString);
          return;
        }
        const {
          taskText,
          urgentAt,
          doableAfter,
          instanceOfProject: parsedInstanceOfProject,
        } = parseUserText(taskString, { projects: taskStore.projects });
        if (taskText) {
          addTaskAtPlaceholder({
            text: taskText,
            urgent: urgentAt ? { at: urgentAt } : undefined,
            doable: doableAfter ? { at: doableAfter } : undefined,
            instanceOfProject: parsedInstanceOfProject?._id ?? null,
          });
        }
      });
    }
  });

  return (
    <div ref={pageRef}>
      <h2>
        {project?.title ? stripLink(project.title) + ' activities:' : 'My day'}
      </h2>
      {importableExtensions && dispatchExtensionAction ? (
        <>
          <Button popovertarget={extensionMenuId}>Import</Button>
          <menu id={extensionMenuId} popover="auto">
            {importableExtensions?.map((ext) => (
              <li key={ext.record._id}>
                <Button
                  onClick={() =>
                    dispatchExtensionAction({
                      type: 'TOGGLE_MODAL',
                      payload: { extensionId: ext.record._id, isOpen: true },
                    })
                  }
                >
                  {ext.state.manifest?.import}
                </Button>
              </li>
            ))}
            <li>
              <ManageExtensionsButton />
            </li>
          </menu>
        </>
      ) : null}
      <TaskList newTaskPlaceholderData={newTaskPlaceholderData} />
      {!!scheduledUnplanned.length && (
        <>
          <h2>Scheduled activities:</h2>
          <ul ref={scheduledUnplannedRef}>
            {scheduledUnplanned.sort(sortByUrgentAt).map((t) => (
              <li key={stableKey(t._id)}>
                <TaskListItem
                  task={t}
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
          <ul ref={unscheduledUnplannedRef}>
            {unscheduledUnplanned.map((t) => (
              <li key={stableKey(t._id)}>
                <TaskListItem
                  task={t}
                  togglePrioritized={() => moveTaskToPlaceholder(t._id)}
                />
              </li>
            ))}
          </ul>
        </>
      )}
      {!!childProjects.length && (
        <>
          <h2>Projects (legacy)</h2>
          <div>
            <ul ref={projectsRef}>
              {childProjects.map((p) => (
                <li key={p._id}>
                  <Card>
                    <details>
                      <summary>{p.title}</summary>
                      <Button onClick={() => addProjectInstance(p)}>Add</Button>
                      &nbsp;
                      <ProjectLink projectId={p._id}>
                        {`Plan "${p.title}" activities`}
                      </ProjectLink>
                    </details>
                  </Card>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
