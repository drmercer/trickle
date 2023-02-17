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
    // TODO clean this up!
    parentId: s.optional(s.union(s.id("tasks"), s.null(), s.string())),
    text: s.string(),
    urgentAt: s.union(s.null(), s.number()),
  }),
  users: defineTable({
    tokenId: s.string(),
  }),
});
