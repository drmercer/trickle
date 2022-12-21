import { LoggedInPage } from '../../src/components/LoggedInPage';
import { FocusPage } from '../../src/components/pages/FocusPage';
import { TaskStoreProvider } from '../../src/components/providers/TaskStoreProvider';

export default function FocusRoot() {
  return (
    <LoggedInPage>
      <TaskStoreProvider>
        <FocusPage />
      </TaskStoreProvider>
    </LoggedInPage>
  )
}
