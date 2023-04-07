import { useRouter } from "next/router";
import { Id } from "../../../convex/_generated/dataModel";
import { LoggedInPage } from "../../../src/components/layouts/LoggedInPage";
import { LoadingPage } from "../../../src/components/pages/LoadingPage";
import PlanPage from "../../../src/components/pages/PlanPage";
import { TaskStoreProvider } from "../../../src/components/providers/TaskStoreProvider";
import { niceIdFromConvexId } from "../../../src/utils/convex";

export default function PlanRoot() {
  const projectIdParam = useRouter().query['tid'];
  // TODO don't depend on Convex Id class here
  const projectId = projectIdParam && niceIdFromConvexId(new Id('projects', String(projectIdParam)));

  return (
    <LoggedInPage>
      <TaskStoreProvider fallback={<LoadingPage why='Loading activity store (non-root page)' />}>
        {!projectId
          ? <LoadingPage why='Hydrating page - no activity ID yet' />
          : <PlanPage projectId={projectId} />}
      </TaskStoreProvider>
    </LoggedInPage>
  )
}
