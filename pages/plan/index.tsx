import { LoggedInPage } from "../../src/components/LoggedInPage";
import { LoadingPage } from "../../src/components/pages/LoadingPage";
import PlanPage from "../../src/components/PlanPage";
import { TaskStoreProvider } from "../../src/components/providers/TaskStoreProvider";

export default function PlanRoot() {
  return (
    <LoggedInPage>
      <TaskStoreProvider fallback={<LoadingPage />}>
        <PlanPage />
      </TaskStoreProvider>
    </LoggedInPage>
  )
}
