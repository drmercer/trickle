import { useState, useEffect, type MouseEvent } from 'react';
import { useTaskUpdate } from '../../db/hooks/task';
import { useAutoAnimate } from '../../deps/autoanimate/react';
import { taskLink } from '../../fn/task/link';
import { isUrgentNow } from '../../fn/task/urgent';
import { useNow } from '../../hooks/datetime';
import { parseUserDate, stringifyUserDateTime } from '../../utils/userdate';
import { TaskText } from '../TaskText';
import { PlanPageContents } from '../pages/plan/PlanPageContents';
import { useShowAlert } from '../providers/AlertsProvider';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import type { Task } from '../../types/task';
import { preventDefaultAnd } from '../../utils/reactutils';
import { useOpenUrl } from '../../hooks/openUrls';
import { useId } from 'react';
import { useCompleteTask } from '../../hooks/quickactions';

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
  const now = useNow(1000);
  const updateTask = useTaskUpdate();
  const showAlert = useShowAlert();
  const [headTaskText, link] = taskLink(headTask.text);
  const [snoozeVisible, setSnoozeVisible] = useState(false);
  const [snoozeUntil, setSnoozeUntil] = useState('');
  const [interruptDoable, setInterruptDoable] = useState(false);
  const [subpanelsRef] = useAutoAnimate();

  const headTaskIsUrgent = isUrgentNow(now)(headTask);
  const isPlanning = headTask.special?.type === 'planning';

  const completeTask = useCompleteTask(headTask);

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

  const menuId = `focus-task-menu-${useId()}`;

  return (
    <div>
      <Card>
        <div style={{ fontSize: '2em' }}>
          {link ? (
            <a
              href={link}
              onClick={openTaskUrl}
              target="_blank"
              rel="noreferrer"
            >
              <TaskText>{headTaskText}</TaskText>
            </a>
          ) : (
            <TaskText>{headTaskText}</TaskText>
          )}
        </div>
        {headTaskIsUrgent && (
          <p>
            Urgent as of{' '}
            {stringifyUserDateTime(headTask.urgent?.at ?? new Date())}
          </p>
        )}
        <ActiveTime headTask={headTask} now={now} />
        <footer>
          <div>
            {completeTask && (
              <button onClick={completeTask}>
                {headTask.instanceOfProject ? 'Done for now' : 'Done'}
              </button>
            )}
          </div>
          <div>
            <button popoverTarget={menuId} aria-label="Task actions">
              ☰
            </button>
            <menu popover id={menuId}>
              {startPip && (
                <li>
                  {!pipActive ? (
                    <button
                      onClick={() => startPip(true)}
                      aria-label="Enter Picture-in-Picture"
                    >
                      ↘️ Picture-in-Picture
                    </button>
                  ) : (
                    <button
                      onClick={() => startPip(false)}
                      aria-label="Exit Picture-in-Picture"
                    >
                      ↖️ Exit Picture-in-Picture
                    </button>
                  )}
                </li>
              )}
              {!isPlanning && (
                <li>
                  <button
                    onClick={() => setSnoozeVisible((v) => !v)}
                    aria-label="Snooze"
                  >
                    ⏰ Snooze
                  </button>
                </li>
              )}
            </menu>
          </div>
        </footer>
      </Card>
      <div ref={subpanelsRef}>
        {isPlanning && (
          <div key="planning">
            <PlanPageContents />
          </div>
        )}
        {snoozeVisible && (
          <form key="snoozing" onSubmit={preventDefaultAnd(submitDoable)}>
            Doable at:
            <Input
              value={snoozeUntil}
              onInput={(newValue) => (
                console.log(newValue),
                setSnoozeUntil(newValue)
              )}
            />
            <p>
              <label>
                <input
                  type="checkbox"
                  checked={interruptDoable}
                  onChange={() => setInterruptDoable((x) => !x)}
                />
                Interrupt me
              </label>
            </p>
            <div>
              <Button type="submit">Save</Button>
              <Button type="button" onClick={() => setSnoozeVisible(false)}>
                Cancel
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function ActiveTime({ headTask, now }: { headTask: Task; now: number }) {
  const activeSince = headTask.activeSince;
  const activeTime = headTask.activeTime ?? 0;
  const totalActiveTime = activeSince
    ? activeTime + (now - activeSince)
    : activeTime;

  if (totalActiveTime === 0) {
    return null;
  }

  const seconds = Math.floor(totalActiveTime / 1000);
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  const formatted = [
    h > 0 ? `${h}h` : '',
    m > 0 || h > 0 ? `${m}m` : '',
    `${s}s`,
  ]
    .filter(Boolean)
    .join(' ');

  return <p>Active for {formatted}</p>;
}
