import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const timing = v.object({
  at: v.number(),
  appliedAt: v.optional(v.number()),
});

export default defineSchema({

  connections: defineTable({
    ownerId: v.id("users"),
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
    ownerId: v.id("users"),
    projectId: v.optional(v.union(v.id("projects"), v.null())),
    instanceOfProject: v.optional(v.union(v.id("projects"), v.null())),
    text: v.string(),
    // Dual writes migration from urgentAt -> urgent
    urgentAt: v.optional(v.union(v.null(), v.number())),
    urgent: v.optional(timing),
    special: v.optional(v.union(
      v.null(),
      v.object({
        type: v.literal('planning'),
        project: v.union(v.id('projects'), v.null()),
      }),
      // TODO calendar, system message, from extension, from email, etc.
    )),
    // NOT USED ANYMORE but needed for schema validation
    parentId: v.optional(v.union(v.null(), v.id('tasks'))),
  })
    .index('by_owner', ['ownerId', 'complete']),

  users: defineTable({
    tokenId: v.string(),
  }),

  projects: defineTable({
    ownerId: v.id("users"),
    title: v.string(),
    parentProjectId: v.union(v.id('projects'), v.null()),
    archived: v.boolean(),
  })
    .index('by_owner', ['ownerId', 'archived']),
});
