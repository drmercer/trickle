import { useState } from 'react';
import { useHeadTask, useTaskStore } from '../db/hooks/taskstore';
import { stripLink } from '../fn/task/link';
import type { Project } from '../types/project';
import type { Task } from '../types/task';
import { LinkButton } from './ui/LinkButton';
import { useTaskUpdate } from '../db/hooks/task';
import { Button } from './ui/Button';
import { useAutoAnimate } from '../deps/autoanimate/react';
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
  const [selected, setSelected] = useState<string | undefined>();
  const [selectedCrumbRef] = useAutoAnimate();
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
          projects.find((p) => p.id === task.instanceOfProject) ?? undefined,
      })),
  ];

  const selectedCrumb = crumbs.find((c) => c.key === selected);
  const selectedTask = selectedCrumb?.task;

  return (
    <div>
      {/* TODO add tab aria roles and interactions? */}
      {crumbs.map(({ key, title, task }) => (
        <span key={key}>
          {task && ' > '}
          <LinkButton
            onClick={() => setSelected((s) => (s === key ? undefined : key))}
          >
            {title}
          </LinkButton>
        </span>
      ))}
      <div ref={selectedCrumbRef}>
        {selectedCrumb && (
          <>
            <div style={{ height: 5 }}></div>
            <div key={selectedCrumb.key}>
              <Button
                onClick={() => editPlan(selectedCrumb.project?.id ?? null)}
              >
                Edit
              </Button>
              {selectedTask && (
                <Button onClick={() => completeTask(selectedTask)}>
                  Done for now
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
