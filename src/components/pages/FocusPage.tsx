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
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { ProjectLink } from '../ProjectLink';
import { PlanPageContents } from './plan/PlanPageContents';
import { SelectedProjectProvider } from '../providers/SelectedProjectProvider';
import { ProjectId } from '../../types/project';
import { useTaskAdd, useTaskUpdate } from '../../db/hooks/task';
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

interface FocusTaskCardProps {
  headTask: Task;
  children?: ReactNode;
  startPip?: (pipActive: boolean) => void;
  pipActive?: boolean;
}

function FocusTaskCard({
  headTask,
  children,
  startPip,
  pipActive,
}: FocusTaskCardProps) {
  const now = useNow();
  const updateTask = useTaskUpdate();
  const showAlert = useShowAlert();
  const [headTaskText, link] = taskLink(headTask.text);
  const [snoozeVisible, setSnoozeVisible] = useState(false);
  const [snoozeUntil, setSnoozeUntil] = useState('');
  const [interruptDoable, setInterruptDoable] = useState(false);

  const headTaskIsUrgent = isUrgentNow(now)(headTask);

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
    <Card
      className={classList(s.card, s.focusTask, !!children && s.planning)}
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
          {headTask.special?.type !== 'planning' && (
            <Button onClick={() => setSnoozeVisible((v) => !v)}>Snooze</Button>
          )}
        </div>
      </div>
      {snoozeVisible && (
        <div>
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
      {children && (
        <>
          <hr />
          {children}
        </>
      )}
    </Card>
  );
}

interface DocPipViewProps {
  headTask?: Task;
}

function DocPipView({ headTask }: DocPipViewProps) {
  return (
    <div className={s.DocPipView}>
      {headTask ? (
        <FocusTaskCard key={headTask._id} headTask={headTask} />
      ) : (
        <p>No task</p>
      )}
    </div>
  );
}

export function FocusPage() {
  useBumpUrgentTasksWithSoundAndNotification();

  const { byProject, projects } = useTaskStore();
  const projectById = (pid: ProjectId | null) =>
    projects.find((p) => p.id === pid);
  const { headTask } = useHeadTask();
  const addTask = useTaskAdd();
  const [headTaskCardWrapperRef] = useAutoAnimate();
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

  return (
    <SelectedProjectProvider
      projectId={planningProjectId ?? null}
      setProjectId={planProject}
    >
      <StandardLayout header={<AppBar />} innerClassName={s.page}>
        <main className={s.main} ref={mainRef}>
          {/* No tasks */}
          {!headTask && (
            <div>
              Nothing left in your plan -{' '}
              <ProjectLink projectId={null}>Plan more activities</ProjectLink>.
            </div>
          )}
          {/* Focus mode */}
          {headTask && !isPlanning && (
            <div key="focus-cards" className={s.focusTaskWrapper}>
              {/* Extra div because AutoAnimate doesn't like immediately nested refs */}
              <div ref={headTaskCardWrapperRef}>
                <ProjectBreadcrumbs editPlan={planProject} />
                <FocusTaskCard
                  key={headTask._id}
                  headTask={headTask}
                  {...pip}
                />
              </div>
            </div>
          )}
          {/* Planning mode */}
          {headTask && isPlanning && (
            <div key="planning-card" className={s.focusTaskWrapper}>
              <FocusTaskCard headTask={headTask}>
                {isPlanning && <PlanPageContents key={headTask._id} />}
              </FocusTaskCard>
            </div>
          )}
        </main>
        {pip.pipWindow &&
          createPortal(
            <DocPipView headTask={headTask} />,
            pip.pipWindow.document.body,
          )}
      </StandardLayout>
    </SelectedProjectProvider>
  );
}
