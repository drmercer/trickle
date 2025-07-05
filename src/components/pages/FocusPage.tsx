import { useHeadTask, useTaskStore } from '../../db/hooks/taskstore';
import { stripLink } from '../../fn/task/link';
import { useBumpUrgentTasksWithSoundAndNotification } from '../../hooks/urgent';
import { AppBar } from '../AppBar';
import { useAutoAnimate } from '../../deps/autoanimate/react';
import { useSetSelectedProject } from '../providers/SelectedProjectProvider';
import type { ProjectId } from '../../types/project';
import { useStableKeyGetter } from '../../db/hooks/task';
import { usePipMode } from '../../hooks/pip';
import { useCompleteTask } from '../../hooks/quickactions';
import { ProjectBreadcrumbs } from '../ProjectBreadcrumbs2';
import { FocusTaskCard } from '../focus/FocusTaskCard';
import { useEffect } from 'react';

export function FocusPage() {
  useBumpUrgentTasksWithSoundAndNotification();

  const { projects } = useTaskStore();
  const projectById = (pid: ProjectId | null | undefined) =>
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

  const setSelectedProject = useSetSelectedProject();

  // whenever head task changes, emit a postMessage.
  useEffect(() => {
    if (headTask) {
      window.postMessage({
        type: '_CurrentTask',
        task: headTask,
      });
    } else {
      // automatically go to "Plan my day" if no head task is set
      setSelectedProject(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [headTask?._id]);

  return (
    <div>
      <AppBar />
      <main ref={mainRef}>
        {headTask && (
          <div key={stableKey(headTask._id)}>
            <ProjectBreadcrumbs />
            <FocusTaskCard headTask={headTask} {...pip} />
          </div>
        )}
      </main>
    </div>
  );
}
