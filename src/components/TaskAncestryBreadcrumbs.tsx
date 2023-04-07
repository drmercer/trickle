import { useTaskStore } from "../db/hooks/taskstore";
import { stripLink } from "../fn/task/link";
import { sid, TaskId, Task } from "../types/task";
import { Link } from "./ui/Link";

export interface TaskAncestryBreadcrumbsProps {
  task: TaskId | undefined
  includeSelf?: boolean
  className?: string;
}

// TODO make TaskAncestryBreadcrumbs work with projects
export function TaskAncestryBreadcrumbs({ task, includeSelf = false, className }: TaskAncestryBreadcrumbsProps) {
  // const { byId } = useTaskStore();
  // const lineage = task ? [...ancestry(byId, task)].reverse() : [];
  const lineage: Task[] = [];
  const ancestors = includeSelf ? lineage : lineage.slice(0, -1);

  return <div className={className}>
    {(task || includeSelf) && <span>
      <Link href='/app/plan'>My plan</Link>
    </span>}
    {ancestors.map((a) => <span key={sid(a)}>
      {` > `}
      <Link href={`/app/plan/${sid(a)}`}>{stripLink(a.text)}</Link>
    </span>)}
  </div>
}
