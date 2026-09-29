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
import { useEffect, useRef, useState } from 'react';
import { Modal } from '../ui/Modal';
import { AddTaskView } from '../newtask/AddTaskView';
import { useExtensions } from '../providers/ExtensionsProvider';
import { ExternalEventProcessor } from '../extensions/ExternalEventProcessor';
import { type TaskId } from '../../types/task';
import type { RecordId } from '../../types/trckl';

export function FocusPage() {
  useBumpUrgentTasksWithSoundAndNotification();

  const { projects } = useTaskStore();
  const projectById = (pid: ProjectId | null | undefined) =>
    projects.find((p) => p._id === pid);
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

  const [showAddModal, setShowAddModal] = useState(false);

  const [extensions] = useExtensions();

  useEffect(() => {
    if (headTask) {
      document.title = `${stripLink(headTask.text)} - ☔ Trickle`;
    } else {
      document.title = '☔ Trickle';
    }
  }, [headTask]);

  // whenever head task changes, emit a postMessage.
  const sentMessages = useRef<Record<RecordId<'extensions'>, TaskId>>({});
  const sentMessageToWebext = useRef<TaskId | null>(null);
  useEffect(() => {
    if (headTask) {
      // if the head task is set, we want to send it to all extensions that are
      // listening for headTask events.
      const listeningExtensions = extensions?.filter(
        (ext) => ext.state.isInitialized && ext.state.manifest.events?.headTask,
      );
      listeningExtensions?.forEach((ext) => {
        // only send the message if the task is different from the last sent one
        if (sentMessages.current[ext.record._id] !== headTask._id) {
          sentMessages.current[ext.record._id] = headTask._id;
          ext.state.iframeEl?.contentWindow?.postMessage(
            {
              trickleEvent: 'headTask',
              newHeadTask: headTask,
            },
            ext.record.url.origin,
          );
        }
      });
      if (sentMessageToWebext.current !== headTask._id) {
        sentMessageToWebext.current = headTask._id;
        // old webext message. TODO delete this
        window.postMessage({
          type: '_CurrentTask',
          task: headTask,
        });
      }
    } else {
      // automatically go to "Plan my day" if no head task is set
      // disabled because it sometimes fires more than once - need to debounce/throttle it, or just remove it
      // setSelectedProject(null);
    }
  }, [headTask, extensions, setSelectedProject]);

  return (
    <div className="t-fullheight">
      <ExternalEventProcessor />
      <AppBar />
      <main ref={mainRef}>
        {headTask && (
          <div key={stableKey(headTask._id)}>
            <ProjectBreadcrumbs />
            <FocusTaskCard headTask={headTask} {...pip} />
          </div>
        )}
      </main>
      <footer>
        <span>Happy focusing. :)</span>
        <button onClick={() => setShowAddModal(true)} aria-label="Add activity">
          ＋
        </button>
        <Modal open={showAddModal} onEscape={() => setShowAddModal(false)}>
          <AddTaskView onTaskAdded={() => setShowAddModal(false)} />
        </Modal>
      </footer>
    </div>
  );
}
