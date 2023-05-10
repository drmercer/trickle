import { defineSchema, defineTable } from "convex/schema";
import { v } from "convex/values";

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
    projectId: v.union(v.id("projects"), v.null()),
    instanceOfProject: v.union(v.id("projects"), v.null()),
    text: v.string(),
    urgentAt: v.union(v.null(), v.number()),
    special: v.union(
      v.null(),
      v.object({
        type: v.literal('planning'),
        project: v.union(v.id('projects'), v.null()),
      }),
      // TODO calendar, system message, from extension, from email, etc.
    ),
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
