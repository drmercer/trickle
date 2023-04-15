import { useTaskStore } from "../db/hooks/taskstore";
import { stripLink } from "../fn/task/link";
import { projectAncestry } from "../fn/task/parent";
import { ProjectId } from "../types/project";
import { Link } from "./ui/Link";

export interface ProjectBreadcrumbsProps {
  project: ProjectId | null
  includeSelf?: boolean
  className?: string;
}

export function ProjectBreadcrumbs({ project, includeSelf = false, className }: ProjectBreadcrumbsProps) {
  const { projects } = useTaskStore();
  const lineage = project ? [...projectAncestry(projects, project)].reverse() : [];
  const breadcrumbs = includeSelf ? lineage : lineage.slice(0, -1);
  console.log({ breadcrumbs, projects });

  return <div className={className}>
    {(project || includeSelf) && <span>
      <Link href='/app/plan'>My plan</Link>
    </span>}
    {breadcrumbs.map(p => <span key={p.id}>
      {` > `}
      <Link href={`/app/plan/${p.id}`}>{stripLink(p.title)}</Link>
    </span>)}
  </div>
}
