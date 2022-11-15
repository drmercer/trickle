import { Task, randomTaskId } from "./task";

export const TestWorkspace = 'TestWorkspaceId1234';

export function fakeTaskUtils(workspaceId: string = TestWorkspace) {
  let counter = 0;

  function fakeTask(params?: Partial<Task>): Task {
    const num = counter++;
    return {
      _id: randomTaskId(),
      workspaceId,
      displayOrder: num,
      complete: false,
      text: `Fake Task ${num}`,
      ...params,
    };
  }

  function fakePlan(...names: string[]): Task[] {
    return names.map(text => fakeTask({
      text,
    }))
  }

  function fakePlanBySize(length: number): Task[] {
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

