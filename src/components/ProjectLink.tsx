import type { ReactNode } from 'react';
import type { ProjectId } from '../types/project';
import { useSetSelectedProject } from './providers/SelectedProjectProvider';
import { Button } from './ui/Button';

export interface ProjectLinkProps {
  children: ReactNode;
  projectId: ProjectId | null;
}

export function ProjectLink({ children, projectId }: ProjectLinkProps) {
  const setSelectedProject = useSetSelectedProject();

  return (
    <Button onClick={() => setSelectedProject(projectId)}>{children}</Button>
  );
}
