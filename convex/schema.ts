import { defineSchema, defineTable, s } from "convex/schema";

export default defineSchema({
  grants: defineTable({
    name: s.string(),
    ownerId: s.id("users"),
  }),
  tasks: defineTable({
    complete: s.optional(s.boolean()),
    displayOrder: s.union(s.null(), s.number()),
    ownerId: s.id("users"),
    // deprecated - use projectId instead
    parentId: s.optional(s.union(s.id("tasks"), s.null())),
    projectId: s.union(s.id("projects"), s.null()),
    instanceOfProject: s.union(s.id("projects"), s.null()),
    text: s.string(),
    urgentAt: s.union(s.null(), s.number()),
  }).index('by_owner', ['ownerId', 'complete']),
  users: defineTable({
    tokenId: s.string(),
  }),
  // Projects
  projects: defineTable({
    ownerId: s.id("users"),
    title: s.string(),
    parentProjectId: s.union(s.id('projects'), s.null()),
    archived: s.boolean(),
  }).index('by_owner', ['ownerId', 'archived']),
});
