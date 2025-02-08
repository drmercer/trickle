import { ReactNode } from 'react';
import { ProjectId } from '../types/project';
import { useSetSelectedProject } from './providers/SelectedProjectProvider';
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
  const setSelectedProject = useSetSelectedProject();

  return (
    <Button compact={compact} onClick={() => setSelectedProject(projectId)}>
      {children}
    </Button>
  );
}
