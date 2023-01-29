import { Id } from "../../convex/_generated/dataModel";
import { randomTaskId } from "../fn/task/convex";
import { Task, PlannedTask } from "./task";
import { UserId } from "./user";

export const TestUserId: UserId = new Id('users', '1234567890');

export function fakeTaskUtils() {
  let counter = 0;

  function fakeTask(): Task
  function fakeTask<T extends Partial<Task>>(params: T): Task & T
  function fakeTask<T extends Partial<Task>>(params?: T): Task & T {
    const num = counter++;
    const defaults: Task = {
      _id: randomTaskId(),
      _creationTime: Date.now(),
      ownerId: TestUserId,
      displayOrder: num,
      urgentAt: null,
      parentId: null,
      complete: false,
      text: `Fake Task ${num}`,
      ...params,
    };
    return {
      ...defaults,
      ...params,
    } as Task & T;
  }

  function fakePlan(...names: string[]): Task[] {
    return names.map((text, i) => fakeTask({
      text,
      displayOrder: i,
    }))
  }

  function fakePlanBySize(length: number): PlannedTask[] {
    return new Array(length).fill(0).map((_, i) => fakeTask({
      displayOrder: i,
    }));
  }

  return {
    fakeTask,
    fakePlan,
    fakePlanBySize,
  }
}

