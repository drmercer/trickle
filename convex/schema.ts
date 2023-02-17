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
    parentId: s.optional(s.union(s.id("tasks"), s.null())),
    text: s.string(),
    urgentAt: s.union(s.null(), s.number()),
  }).index('by_owner', ['ownerId', 'complete']),
  users: defineTable({
    tokenId: s.string(),
  }),
});
