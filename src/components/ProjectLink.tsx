import { ReactNode } from 'react';
import { ProjectId } from '../types/project';
import {
  useSetSelectedProject,
  useShouldUseRouterForProjectLinks,
} from './providers/SelectedProjectProvider';
import { Link } from './ui/Link';
import { Button } from './ui/Button';

export interface ProjectLinkProps {
  children: ReactNode;
  projectId: ProjectId | null;
  compact?: boolean;
}

export function ProjectLink({
  children,
  projectId,
  compact,
}: ProjectLinkProps) {
  const shouldUseRouter = useShouldUseRouterForProjectLinks();
  const setSelectedProject = useSetSelectedProject();

  if (shouldUseRouter) {
    return (
      <Link href={projectId ? `/app/plan/${projectId}` : '/app/plan'}>
        {children}
      </Link>
    );
  } else {
    // Used to use LinkButton, but it makes me want to use the "back" button too much
    return (
      <Button compact={compact} onClick={() => setSelectedProject(projectId)}>
        {children}
      </Button>
    );
  }
}
