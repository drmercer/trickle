import { LoggedInPage } from "../../src/components/layouts/LoggedInPage";
import { LoadingPage } from "../../src/components/pages/LoadingPage";
import { UserPage } from "../../src/components/pages/UserPage";
import { TaskStoreProvider } from "../../src/components/providers/TaskStoreProvider";

export default function UserPageRoot() {
  return <LoggedInPage>
    {/* TODO(someday) don't require the whole task store on the user page */}
    <TaskStoreProvider fallback={<LoadingPage why='Loading activity store (user page)' />}>
      <UserPage />
    </TaskStoreProvider>
  </LoggedInPage>
}
