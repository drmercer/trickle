import { ReactNode } from "react";
import { ProjectId } from "../types/project";
import { useSetSelectedProject, useShouldUseRouterForProjectLinks } from "./providers/SelectedProjectProvider";
import { Link } from "./ui/Link";
import { LinkButton } from "./ui/LinkButton";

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
    return <LinkButton onClick={() => (console.log('yeet'), setSelectedProject(projectId))}>
      {children}
    </LinkButton>
  }
}
