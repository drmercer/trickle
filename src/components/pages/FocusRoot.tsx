import { LoggedInPage } from '../layouts/LoggedInPage';
import { FocusPage } from './FocusPage';
import { TaskStoreProvider } from '../providers/TaskStoreProvider';
import { AppProviders } from '../providers/AppProviders';
import { ExtensionsProvider } from '../providers/ExtensionsProvider';
import { FileProvider } from '../../fs/FileProvider';
import { TrcklProvider } from '../../fs/TrcklProvider';

export default function FocusRoot() {
  return (
    <AppProviders>
      <LoggedInPage>
        <FileProvider>
          <TrcklProvider>
            <ExtensionsProvider>
              <TaskStoreProvider>
                <FocusPage />
              </TaskStoreProvider>
            </ExtensionsProvider>
          </TrcklProvider>
        </FileProvider>
      </LoggedInPage>
    </AppProviders>
  );
}
