import { useCallback } from 'react';
import type { ProjectId } from '../../types/project';
import { useHeadTask, useTaskStore } from '../../db/hooks/taskstore';
import type { NewTask } from '../../types/task';
import {
  defaultPlanningText,
  getPlanningProjectId,
} from '../../fn/task/planning';
import { InitialGap } from '../../fn/task/plan';
import { useTaskAdd } from '../../db/hooks/task';

type SetProjectIdFn = (pid: ProjectId | null) => void;

export function useSelectedProject() {
  const { headTask } = useHeadTask();
  return (headTask && getPlanningProjectId(headTask)) || null;
}

export function useSetSelectedProject(): SetProjectIdFn {
  const { byProject, projects } = useTaskStore();
  const addTask = useTaskAdd();

  const planProject = useCallback(
    (pid: ProjectId | null): void => {
      const project = projects.find((p) => p._id === pid);
      const parentProjectId = null; // TODO should I put the "plan my tasks" task in a project? No works fairly well, but idk
      const displayOrder =
        (byProject.get(parentProjectId)?.[0]?.displayOrder ?? 0) - InitialGap;
      const newTask: NewTask = {
        text: defaultPlanningText(project),
        projectId: parentProjectId,
        displayOrder,
        special: {
          type: 'planning',
          project: pid,
        },
      };
      addTask(newTask);
    },
    [addTask, byProject, projects],
  );

  return planProject;
}
