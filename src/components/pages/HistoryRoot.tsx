import { LoggedInPage } from '../layouts/LoggedInPage';
import { HistoryPage } from './HistoryPage';
import { AppProviders } from '../providers/AppProviders';

export default function HistoryRoot() {
  return (
    <AppProviders>
      <LoggedInPage>
        <HistoryPage />
      </LoggedInPage>
    </AppProviders>
  );
}
