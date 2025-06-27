import { LoggedInPage } from '../layouts/LoggedInPage';
import { FocusPage } from './FocusPage';
import { TaskStoreProvider } from '../providers/TaskStoreProvider';
import { AppProviders } from '../providers/AppProviders';
import { ExtensionsProvider } from '../providers/ExtensionsProvider'; // Added import

export default function FocusRoot() {
  return (
    <AppProviders>
      <LoggedInPage>
        <ExtensionsProvider>
          <TaskStoreProvider>
            <FocusPage />
          </TaskStoreProvider>
        </ExtensionsProvider>
      </LoggedInPage>
    </AppProviders>
  );
}
