import { Grant, grantIdByKey } from '../../src/types/grant';
import type { NewTask, Task } from '../../src/types/task';
import { mutation } from "../_generated/server";

export interface NewTaskByGrant extends Omit<NewTask, 'displayOrder' | 'parentId'> {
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
  const message: Omit<Task, '_id'> = {
    ownerId: grant.ownerId,
    displayOrder: null,
    parentId: null, // TODO set parent for grant
    ...newTask,
  };
  await db.insert("tasks", message);
  return AddByGrantResult.Success;
});
