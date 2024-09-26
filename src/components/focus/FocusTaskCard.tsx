import { useState, useEffect, MouseEvent } from 'react';
import { useTaskUpdate } from '../../db/hooks/task';
import { useAutoAnimate } from '../../deps/autoanimate/react';
import { classList } from '../../fn/classlist';
import { taskLink } from '../../fn/task/link';
import { isUrgentNow } from '../../fn/task/urgent';
import { useNow } from '../../hooks/datetime';
import { parseUserDate, stringifyUserDateTime } from '../../utils/userdate';
import { TaskQuickActionsBar } from '../TaskQuickActionsBar';
import { TaskText } from '../TaskText';
import { AddTaskView } from '../newtask/AddTaskView';
import { PlanPageContents } from '../pages/plan/PlanPageContents';
import { useShowAlert } from '../providers/AlertsProvider';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Task } from '../../types/task';
import s from './FocusTaskCard.module.css';
import { preventDefaultAnd } from '../../utils/reactutils';
import { SlSwitch, SlIcon, SlIconButton, SlTooltip } from '../../deps/shoelace';
import { useOpenUrl } from '../../hooks/openUrls';

export interface FocusTaskCardProps {
  headTask: Task;
  startPip?: (pipActive: boolean) => void;
  pipActive?: boolean;
}

export function FocusTaskCard({
  headTask,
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
  const [subpanelsRef] = useAutoAnimate();

  const headTaskIsUrgent = isUrgentNow(now)(headTask);
  const isPlanning = headTask.special?.type === 'planning';

  const [add, setAdd] = useState(false);
  const canAdd = !isPlanning;
  const showAddTaskView = add && canAdd;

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

  const openUrl = useOpenUrl();

  function openTaskUrl(e: MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    openUrl(e.currentTarget.href);
  }

  return (
    <div>
      <Card className={classList(s.focusTask, isPlanning && s.planning)}>
        <div className={s.focusTaskTitle}>
          <a href={link} onClick={openTaskUrl} target="_blank" rel="noreferrer">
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
                <SlTooltip content="Enter Picture-in-Picture">
                  <SlIconButton
                    name="pip"
                    label="Enter Picture-in-Picture"
                    onClick={() => startPip(true)}
                  />
                </SlTooltip>
              ) : (
                <SlTooltip content="Exit Picture-in-Picture">
                  <SlIconButton
                    name="box-arrow-in-up-left"
                    label="Exit Picture-in-Picture"
                    onClick={() => startPip(false)}
                  />
                </SlTooltip>
              ))}
            {!isPlanning && (
              <SlTooltip content="Snooze...">
                <SlIconButton
                  name="clock-history"
                  label="Snooze..."
                  onClick={() => setSnoozeVisible((v) => !v)}
                />
              </SlTooltip>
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
        {showAddTaskView && !snoozeVisible && <AddTaskView />}
        {snoozeVisible && (
          <form key="snoozing" onSubmit={preventDefaultAnd(submitDoable)}>
            Doable at:
            <Input
              value={snoozeUntil}
              onInput={(newValue) => (
                console.log(newValue), setSnoozeUntil(newValue)
              )}
            />
            <p>
              <SlSwitch
                checked={interruptDoable}
                onSlChange={() => setInterruptDoable((x) => !x)}
              >
                Interrupt me
              </SlSwitch>
            </p>
            <div>
              <Button type="submit">Save</Button>
            </div>
          </form>
        )}
      </div>
      {canAdd && (
        <div className={s.addBtnRow}>
          <SlTooltip content="Add for later...">
            <Button circle onClick={() => setAdd((v) => !v)}>
              <SlIcon name="plus" label="Add for later..." />
            </Button>
          </SlTooltip>
        </div>
      )}
    </div>
  );
}
