import { Task, randomTaskId, PlannedTask } from "./task";

export const TestWorkspace = 'TestWorkspaceId1234';

export function fakeTaskUtils(workspaceId: string = TestWorkspace) {
  let counter = 0;

  function fakeTask(): Task
  function fakeTask<T extends Partial<Task>>(params: T): Task & T
  function fakeTask<T extends Partial<Task>>(params?: T): Task & T {
    const num = counter++;
    const defaults: Task = {
      _id: randomTaskId(),
      workspaceId,
      displayOrder: num,
      urgentAt: null,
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

