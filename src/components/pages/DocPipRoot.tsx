import { useState } from 'react';
import { useStableKeyGetter, useTaskAdd } from '../../db/hooks/task';
import { useHeadTask } from '../../db/hooks/taskstore';
import { getPlanningProjectId } from '../../fn/task/planning';
import { FocusTaskCard } from '../focus/FocusTaskCard';
import { LoggedInPage } from '../layouts/LoggedInPage';
import { AppProviders } from '../providers/AppProviders';
import { TaskStoreProvider } from '../providers/TaskStoreProvider';
import { Button } from '../ui/Button';
import { Icon, IconName } from '../ui/Icon';
import s from './DocPipRoot.module.css';
// TODO don't do this
import FocusPage_s from '../../components/pages/FocusPage.module.css';
import { useAutoAnimate } from '../../deps/autoanimate/react';

export function DocPipPage() {
  const { headTask } = useHeadTask();
  const stableKey = useStableKeyGetter();
  const [aa] = useAutoAnimate();

  const planningProjectId = headTask && getPlanningProjectId(headTask);
  const isPlanning = planningProjectId !== undefined;

  const [isAdding, setIsAdding] = useState(false);
  const canAdd = !isPlanning;

  return (
    <div className={s.DocPipPage} ref={aa}>
      {headTask ? (
        <FocusTaskCard
          key={stableKey(headTask._id)}
          headTask={headTask}
          showAddTaskView={isAdding}
        />
      ) : (
        <p>No task</p>
      )}
      {canAdd && (
        <Button
          className={FocusPage_s.addFab}
          data-adding={isAdding}
          onClick={() => setIsAdding((is) => !is)}
        >
          <Icon name={IconName.Add} />
        </Button>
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
