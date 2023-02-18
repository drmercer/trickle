import { useRouter } from "next/router";
import { Id } from "../../../convex/_generated/dataModel";
import { LoggedInPage } from "../../../src/components/layouts/LoggedInPage";
import { LoadingPage } from "../../../src/components/pages/LoadingPage";
import PlanPage from "../../../src/components/pages/PlanPage";
import { TaskStoreProvider } from "../../../src/components/providers/TaskStoreProvider";
import { niceIdFromConvexId } from "../../../src/utils/convex";

export default function PlanRoot() {
  const parentIdParam = useRouter().query['tid'];
  // TODO don't depend on Convex Id class here
  const parentId = parentIdParam && niceIdFromConvexId(new Id('tasks', String(parentIdParam)));

  return (
    <LoggedInPage>
      <TaskStoreProvider fallback={<LoadingPage why='Loading activity store (non-root page)' />}>
        {!parentId
          ? <LoadingPage why='Hydrating page - no activity ID yet' />
          : <PlanPage parentId={parentId} />}
      </TaskStoreProvider>
    </LoggedInPage>
  )
}
