import { LoggedInPage } from '../layouts/LoggedInPage';
import { AppProviders } from '../providers/AppProviders';
import { ConnectionsPage } from './ConnectionsPage';

export default function ConnectionsIndex() {
  return (
    <AppProviders>
      <LoggedInPage>
        <ConnectionsPage />
      </LoggedInPage>
    </AppProviders>
  );
}
