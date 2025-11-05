import { useStableKeyGetter } from '../../db/hooks/task';
import { useHeadTask } from '../../db/hooks/taskstore';
import { FocusTaskCard } from '../focus/FocusTaskCard';
import { LoggedInPage } from '../layouts/LoggedInPage';
import { AppProviders } from '../providers/AppProviders';
import { TaskStoreProvider } from '../providers/TaskStoreProvider';
import { useAutoAnimate } from '../../deps/autoanimate/react';

export function DocPipPage() {
  const { headTask } = useHeadTask();
  const stableKey = useStableKeyGetter();
  const [aa] = useAutoAnimate();

  return (
    <div ref={aa} className="t-fullheight">
      {headTask ? (
        <FocusTaskCard key={stableKey(headTask._id)} headTask={headTask} />
      ) : (
        <p>No task</p>
      )}
    </div>
  );
}

export default function DocPipRoot() {
  return (
    <AppProviders>
      <LoggedInPage>
        <TaskStoreProvider>
          <DocPipPage />
        </TaskStoreProvider>
      </LoggedInPage>
    </AppProviders>
  );
}
