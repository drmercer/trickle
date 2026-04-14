import { describe, expect, it } from 'vitest';
import { getMutationTriggeredUpdates } from './doable';
import { type Task, newTempTaskId } from '../../types/task';

describe('active task tracking logic', () => {
  // eslint-disable-next-line no-restricted-syntax
  const t1Id = 't1' as any;
  // eslint-disable-next-line no-restricted-syntax
  const t2Id = 't2' as any;

  const baseTasks: Task[] = [
    {
      _id: t1Id,
      text: 'Task 1',
      displayOrder: 1,
      projectId: null,
      _creationTime: 100,
    },
    {
      _id: t2Id,
      text: 'Task 2',
      displayOrder: 2,
      projectId: null,
      _creationTime: 200,
    },
  ];

  it('sets activeSince on the first head task', () => {
    const now = 1000;
    const result = getMutationTriggeredUpdates(baseTasks, [], now);

    expect(result.updates).toContainEqual({
      _id: t1Id,
      activeSince: now,
    });
  });

  it('updates activeTime and clears activeSince when head task changes', () => {
    const startTime = 1000;
    const now = 2000;
    const tasks: Task[] = [
      {
        ...baseTasks[0],
        activeSince: startTime,
      },
      baseTasks[1],
    ];

    // Mark t1 as complete so t2 becomes head
    const result = getMutationTriggeredUpdates(
      tasks,
      [{ _id: t1Id, complete: true }],
      now,
    );

    expect(result.updates).toContainEqual({
      _id: t1Id,
      activeSince: null,
      activeTime: now - startTime,
    });
    expect(result.updates).toContainEqual({
      _id: t2Id,
      activeSince: now,
    });
  });

  it('sets activeSince on a new task added by user that becomes head', () => {
    const now = 1000;
    const newTaskId = newTempTaskId();
    const newTask: Task = {
      _id: newTaskId,
      text: 'New Task',
      displayOrder: 0.5, // becomes head
      projectId: null,
      _creationTime: now,
    };

    const result = getMutationTriggeredUpdates(baseTasks, [], now, [newTask]);

    // The update for the new task should be merged into the addition
    const addition = result.additions.find((a) => a.tempId === newTaskId);
    expect(addition).toBeDefined();
    expect(addition?.activeSince).toBe(now);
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

  it('is idempotent (produces no further updates on repeat)', () => {
    const now = 1000;
    const result = getMutationTriggeredUpdates(baseTasks, [], now);

    // Apply the updates and additions
    const updatedTasks: Task[] = [
      { ...baseTasks[0], activeSince: now },
      baseTasks[1],
    ];

    const repeatResult = getMutationTriggeredUpdates(updatedTasks, [], now);
    expect(repeatResult.updates).toHaveLength(0);
    expect(repeatResult.additions).toHaveLength(0);
  });
});
