import { useHeadTask, useTaskStore } from '../../db/hooks/taskstore';
import { stripLink, taskLink } from '../../fn/task/link';
import { isUrgentNow } from '../../fn/task/urgent';
import { useNow } from '../../hooks/datetime';
import { useBumpUrgentTasksWithSoundAndNotification } from '../../hooks/urgent';
import { StandardLayout } from '../layouts/StandardLayout';
import { TaskQuickActionsBar } from '../TaskQuickActionsBar';
import { TaskText } from '../TaskText';
import s from './FocusPage.module.css';
import { AppBar } from '../AppBar';
import { Card } from '../ui/Card';
import { useAutoAnimate } from '../../deps/autoanimate/react';
import { ProjectLink } from '../ProjectLink';
import { PlanPageContents } from './plan/PlanPageContents';
import { SelectedProjectProvider } from '../providers/SelectedProjectProvider';
import { ProjectId } from '../../types/project';
import {
  useStableKeyGetter,
  useTaskAdd,
  useTaskUpdate,
} from '../../db/hooks/task';
import { InitialGap } from '../../fn/task/plan';
import { NewTask, Task } from '../../types/task';
import { defaultPlanningText } from '../../fn/task/planning';
import { classList } from '../../fn/classlist';
import { usePipMode } from '../../hooks/pip';
import { Button } from '../ui/Button';
import { useCompleteTask } from '../../hooks/quickactions';
import { ReactNode, useEffect, useState } from 'react';
import { parseUserDate, stringifyUserDateTime } from '../../utils/userdate';
import { ProjectBreadcrumbs } from '../ProjectBreadcrumbs2';
import { createPortal } from 'react-dom';
import { Input } from '../ui/Input';
import { useShowAlert } from '../providers/AlertsProvider';
import { Icon, IconName } from '../ui/Icon';
import { AddTaskView } from '../newtask/AddTaskView';

interface FocusTaskCardProps {
  headTask: Task;
  startPip?: (pipActive: boolean) => void;
  pipActive?: boolean;
  showAddTaskView?: boolean;
}

function FocusTaskCard({
  headTask,
  startPip,
  pipActive,
  showAddTaskView = false,
}: FocusTaskCardProps) {
  const now = useNow();
  const updateTask = useTaskUpdate();
  const showAlert = useShowAlert();
  const [headTaskText, link] = taskLink(headTask.text);
  const [snoozeVisible, setSnoozeVisible] = useState(false);
  const [snoozeUntil, setSnoozeUntil] = useState('');
  const [interruptDoable, setInterruptDoable] = useState(false);
  const [subpanelsRef] = useAutoAnimate();

  const headTaskIsUrgent = isUrgentNow(now)(headTask);
  const isPlanning = headTask.special?.type === 'planning';

  // TODO extract snooze UI into a subcomponent that stores the interruptDoable state
  useEffect(() => {
    setInterruptDoable(headTaskIsUrgent);
  }, [headTaskIsUrgent]);

  async function submitDoable() {
    const doable = snoozeUntil && parseUserDate(snoozeUntil);
    if (!doable) {
      showAlert(`Invalid time "${snoozeUntil}"`);
      return;
    }
    try {
      const doableTiming = {
        at: doable.getTime(),
      };
      await updateTask({
        _id: headTask._id,
        doable: doableTiming,
        urgent: interruptDoable ? doableTiming : headTask.urgent,
      });
    } catch (err) {
      console.error('Failed to update activity', err);
      showAlert(
        `Failed to update activity: ${
          err instanceof Error ? err.name : 'unknown'
        }`,
      );
    }
  }

  return (
    <div>
      <Card
        className={classList(s.card, s.focusTask, isPlanning && s.planning)}
        maxWidth={null}
      >
        <div className={s.focusTaskTitle}>
          <a href={link} target="_blank" rel="noreferrer">
            <TaskText>{headTaskText}</TaskText>
          </a>
        </div>
        {headTaskIsUrgent && (
          <p className={s.urgent}>
            Urgent as of{' '}
            {stringifyUserDateTime(headTask.urgent?.at ?? new Date())}
          </p>
        )}
        <div className={s.focusTaskFooter}>
          <TaskQuickActionsBar t={headTask} />
          <div>
            {startPip &&
              (!pipActive ? (
                <Button onClick={() => startPip(true)}>
                  <Icon name={IconName.PictureInPicture} />
                </Button>
              ) : (
                <Button onClick={() => startPip(false)}>
                  <Icon name={IconName.PictureInPictureExit} />
                </Button>
              ))}
            {!isPlanning && (
              <Button onClick={() => setSnoozeVisible((v) => !v)}>
                Snooze
              </Button>
            )}
          </div>
        </div>
      </Card>
      <div ref={subpanelsRef}>
        {isPlanning && (
          <div key="planning">
            <PlanPageContents />
          </div>
        )}
        {showAddTaskView && <AddTaskView />}
        {snoozeVisible && (
          <div key="snoozing">
            Doable at:
            <Input
              value={snoozeUntil}
              onChange={(e) => setSnoozeUntil(e.currentTarget.value)}
            />
            <div>
              <label>
                <input
                  type="checkbox"
                  checked={interruptDoable}
                  onChange={() => setInterruptDoable((x) => !x)}
                />{' '}
                Interrupt me
              </label>
            </div>
            <div>
              <Button onClick={submitDoable}>Save</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface DocPipViewProps {
  children: ReactNode;
}

function DocPipView({ children }: DocPipViewProps) {
  return <div className={s.DocPipView}>{children}</div>;
}

export function FocusPage() {
  useBumpUrgentTasksWithSoundAndNotification();

  const { byProject, projects } = useTaskStore();
  const projectById = (pid: ProjectId | null) =>
    projects.find((p) => p.id === pid);
  const { headTask } = useHeadTask();
  const stableKey = useStableKeyGetter();
  const addTask = useTaskAdd();
  const [mainRef] = useAutoAnimate();

  const completeHeadTask = useCompleteTask(headTask);
  const pip = usePipMode(
    headTask && stripLink(headTask.text),
    headTask && projectById(headTask.projectId)?.title,
    () => {
      completeHeadTask?.();
    },
  );

  const planningProjectId =
    headTask?.special?.type === 'planning'
      ? headTask.special.project
      : undefined;

  function planProject(pid: ProjectId | null): void {
    const project = projectById(pid);
    const parentProjectId = null; // TODO should I put the "plan my tasks" task in a project? No works fairly well, but idk
    const displayOrder =
      (byProject.get(parentProjectId)?.[0]?.displayOrder ?? 0) - InitialGap;
    const newTask: NewTask = {
      text: defaultPlanningText(project),
      projectId: parentProjectId,
      displayOrder,
      special: {
        type: 'planning',
        project: pid,
      },
    };
    addTask(newTask);
  }

  const isPlanning = planningProjectId !== undefined;

  const [isAdding, setIsAdding] = useState(false);
  const canAdd = !isPlanning;

  return (
    <SelectedProjectProvider
      projectId={planningProjectId ?? null}
      setProjectId={planProject}
    >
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
              <ProjectBreadcrumbs editPlan={planProject} />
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
    </SelectedProjectProvider>
  );
}
