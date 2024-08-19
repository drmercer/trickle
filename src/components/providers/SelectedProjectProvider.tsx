import { ReactNode, createContext, useContext } from 'react';
import { ProjectId } from '../../types/project';
import { useHeadTask, useTaskStore } from '../../db/hooks/taskstore';
import { NewTask } from '../../types/task';
import {
  defaultPlanningText,
  getPlanningProjectId,
} from '../../fn/task/planning';
import { InitialGap } from '../../fn/task/plan';
import { useTaskAdd } from '../../db/hooks/task';

type SetProjectIdFn = (pid: ProjectId | null) => void;

const SelectedProjectContext = createContext<ProjectId | null>(null);
const SetSelectedProjectContext = createContext<SetProjectIdFn>(() => {
  console.error('No SelectedProjectProvider is in use here!');
});
const UseRouterForProjectLinksContext = createContext(false);

export function useSelectedProject() {
  return useContext(SelectedProjectContext);
}

export function useSetSelectedProject() {
  return useContext(SetSelectedProjectContext);
}

/** Don't use this directly, use ProjectLink instead */
export function useShouldUseRouterForProjectLinks() {
  return useContext(UseRouterForProjectLinksContext);
}

export interface SelectedProjectProviderProps {
  children: ReactNode;
  projectId: ProjectId | null;
  setProjectId: SetProjectIdFn;
  useRouterForLinks?: boolean;
}

export function SelectedProjectProvider({
  children,
  projectId,
  setProjectId,
  useRouterForLinks,
}: SelectedProjectProviderProps) {
  // Similar to the experimental `useEffectEvent` hook: https://react.dev/learn/separating-events-from-effects#declaring-an-effect-event
  // const setProjectRef = useRef<(pid: ProjectId | null) => void>(setProjectId);
  // setProjectRef.current = setProjectId;
  // const setProjectIdCallback: SetProjectIdFn = useCallback((pid) => {
  //   setProjectRef.current(pid);
  // }, []);
  const setProjectIdCallback = setProjectId;

  return (
    <SelectedProjectContext.Provider value={projectId}>
      <SetSelectedProjectContext.Provider value={setProjectIdCallback}>
        <UseRouterForProjectLinksContext.Provider value={!!useRouterForLinks}>
          {children}
        </UseRouterForProjectLinksContext.Provider>
      </SetSelectedProjectContext.Provider>
    </SelectedProjectContext.Provider>
  );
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
    projects.find((p) => p._id === pid);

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
    <SelectedProjectProvider
      projectId={planningProjectId ?? null}
      setProjectId={planProject}
      useRouterForLinks={false}
    >
      {children}
    </SelectedProjectProvider>
  );
}

// ============ router implementation ==================

// TODO(if needed) migrate from Next

// export interface RouterSelectedProjectProviderProps {
//   children: ReactNode
// }

// export function RouterSelectedProjectProvider({ children }: RouterSelectedProjectProviderProps) {
//   const router = useRouter();
//   const selectedProjectId: ProjectId | null = router.asPath.match(/\/app\/plan\/([^\s\/\[]+)/)?.[1] as ProjectId ?? null

//   function setProjectId(pid: ProjectId | null) {
//     const path = pid ? `/app/plan/${pid}` : `/app/plan`;
//     if (router.asPath !== path) {
//       router.push(path);
//     }
//   }

//   return <SelectedProjectProvider projectId={selectedProjectId} setProjectId={setProjectId} useRouterForLinks>
//     {children}
//   </SelectedProjectProvider>
// }
