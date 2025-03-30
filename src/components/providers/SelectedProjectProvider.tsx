import { type ReactNode, createContext, useContext } from 'react';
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

const SelectedProjectContext = createContext<ProjectId | null>(null);
const SetSelectedProjectContext = createContext<SetProjectIdFn>(() => {
  console.error('No PlanningProjectProvider is in use here!');
});

export function useSelectedProject() {
  return useContext(SelectedProjectContext);
}

export function useSetSelectedProject() {
  return useContext(SetSelectedProjectContext);
}

export interface SelectedProjectProviderProps {
  children: ReactNode;
  projectId: ProjectId | null;
  setProjectId: SetProjectIdFn;
}

interface PlanningProjectProviderProps {
  children: ReactNode;
}

export function PlanningProjectProvider({
  children,
}: PlanningProjectProviderProps) {
  const { headTask } = useHeadTask();
  const { byProject, projects } = useTaskStore();
  const addTask = useTaskAdd();
  const projectById = (pid: ProjectId | null) =>
    projects.find((p) => p.id === pid);

  const planningProjectId = headTask && getPlanningProjectId(headTask);

  function planProject(pid: ProjectId | null): void {
    const project = projectById(pid);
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
  }

  return (
    <SelectedProjectContext.Provider value={planningProjectId ?? null}>
      <SetSelectedProjectContext.Provider value={planProject}>
        {children}
      </SetSelectedProjectContext.Provider>
    </SelectedProjectContext.Provider>
  );
}
