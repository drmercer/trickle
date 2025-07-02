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
  useExtensionsState,
  useExtensionsDispatch,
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
import { Modal } from '../../ui/Modal';
import { Card } from '../../ui/Card';
import { ProjectLink } from '../../ProjectLink';
import { useSelectedProject } from '../../providers/SelectedProjectProvider';
import { ManageExtensions } from '../../extensions/ManageExtensions';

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

  const taskStore = useTaskStore(); // Explicitly define and use this instance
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
      instanceOfProject: p.id,
    });
  }

  const [pageRef] = useAutoAnimate();
  const [projectsRef] = useAutoAnimate();
  const [scheduledUnplannedRef] = useAutoAnimate();
  const [unscheduledUnplannedRef] = useAutoAnimate();
  const stableKey = useStableKeyGetter();

  const extensions = useExtensionsState();
  const dispatchExtensions = useExtensionsDispatch();
  const [isManageExtensionsModalOpen, setIsManageExtensionsModalOpen] =
    useState(false);
  const extensionMenuId = useId();

  const importableExtensions = extensions.filter(
    (ext) =>
      ext.state.manifest?.import && ext.state.manifest.import.trim() !== '',
  );

  useEffect(() => {
    const handleImportMessage = (event: MessageEvent) => {
      if (
        !event.data ||
        typeof event.data !== 'object' ||
        event.data.trickleAction !== 'import' ||
        !Array.isArray(event.data.tasks)
      ) {
        return;
      }

      const openExtension = extensions.find(
        (ext) =>
          ext.state.isOpen &&
          ext.state.manifest?.import &&
          ext.state.manifest.import.trim() !== '',
      );

      if (
        !openExtension ||
        !openExtension.state.iframeEl ||
        event.source !== openExtension.state.iframeEl.contentWindow
      ) {
        return;
      }

      // Check origin
      try {
        const extensionOrigin = new URL(openExtension.url).origin;
        if (event.origin !== extensionOrigin) {
          console.warn(
            `Extension message origin mismatch for import. Expected ${extensionOrigin}, got ${event.origin}`,
          );
          return;
        }
      } catch (e) {
        console.error(
          'Invalid extension URL for origin check during import:',
          openExtension.url,
        );
        return;
      }

      dispatchExtensions({
        type: 'TOGGLE_MODAL',
        payload: { extensionId: openExtension._id, isOpen: false },
      });

      event.data.tasks.forEach((taskString: unknown) => {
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
          // Use addTaskAtPlaceholder instead of addTask
          addTaskAtPlaceholder({
            text: taskText,
            urgent: urgentAt ? { at: urgentAt } : undefined,
            doable: doableAfter ? { at: doableAfter } : undefined,
            instanceOfProject: parsedInstanceOfProject?.id ?? null,
            // displayOrder and projectId are handled by addTaskAtPlaceholder
          });
        }
      });
    };

    window.addEventListener('message', handleImportMessage);

    return () => {
      window.removeEventListener('message', handleImportMessage);
    };
  }, [extensions, dispatchExtensions, addTaskAtPlaceholder, taskStore]);

  return (
    <div ref={pageRef}>
      <h2>
        {project?.title ? stripLink(project.title) + ' activities:' : 'My day'}
      </h2>
      <Button popovertarget={extensionMenuId}>Import</Button>
      <menu id={extensionMenuId} popover="auto">
        {importableExtensions.map((ext) => (
          <li key={ext._id}>
            <Button
              onClick={() =>
                dispatchExtensions({
                  type: 'TOGGLE_MODAL',
                  payload: { extensionId: ext._id, isOpen: true },
                })
              }
            >
              {ext.state.manifest?.import}
            </Button>
          </li>
        ))}
        <li>
          <Button onClick={() => setIsManageExtensionsModalOpen(true)}>
            Manage extensions
          </Button>
        </li>
      </menu>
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
          </div>
        </>
      )}
      <Modal
        open={isManageExtensionsModalOpen}
        onEscape={() => setIsManageExtensionsModalOpen(false)}
      >
        <ManageExtensions />
      </Modal>
    </div>
  );
}
