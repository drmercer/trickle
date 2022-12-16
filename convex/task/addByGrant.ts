import { Grant, grantIdByKey } from '../../src/types/grant';
import type { NewTask, Task } from '../../src/types/task';
import { mutation } from "../_generated/server";

export interface NewTaskByGrant extends Omit<NewTask, 'displayOrder'> {
  grantKey: string
}

export enum AddByGrantResult {
  Success = 'Success',
  InvalidGrantKey = 'InvalidGrantKey',
}

export default mutation(async ({ db }, { grantKey, ...newTask }: NewTaskByGrant): Promise<AddByGrantResult> => {
  const grantId = grantIdByKey(grantKey);
  const grant = await db.get(grantId) as Grant | undefined;
  if (!grant) {
    return AddByGrantResult.InvalidGrantKey;
  }
  // const message: Omit<Task, '_id'> = {
  //   ...newTask,
  //   displayOrder: null,
  //   urgentAt: null,
  // };
  // await db.insert("tasks", message);
  // return AddByGrantResult.Success;
  // TODO user grants
  return AddByGrantResult.InvalidGrantKey;
});
