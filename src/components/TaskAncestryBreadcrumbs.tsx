import { useTaskStore } from "../db/hooks/taskstore";
import { stripLink } from "../fn/task/link";
import { ancestry } from "../fn/task/parent";
import { sid, TaskId } from "../types/task";
import { Link } from "./ui/Link";

export interface TaskAncestryBreadcrumbsProps {
  task: TaskId | undefined
  includeSelf?: boolean
}

export function TaskAncestryBreadcrumbs({ task, includeSelf = false }: TaskAncestryBreadcrumbsProps) {
  const { byId } = useTaskStore();
  const lineage = task ? [...ancestry(byId, task)].reverse() : [];
  const ancestors = includeSelf ? lineage : lineage.slice(0, -1);

  return <div>
    <span>
      <Link href='/app/plan'>My plan</Link>
    </span>
    {ancestors.map((a) => <span key={sid(a)}>
      {` > `}
      <Link href={`/app/plan/${sid(a)}`}>{stripLink(a.text)}</Link>
    </span>)}
  </div>
}
