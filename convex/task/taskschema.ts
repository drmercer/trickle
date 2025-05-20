import { v } from 'convex/values';
import schema from '../schema';
import { nullish } from '../util/v';

export const vTask = schema.tables.tasks.validator;

export const vTiming = vTask.fields.urgent;

// TODO(someday) build this more like the NewTask type is built, by omitting fields from the Task schema
export const vNewTask = v.object({
  complete: v.optional(v.boolean()),
  displayOrder: v.union(v.null(), v.number()),
  text: v.string(),
  urgent: v.optional(vTiming),
  doable: v.optional(vTiming),
  special: v.optional(
    v.union(
      v.null(),
      v.object({
        type: v.literal('planning'),
        project: v.union(v.id('projects'), v.null()),
      }),
    ),
  ),
  parentId: nullish(v.id('tasks')),
});
