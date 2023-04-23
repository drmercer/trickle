import { defineSchema, defineTable } from "convex/schema";
import { v } from "convex/values";

export default defineSchema({
  grants: defineTable({
    name: v.string(),
    ownerId: v.id("users"),
  }),
  tasks: defineTable({
    complete: v.optional(v.boolean()),
    displayOrder: v.union(v.null(), v.number()),
    ownerId: v.id("users"),
    projectId: v.union(v.id("projects"), v.null()),
    instanceOfProject: v.union(v.id("projects"), v.null()),
    text: v.string(),
    urgentAt: v.union(v.null(), v.number()),
  }).index('by_owner', ['ownerId', 'complete']),
  users: defineTable({
    tokenId: v.string(),
  }),
  // Projects
  projects: defineTable({
    ownerId: v.id("users"),
    title: v.string(),
    parentProjectId: v.union(v.id('projects'), v.null()),
    archived: v.boolean(),
  }).index('by_owner', ['ownerId', 'archived']),
});
