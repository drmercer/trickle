import { ReactNode, createContext, useCallback, useContext, useRef, useState } from "react"
import { ProjectId } from "../../types/project";
import { useRouter } from "next/router";

type SetProjectIdFn = (pid: ProjectId | null) => void;

const SelectedProjectContext = createContext<ProjectId | null>(null);
const SetSelectedProjectContext = createContext<SetProjectIdFn>(() => {
  console.error('No SelectedProjectProvider is in use here!')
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

interface SelectedProjectProviderProps {
  children: ReactNode
  projectId: ProjectId | null
  setProjectId: SetProjectIdFn
  useRouterForLinks?: boolean
}

function SelectedProjectProvider({ children, projectId, setProjectId, useRouterForLinks }: SelectedProjectProviderProps) {

  // Similar to the experimental `useEffectEvent` hook: https://react.dev/learn/separating-events-from-effects#declaring-an-effect-event
  const setProjectRef = useRef<(pid: ProjectId | null) => void>(setProjectId);
  setProjectRef.current = setProjectId;
  const setProjectIdCallback: SetProjectIdFn = useCallback((pid) => {
    setProjectRef.current(pid);
  }, []);

  return <SelectedProjectContext.Provider value={projectId}>
    <SetSelectedProjectContext.Provider value={setProjectIdCallback}>
      <UseRouterForProjectLinksContext.Provider value={!!useRouterForLinks}>
        {children}
      </UseRouterForProjectLinksContext.Provider>
    </SetSelectedProjectContext.Provider>
  </SelectedProjectContext.Provider>
}

// ============ router implementation ==================

export interface RouterSelectedProjectProviderProps {
  children: ReactNode
}

export function RouterSelectedProjectProvider({ children }: RouterSelectedProjectProviderProps) {
  const router = useRouter();
  const selectedProjectId: ProjectId | null = router.asPath.match(/\/app\/plan\/([^\s\/\[]+)/)?.[1] as ProjectId ?? null

  function setProjectId(pid: ProjectId | null) {
    const path = pid ? `/app/plan/${pid}` : `/app/plan`;
    if (router.asPath !== path) {
      router.push(path);
    }
  }

  return <SelectedProjectProvider projectId={selectedProjectId} setProjectId={setProjectId} useRouterForLinks>
    {children}
  </SelectedProjectProvider>
}

// ============ state implementation ==================

export interface StateSelectedProjectProviderProps {
  children: ReactNode
}

export function StateSelectedProjectProvider({ children }: RouterSelectedProjectProviderProps) {
  const [selectedProjectId, setSelectedProjectId] = useState<ProjectId | null>(null);

  return <SelectedProjectProvider projectId={selectedProjectId} setProjectId={setSelectedProjectId} useRouterForLinks>
    {children}
  </SelectedProjectProvider>
}
