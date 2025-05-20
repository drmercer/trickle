import { v } from 'convex/values';
import schema from '../schema';
import { vTask } from '../task/taskschema';

export const vActivity = schema.tables.activities.validator;

export const vActivityWithTask = v.object({
  ...vActivity.fields,
  task: vTask,
});
