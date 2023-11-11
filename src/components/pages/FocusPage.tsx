import { useHeadTask, useTaskStore } from '../../db/hooks/taskstore';
import { stripLink } from '../../fn/task/link';
import { useBumpUrgentTasksWithSoundAndNotification } from '../../hooks/urgent';
import { StandardLayout } from '../layouts/StandardLayout';
import s from './FocusPage.module.css';
import { AppBar } from '../AppBar';
import { useAutoAnimate } from '../../deps/autoanimate/react';
import { ProjectLink } from '../ProjectLink';
import { PlanningProjectProvider } from '../providers/SelectedProjectProvider';
import { ProjectId } from '../../types/project';
import { useStableKeyGetter } from '../../db/hooks/task';
import { getPlanningProjectId } from '../../fn/task/planning';
import { classList } from '../../fn/classlist';
import { usePipMode } from '../../hooks/pip';
import { Button } from '../ui/Button';
import { useCompleteTask } from '../../hooks/quickactions';
import { ReactNode, useState } from 'react';
import { ProjectBreadcrumbs } from '../ProjectBreadcrumbs2';
import { Icon, IconName } from '../ui/Icon';
import { FocusTaskCard } from '../focus/FocusTaskCard';
import { createPortal } from 'react-dom';

interface DocPipViewProps {
  children: ReactNode;
}
function DocPipView({ children }: DocPipViewProps) {
  return <div className={s.DocPipView}>{children}</div>;
}

export function FocusPage() {
  useBumpUrgentTasksWithSoundAndNotification();

  const { projects } = useTaskStore();
  const projectById = (pid: ProjectId | null) =>
    projects.find((p) => p.id === pid);
  const { headTask } = useHeadTask();
  const stableKey = useStableKeyGetter();
  const [mainRef] = useAutoAnimate();

  const completeHeadTask = useCompleteTask(headTask);
  const pip = usePipMode(
    headTask && stripLink(headTask.text),
    headTask && projectById(headTask.projectId)?.title,
    () => {
      completeHeadTask?.();
    },
  );

  const planningProjectId = headTask && getPlanningProjectId(headTask);
  const isPlanning = planningProjectId !== undefined;

  const [isAdding, setIsAdding] = useState(false);
  const canAdd = !isPlanning;

  return (
    <PlanningProjectProvider>
      <StandardLayout header={<AppBar />} innerClassName={s.page}>
        <main
          className={classList(s.main, isPlanning && s.planning)}
          ref={mainRef}
        >
          {!headTask && (
            <div>
              Nothing left in your plan -{' '}
              <ProjectLink projectId={null}>Plan more activities</ProjectLink>.
            </div>
          )}
          {headTask && (
            <div key={stableKey(headTask._id)} className={s.focusTaskWrapper}>
              <ProjectBreadcrumbs />
              <FocusTaskCard
                headTask={headTask}
                {...pip}
                showAddTaskView={isAdding}
              />
            </div>
          )}
        </main>
        {pip.pipWindow &&
          createPortal(
            <DocPipView>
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
                  className={s.addFab}
                  data-adding={isAdding}
                  onClick={() => setIsAdding((is) => !is)}
                >
                  <Icon name={IconName.Add} />
                </Button>
              )}
            </DocPipView>,
            pip.pipWindow.document.body,
          )}
        {canAdd && (
          <Button
            className={s.addFab}
            data-adding={isAdding}
            onClick={() => setIsAdding((is) => !is)}
          >
            <Icon name={IconName.Add} />
          </Button>
        )}
      </StandardLayout>
    </PlanningProjectProvider>
  );
}
