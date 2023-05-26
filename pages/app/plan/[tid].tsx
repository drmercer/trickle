import { LoggedInPage } from "../../../src/components/layouts/LoggedInPage";
import { LoadingPage } from "../../../src/components/pages/LoadingPage";
import PlanPage from "../../../src/components/pages/PlanPage";
import { TaskStoreProvider } from "../../../src/components/providers/TaskStoreProvider";

export default function PlanRoot() {

  return (
    <LoggedInPage>
      <TaskStoreProvider fallback={<LoadingPage why='Loading activity store (non-root page)' />}>
        <PlanPage />
      </TaskStoreProvider>
    </LoggedInPage>
  )
}
