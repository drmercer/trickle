import { useTaskStore } from '../db/hooks/taskstore';
import { stripLink } from '../fn/task/link';
import { projectAncestry } from '../fn/task/parent';
import { ProjectId } from '../types/project';
import { ProjectLink } from './ProjectLink';

export interface ProjectBreadcrumbsProps {
  project: ProjectId | null;
  includeSelf?: boolean;
  className?: string;
}

export function ProjectBreadcrumbs({
  project,
  includeSelf = false,
  className,
}: ProjectBreadcrumbsProps) {
  const { projects } = useTaskStore();
  const lineage = project
    ? [...projectAncestry(projects, project)].reverse()
    : [];
  const breadcrumbs = includeSelf ? lineage : lineage.slice(0, -1);

  return (
    <div className={className}>
      {(project || includeSelf) && (
        <span>
          <ProjectLink projectId={null}>My day</ProjectLink>
        </span>
      )}
      {breadcrumbs.map((p) => (
        <span key={p._id}>
          {' > '}
          <ProjectLink projectId={p._id}>{stripLink(p.title)}</ProjectLink>
        </span>
      ))}
    </div>
  );
}
