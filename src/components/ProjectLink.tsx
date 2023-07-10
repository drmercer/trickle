import { ReactNode } from "react";
import { ProjectId } from "../types/project";
import { useSetSelectedProject, useShouldUseRouterForProjectLinks } from "./providers/SelectedProjectProvider";
import { Link } from "./ui/Link";
import { Button } from "./ui/Button";

export interface ProjectLinkProps {
  children: ReactNode
  projectId: ProjectId | null
}

export function ProjectLink({ children, projectId }: ProjectLinkProps) {
  const shouldUseRouter = useShouldUseRouterForProjectLinks();
  const setSelectedProject = useSetSelectedProject();

  if (shouldUseRouter) {
    return <Link href={projectId ? `/app/plan/${projectId}` : '/app/plan'}>
      {children}
    </Link>
  } else {
    // Used to use LinkButton, but it makes me want to use the "back" button too much
    return <Button onClick={() => setSelectedProject(projectId)}>
      {children}
    </Button>
  }
}
