import { useId } from 'react';
import { useHeadTask, useTaskStore } from '../db/hooks/taskstore';
import { stripLink } from '../fn/task/link';
import type { Project } from '../types/project';
import type { Task } from '../types/task';
import { useTaskUpdate } from '../db/hooks/task';
import { Button } from './ui/Button';
import { useSetSelectedProject } from './providers/SelectedProjectProvider';

export interface ProjectBreadcrumbsProps {
  // nothing here yet
}

interface Crumb {
  key: string;
  title: string;
  task: Task | undefined;
  project: Project | undefined;
}

export function ProjectBreadcrumbs({}: ProjectBreadcrumbsProps) {
  const { projects } = useTaskStore();
  const { headTask, ancestry } = useHeadTask();
  const editPlan = useSetSelectedProject();

  const taskUpdate = useTaskUpdate();
  function completeTask(t: Task) {
    taskUpdate({
      _id: t._id,
      complete: true,
    });
  }

  const crumbs: Crumb[] = [
    {
      key: 'root',
      title: 'My day',
      task: undefined,
      project: undefined,
    },
    ...ancestry
      .filter((t) => t !== headTask)
      .map((task) => ({
        key: task._id,
        title: stripLink(task.text),
        task,
        project:
          projects.find((p) => p._id === task.instanceOfProject) ?? undefined,
      })),
  ];

  const popoverId = useId();

  return (
    <div>
      {/* TODO add tab aria roles and interactions? */}
      {crumbs.map(({ key, title, task, project }) => {
        const menuId = `project-crumb-menu-${key}-${popoverId}`;
        return (
          <span key={key}>
            {task && ' > '}
            <button
              popoverTarget={menuId}
              aria-label={`Project actions for ${title}`}
              type="button"
            >
              {title}
            </button>
            <menu popover id={menuId}>
              <li>
                <Button onClick={() => editPlan(project?._id ?? null)}>
                  Edit
                </Button>
              </li>
              {task && (
                <li>
                  <Button onClick={() => completeTask(task)}>
                    Done for now
                  </Button>
                </li>
              )}
            </menu>
          </span>
        );
      })}
    </div>
  );
}
