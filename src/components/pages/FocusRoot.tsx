import { LoggedInPage } from '../layouts/LoggedInPage';
import { FocusPage } from './FocusPage';
import { TaskStoreProvider } from '../providers/TaskStoreProvider';
import { AppProviders } from '../providers/AppProviders';

export default function FocusRoot() {
  return (
    <AppProviders>
      <LoggedInPage>
        <TaskStoreProvider>
          <FocusPage />
        </TaskStoreProvider>
      </LoggedInPage>
    </AppProviders>
  );
}
