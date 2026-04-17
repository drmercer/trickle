import { defineSchema, defineTable } from 'convex/server';
import { v, type Validator } from 'convex/values';
import { nullish } from './util/v';

const isPreviewEnv =
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  !!process?.env?.VERCEL_ENV && process.env.VERCEL_ENV == 'preview';

const timing = v.object({
  at: v.number(),
  appliedAt: v.optional(v.number()),
});

export default defineSchema(
  {
    connections: defineTable({
      ownerId: v.id('users'),
      name: v.string(),
      typeDetails: v.union(
        v.object({
          type: v.literal('api'),
          apiKey: v.string(),
        }),
        v.object({
          type: v.literal('ical'),
          url: v.string(),
        }),
      ),
    })
      .index('by_owner', ['ownerId'])
      .index('by_api_key', ['typeDetails.apiKey']),

    tasks: defineTable({
      complete: v.optional(v.boolean()),
      displayOrder: v.union(v.null(), v.number()),
      ownerId: v.id('users'),
      text: v.string(),
      urgent: v.optional(timing),
      doable: v.optional(timing),
      special: v.optional(
        v.union(
          v.null(),
          v.object({
            type: v.literal('planning'),
            project: v.union(v.id('projects'), v.null()),
          }),
          // TODO calendar, system message, from extension, from email, etc.
        ),
      ),
      parentId: nullish(v.id('tasks')),
      extensionId: nullish(v.id('extensions')),
      // TODO remove these!
      projectId: nullish(v.id('projects')),
      instanceOfProject: nullish(v.id('projects')),
    })
      .index('by_owner', ['ownerId', 'complete'])
      .index('by_extension', ['extensionId']),

    users: defineTable({
      tokenId: v.string(),
    }),

    projects: defineTable({
      ownerId: v.id('users'),
      title: v.string(),
      parentProjectId: v.union(v.id('projects'), v.null()),
      archived: v.boolean(),
    }).index('by_owner', ['ownerId', 'archived']),

    activities: defineTable({
      type: v.string(),
      timestamp: v.number(),
      ownerId: v.id('users'),
      taskId: v.optional(v.id('tasks')),
      description: v.optional(v.string()),
      duration: v.optional(v.number()),
    }).index('by_owner', ['ownerId', 'timestamp']),

    extensions: defineTable({
      url: v.string(),
      ownerId: v.id('users'),
      // if the deviceId is set, then the extension only runs on that device
      deviceId: v.optional(v.string()),
      externalEventRules: v.optional(
        v.array(
          v.object({
            regex: v.string(),
            output: v.string(),
            projectId: nullish(v.id('projects')),
            priority: v.string(),
          }),
        ),
      ),
    }).index('by_owner', ['ownerId']),
  },
  {
    schemaValidation: !isPreviewEnv,
  },
);
