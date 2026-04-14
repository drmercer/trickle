import { describe, expect, it } from 'vitest';
import { getMutationTriggeredUpdates } from './doable';
import { fakeTaskUtils } from '../../types/task.testutils';

describe('active task tracking logic', () => {
  const util = fakeTaskUtils();

  it('sets activeSince on the first head task', () => {
    const now = 1000;
    const tasks = util.fakePlanBySize(2);
    const result = getMutationTriggeredUpdates(tasks, [], now);

    expect(result.updates).toContainEqual({
      _id: tasks[0]._id,
      activeSince: now,
    });
  });

  it('updates activeTime and clears activeSince when head task changes', () => {
    const startTime = 1000;
    const now = 2000;
    const tasks = util.fakePlanBySize(2);
    tasks[0] = { ...tasks[0], activeSince: startTime };

    // Mark tasks[0] as complete so tasks[1] becomes head
    const result = getMutationTriggeredUpdates(
      tasks,
      [{ _id: tasks[0]._id, complete: true }],
      now,
    );

    expect(result.updates).toContainEqual({
      _id: tasks[0]._id,
      activeSince: null,
      activeTime: now - startTime,
    });
    expect(result.updates).toContainEqual({
      _id: tasks[1]._id,
      activeSince: now,
    });
  });

  it('sets activeSince on a new task added by user that becomes head', () => {
    const now = 1000;
    const tasks = util.fakePlanBySize(2);
    // tasks[0].displayOrder is likely 1
    const newTask = util.fakeTask({ displayOrder: 0 });

    const result = getMutationTriggeredUpdates(tasks, [], now, [newTask]);

    // The update for the new task should be returned as an update for its _id (temp ID)
    expect(result.updates).toContainEqual(
      expect.objectContaining({
        activeSince: now,
      }),
    );
  });

  it('sets activeSince on the automatic planning task', () => {
    const now = 1000;
    // No tasks at all
    const result = getMutationTriggeredUpdates([], [], now);

    const planningTask = result.additions.find(
      (a) => a.special?.type === 'planning',
    );
    expect(planningTask).toBeDefined();
    expect(planningTask?.activeSince).toBe(now);
  });
});
