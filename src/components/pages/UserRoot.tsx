import { LoggedInPage } from '../layouts/LoggedInPage';
import { LoadingPage } from './LoadingPage';
import { UserPage } from './UserPage';
import { TaskStoreProvider } from '../providers/TaskStoreProvider';
import { AppProviders } from '../providers/AppProviders';

export default function UserPageRoot() {
  return (
    <AppProviders>
      <LoggedInPage>
        {/* TODO(someday) don't require the whole task store on the user page */}
        <TaskStoreProvider
          fallback={<LoadingPage why="Loading activity store (user page)" />}
        >
          <UserPage />
        </TaskStoreProvider>
      </LoggedInPage>
    </AppProviders>
  );
}
