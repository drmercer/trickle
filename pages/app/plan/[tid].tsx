import { useRouter } from "next/router";
import { LoggedInPage } from "../../../src/components/layouts/LoggedInPage";
import { LoadingPage } from "../../../src/components/pages/LoadingPage";
import PlanPage from "../../../src/components/pages/PlanPage";
import { TaskStoreProvider } from "../../../src/components/providers/TaskStoreProvider";

export default function PlanRoot() {
  const parentIdParam = useRouter().query['tid'];
  if (!parentIdParam) {
    return <LoadingPage why='Hydrating page - no activity ID yet' />
  }
  const parentId = String(parentIdParam);

  return (
    <LoggedInPage>
      <TaskStoreProvider fallback={<LoadingPage why='Loading activity store (non-root page)' />}>
        <PlanPage parentId={parentId} />
      </TaskStoreProvider>
    </LoggedInPage>
  )
}
