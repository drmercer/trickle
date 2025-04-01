import { describe, expect, it } from 'vitest';
import { applyUpdates, type Task } from '../../types/task';
import { fakeTaskUtils } from '../../types/task.testutils';
import { rangeArr } from '../generic/array';
import { getDisplayOrderForMovingToIdx, moveTaskToIdx } from './plan';

describe('getDisplayOrderForMovingToIdx', () => {
  describe('inserting a new task', () => {
    it('should work for idx 0', () => {
      const plan = fakeTaskUtils().fakePlanBySize(10);
      const displayOrder = getDisplayOrderForMovingToIdx(plan, 0);
      expect(displayOrder).toBeLessThan(plan[0].displayOrder!);
    });

    it('should work for idx 1', () => {
      const plan = fakeTaskUtils().fakePlanBySize(10);
      const displayOrder = getDisplayOrderForMovingToIdx(plan, 1);
      expect(displayOrder).toBeGreaterThan(plan[0].displayOrder!);
      expect(displayOrder).toBeLessThan(plan[1].displayOrder!);
    });

    it('should work for idx n-1', () => {
      const plan = fakeTaskUtils().fakePlanBySize(10);
      const displayOrder = getDisplayOrderForMovingToIdx(plan, 9);
      expect(displayOrder).toBeGreaterThan(plan[8].displayOrder!);
      expect(displayOrder).toBeLessThan(plan[9].displayOrder!);
    });

    it('should work for idx n', () => {
      const plan = fakeTaskUtils().fakePlanBySize(10);
      const displayOrder = getDisplayOrderForMovingToIdx(plan, 10);
      expect(displayOrder).toBeGreaterThan(plan[9].displayOrder!);
    });
  });

  describe('moving an existing task', () => {
    it('should work for n-1 -> 0', () => {
      const plan = fakeTaskUtils().fakePlanBySize(10);
      const displayOrder = getDisplayOrderForMovingToIdx(plan, 0, 9);
      expect(displayOrder).toBeLessThan(plan[0].displayOrder!);
    });

    it('should work for idx 0 -> n-1', () => {
      const plan = fakeTaskUtils().fakePlanBySize(10);
      const displayOrder = getDisplayOrderForMovingToIdx(plan, 9, 0);
      expect(displayOrder).toBeGreaterThan(plan[9].displayOrder!);
    });

    it('should work for idx 1 -> n-1', () => {
      const plan = fakeTaskUtils().fakePlanBySize(10);
      const displayOrder = getDisplayOrderForMovingToIdx(plan, 9, 1);
      expect(displayOrder).toBeGreaterThan(plan[9].displayOrder!);
    });

    it('should work for idx 1 -> n-2', () => {
      const plan = fakeTaskUtils().fakePlanBySize(10);
      const displayOrder = getDisplayOrderForMovingToIdx(plan, 8, 1);
      expect(displayOrder).toBeGreaterThan(plan[8].displayOrder!);
      expect(displayOrder).toBeLessThan(plan[9].displayOrder!);
    });
  });
});

describe('moveTaskToIdx', () => {
  function expectNoUnsorted(tasks: Task[]) {
    expect(tasks.find((t) => t.displayOrder === null)).toBeUndefined();
  }
  describe('inserting a new task', () => {
    it('should work for idx 0', () => {
      const { fakePlanBySize, fakeTask } = fakeTaskUtils();
      const plan = fakePlanBySize(5);
      const t = fakeTask();
      const tasks = [...plan, t];
      const result = applyUpdates(tasks, moveTaskToIdx(plan, t, 0));
      expect(result.map((t) => t.text)).toEqual([
        t.text,
        'Fake Task 0',
        'Fake Task 1',
        'Fake Task 2',
        'Fake Task 3',
        'Fake Task 4',
      ]);
    });

    it('should work for idx 1', () => {
      const { fakePlanBySize, fakeTask } = fakeTaskUtils();
      const plan = fakePlanBySize(5);
      const t = fakeTask();
      const tasks = [...plan, t];
      const result = applyUpdates(tasks, moveTaskToIdx(plan, t, 1));
      expect(result.map((t) => t.text)).toEqual([
        'Fake Task 0',
        t.text,
        'Fake Task 1',
        'Fake Task 2',
        'Fake Task 3',
        'Fake Task 4',
      ]);
    });

    it('should work for idx n-1', () => {
      const { fakePlanBySize, fakeTask } = fakeTaskUtils();
      const plan = fakePlanBySize(5);
      const t = fakeTask();
      const tasks = [...plan, t];
      const result = applyUpdates(tasks, moveTaskToIdx(plan, t, 4));
      expect(result.map((t) => t.text)).toEqual([
        'Fake Task 0',
        'Fake Task 1',
        'Fake Task 2',
        'Fake Task 3',
        t.text,
        'Fake Task 4',
      ]);
    });

    it('should work for idx n', () => {
      const { fakePlanBySize, fakeTask } = fakeTaskUtils();
      const plan = fakePlanBySize(5);
      const t = fakeTask();
      const tasks = [...plan, t];
      const result = applyUpdates(tasks, moveTaskToIdx(plan, t, 5));
      expect(result.map((t) => t.text)).toEqual([
        'Fake Task 0',
        'Fake Task 1',
        'Fake Task 2',
        'Fake Task 3',
        'Fake Task 4',
        t.text,
      ]);
      expectNoUnsorted(result);
    });
  });

  describe('moving an existing task', () => {
    it.each(rangeArr(0, 5).map((i) => [i]))(
      'should work for no-op (idx %s)',
      (i) => {
        const { fakePlanBySize } = fakeTaskUtils();
        const plan = fakePlanBySize(5);
        const t = plan[i];
        const result = applyUpdates(plan, moveTaskToIdx(plan, t, i));
        expect(result).toEqual(plan);
        expectNoUnsorted(result);
      },
    );

    it('should work for n-1 -> 0', () => {
      const { fakePlanBySize } = fakeTaskUtils();
      const plan = fakePlanBySize(5);
      const t = plan[plan.length - 1];
      const result = applyUpdates(plan, moveTaskToIdx(plan, t, 0));
      expect(result.map((t) => t.text)).toEqual([
        t.text,
        'Fake Task 0',
        'Fake Task 1',
        'Fake Task 2',
        'Fake Task 3',
      ]);
      expectNoUnsorted(result);
    });

    it('should work for idx 0 -> n-1', () => {
      const { fakePlanBySize } = fakeTaskUtils();
      const plan = fakePlanBySize(5);
      const t = plan[0];
      const result = applyUpdates(
        plan,
        moveTaskToIdx(plan, t, plan.length - 1),
      );
      expect(result.map((t) => t.text)).toEqual([
        'Fake Task 1',
        'Fake Task 2',
        'Fake Task 3',
        'Fake Task 4',
        t.text,
      ]);
      expectNoUnsorted(result);
    });

    it('should work for n-1 -> middle', () => {
      const { fakePlanBySize } = fakeTaskUtils();
      const plan = fakePlanBySize(5);
      const t = plan[plan.length - 1];
      const result = applyUpdates(plan, moveTaskToIdx(plan, t, 2));
      expect(result.map((t) => t.text)).toEqual([
        'Fake Task 0',
        'Fake Task 1',
        t.text,
        'Fake Task 2',
        'Fake Task 3',
      ]);
      expectNoUnsorted(result);
    });

    it('should work for idx 0 -> middle', () => {
      const { fakePlanBySize } = fakeTaskUtils();
      const plan = fakePlanBySize(5);
      const t = plan[0];
      const result = applyUpdates(plan, moveTaskToIdx(plan, t, 2));
      expect(result.map((t) => t.text)).toEqual([
        'Fake Task 1',
        'Fake Task 2',
        t.text,
        'Fake Task 3',
        'Fake Task 4',
      ]);
      expectNoUnsorted(result);
    });

    it('should work for middle -> 0', () => {
      const { fakePlanBySize } = fakeTaskUtils();
      const plan = fakePlanBySize(5);
      const t = plan[2];
      const result = applyUpdates(plan, moveTaskToIdx(plan, t, 0));
      expect(result.map((t) => t.text)).toEqual([
        t.text,
        'Fake Task 0',
        'Fake Task 1',
        'Fake Task 3',
        'Fake Task 4',
      ]);
      expectNoUnsorted(result);
    });

    it('should work for idx middle -> n-1', () => {
      const { fakePlanBySize } = fakeTaskUtils();
      const plan = fakePlanBySize(5);
      const t = plan[2];
      const result = applyUpdates(
        plan,
        moveTaskToIdx(plan, t, plan.length - 1),
      );
      expect(result.map((t) => t.text)).toEqual([
        'Fake Task 0',
        'Fake Task 1',
        'Fake Task 3',
        'Fake Task 4',
        t.text,
      ]);
      expectNoUnsorted(result);
    });
  });
});
