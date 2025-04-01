import { describe, expect, it } from 'vitest';
import type { Task } from '../../types/task';
import { fakeTaskUtils } from '../../types/task.testutils';
import {
  getDueAutomaticUpdates,
  getMostRecentInterruption,
  getNextAutomaticUpdateTime,
} from './urgent';

describe('getNextAutomaticUpdateTime', () => {
  it('should work when nothing is urgent', () => {
    const util = fakeTaskUtils();
    const now = Date.now(); // arbitrary

    const open: Task[] = [
      ...util.fakePlanBySize(10),
      util.fakeTask(),
      util.fakeTask(),
      util.fakeTask(),
    ];
    const time = getNextAutomaticUpdateTime(open, now);
    expect(time).toBeUndefined();
  });

  it('should work when an unplanned task is urgent', () => {
    const util = fakeTaskUtils();
    const now = Date.now(); // arbitrary

    const later = now + 1000;
    const open: Task[] = [
      util.fakeTask({
        displayOrder: 1,
      }),
      util.fakeTask({
        displayOrder: 2,
      }),
      util.fakeTask(),
      util.fakeTask({
        urgent: {
          at: later,
        },
      }),
      util.fakeTask(),
    ];
    const time = getNextAutomaticUpdateTime(open, now);
    expect(time).toBe(later);
  });

  it('should work when a planned task is urgent', () => {
    const util = fakeTaskUtils();
    const now = Date.now(); // arbitrary

    const later = now + 1000;
    const open: Task[] = [
      util.fakeTask({
        displayOrder: 1,
      }),
      util.fakeTask({
        displayOrder: 2,
      }),
      util.fakeTask({
        displayOrder: 3,
        urgent: {
          at: later,
        },
      }),
      util.fakeTask({
        displayOrder: 4,
      }),
      util.fakeTask(),
      util.fakeTask(),
    ];
    const time = getNextAutomaticUpdateTime(open, now);
    expect(time).toBe(later);
  });

  it('should ignore already-urgent tasks', () => {
    const util = fakeTaskUtils();
    const now = Date.now(); // arbitrary

    const earlier = now + 1000;
    const later = now + 1000;
    const open: Task[] = [
      util.fakeTask({
        displayOrder: 1,
      }),
      util.fakeTask({
        displayOrder: 2,
      }),
      util.fakeTask({
        displayOrder: 3,
        urgent: {
          at: later,
        },
      }),
      util.fakeTask({
        displayOrder: 4,
      }),
      util.fakeTask({
        urgent: {
          at: now,
        },
      }),
      util.fakeTask({
        urgent: {
          at: earlier,
        },
      }),
    ];
    const time = getNextAutomaticUpdateTime(open, now);
    expect(time).toBe(later);
  });
});

describe('getDueAutomaticUpdates', () => {
  it('should work when nothing is urgent', () => {
    const util = fakeTaskUtils();
    const now = Date.now(); // arbitrary

    const open: Task[] = [
      ...util.fakePlanBySize(10),
      util.fakeTask(),
      util.fakeTask(),
      util.fakeTask(),
    ];

    const updates = getDueAutomaticUpdates(open, now);

    expect(updates).toEqual([]);
  });

  it('should work when a task is urgent in the future', () => {
    const util = fakeTaskUtils();
    const now = Date.now(); // arbitrary

    const later = now + 1000;
    const open: Task[] = [
      util.fakeTask({
        displayOrder: 1,
      }),
      util.fakeTask({
        displayOrder: 2,
      }),
      util.fakeTask(),
      util.fakeTask({
        urgent: {
          at: later,
        },
      }),
      util.fakeTask(),
    ];

    const updates = getDueAutomaticUpdates(open, now);

    expect(updates).toEqual([]);
  });

  it('should work when an unplanned task is urgent now', () => {
    const util = fakeTaskUtils();
    const now = Date.now(); // arbitrary

    const open: Task[] = [
      util.fakeTask({
        displayOrder: 1,
      }),
      util.fakeTask({
        displayOrder: 2,
      }),
      util.fakeTask(),
      util.fakeTask({
        urgent: {
          at: now,
        },
      }),
      util.fakeTask(),
    ];
    const urgentId = open[3]._id;

    const updates = getDueAutomaticUpdates(open, now);

    expect(updates).toEqual([
      {
        _id: urgentId,
        displayOrder: -1023, // should be anything less than 1 (the 0th task's displayOrder)
      },
      {
        _id: urgentId,
        urgent: {
          at: now,
          appliedAt: now,
        },
      },
    ]);
  });

  it('should work when a planned task is urgent now', () => {
    const util = fakeTaskUtils();
    const now = Date.now(); // arbitrary

    const open: Task[] = [
      util.fakeTask({
        displayOrder: 1,
      }),
      util.fakeTask({
        displayOrder: 2,
      }),
      util.fakeTask({
        displayOrder: 3,
        urgent: {
          at: now,
        },
      }),
      util.fakeTask({
        displayOrder: 4,
      }),
      util.fakeTask(),
      util.fakeTask(),
    ];
    const urgentId = open[2]._id;

    const updates = getDueAutomaticUpdates(open, now);

    expect(updates).toEqual([
      {
        _id: urgentId,
        displayOrder: -1023, // should be anything less than 1 (the 0th task's displayOrder)
      },
      {
        _id: urgentId,
        urgent: {
          at: now,
          appliedAt: now,
        },
      },
    ]);
  });

  it('should put later urgent tasks above earlier ones', () => {
    const util = fakeTaskUtils();
    const now = Date.now(); // arbitrary
    const earlier = now - 1000;

    const open: Task[] = [
      util.fakeTask({
        displayOrder: 1,
      }),
      util.fakeTask({
        displayOrder: 2,
      }),
      util.fakeTask({
        displayOrder: 3,
        urgent: {
          at: now,
        },
      }),
      util.fakeTask({
        displayOrder: 4,
      }),
      util.fakeTask({
        urgent: {
          at: earlier,
        },
      }),
      util.fakeTask(),
    ];
    const urgentId1 = open[2]._id;
    const urgentId2 = open[4]._id;

    const updates = getDueAutomaticUpdates(open, now);

    expect(updates).toEqual([
      {
        _id: urgentId2,
        displayOrder: -1023, // should be anything less than 1 (the 0th task's displayOrder)
      },
      {
        _id: urgentId1,
        displayOrder: -2047, // should be anything less than the next displayOrder
      },
      {
        _id: urgentId1,
        urgent: {
          at: now,
          appliedAt: now,
        },
      },
      {
        _id: urgentId2,
        urgent: {
          at: earlier,
          appliedAt: now,
        },
      },
    ]);
  });
});

describe('getMostRecentInterruption', () => {
  it('should return the most recent past-urgent task', () => {
    const util = fakeTaskUtils();
    const now = Date.now(); // arbitrary
    const earlier = now - 1000;

    const open: Task[] = [
      util.fakeTask({
        displayOrder: 0,
      }),
      util.fakeTask({
        displayOrder: 1,
        urgent: {
          at: now,
          appliedAt: now,
        },
      }),
      util.fakeTask({
        displayOrder: 2,
        urgent: {
          at: earlier,
          appliedAt: now,
        },
      }),
      util.fakeTask({
        displayOrder: 3,
      }),
      util.fakeTask({
        displayOrder: 3,
      }),
      util.fakeTask({
        urgent: {
          at: earlier,
          appliedAt: now,
        },
      }),
      util.fakeTask(),
    ];
    const mostRecentUrgentTask = open[1];

    const result = getMostRecentInterruption(open, now);

    expect(result).toEqual([now, mostRecentUrgentTask]);
  });
});
