import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  categories: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    isActive: v.boolean(),
  }).index("by_active", ["isActive"]),

  companies: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    website: v.optional(v.string()),
    industry: v.optional(v.string()),
    isVerified: v.boolean(),
  }).index("by_name", ["name"]),

  domains: defineTable({
    domain: v.string(),
    companyId: v.optional(v.id("companies")),
    views: v.number(),
    lastVisited: v.optional(v.number()),
    isProcessed: v.boolean(),
  })
    .index("by_domain", ["domain"])
    .index("by_company", ["companyId"])
    .index("by_views", ["views"])
    .index("by_unprocessed", ["isProcessed", "views"]),

  news: defineTable({
    title: v.string(),
    content: v.string(),
    url: v.string(),
    publishedAt: v.number(),
    companyId: v.id("companies"),
    categoryId: v.id("categories"),
    source: v.string(),
    sentiment: v.optional(v.string()),
  })
    .index("by_company_category", ["companyId", "categoryId"])
    .index("by_category", ["categoryId"])
    .index("by_published", ["publishedAt"]),

  userCategories: defineTable({
    userId: v.id("users"),
    categoryId: v.id("categories"),
    isSubscribed: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_category", ["categoryId"])
    .index("by_user_category", ["userId", "categoryId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
