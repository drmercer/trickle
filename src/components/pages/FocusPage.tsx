import { useHeadTask, useTaskStore } from '../../db/hooks/taskstore';
import { stripLink } from '../../fn/task/link';
import { useBumpUrgentTasksWithSoundAndNotification } from '../../hooks/urgent';
import { StandardLayout } from '../layouts/StandardLayout';
import s from './FocusPage.module.css';
import { AppBar } from '../AppBar';
import { useAutoAnimate } from '../../deps/autoanimate/react';
import { ProjectLink } from '../ProjectLink';
import { PlanningProjectProvider } from '../providers/SelectedProjectProvider';
import type { ProjectId } from '../../types/project';
import { useStableKeyGetter } from '../../db/hooks/task';
import { getPlanningProjectId } from '../../fn/task/planning';
import { classList } from '../../fn/classlist';
import { usePipMode } from '../../hooks/pip';
import { useCompleteTask } from '../../hooks/quickactions';
import { ProjectBreadcrumbs } from '../ProjectBreadcrumbs2';
import { FocusTaskCard } from '../focus/FocusTaskCard';
import { useEffect } from 'react';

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

  // whenever head task changes, emit a postMessage.
  useEffect(() => {
    if (headTask) {
      window.postMessage({
        type: '_CurrentTask',
        task: headTask,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [headTask?._id]);

  const planningProjectId = headTask && getPlanningProjectId(headTask);
  const isPlanning = planningProjectId !== undefined;

  return (
    <PlanningProjectProvider>
      <StandardLayout header={<AppBar />} innerClassName={s.page}>
        <main
          className={classList(s.main, isPlanning && s.planning)}
          ref={mainRef}
        >
          {!headTask && (
            <div className={s.empty}>
              <p>Nothing left in your plan.</p>
              <ProjectLink projectId={null}>Plan more activities</ProjectLink>
            </div>
          )}
          {headTask && (
            <div key={stableKey(headTask._id)} className={s.focusTaskWrapper}>
              <ProjectBreadcrumbs />
              <FocusTaskCard headTask={headTask} {...pip} />
            </div>
          )}
        </main>
      </StandardLayout>
    </PlanningProjectProvider>
  );
}
