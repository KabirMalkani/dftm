import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const listActiveCategories = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("categories")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect();
  },
});

export const getUserCategories = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const userCategories = await ctx.db
      .query("userCategories")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const categories = await Promise.all(
      userCategories.map(async (uc) => {
        const category = await ctx.db.get(uc.categoryId);
        return {
          ...category,
          isSubscribed: uc.isSubscribed,
        };
      })
    );

    return categories.filter(Boolean);
  },
});

export const toggleCategorySubscription = mutation({
  args: { categoryId: v.id("categories") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const existing = await ctx.db
      .query("userCategories")
      .withIndex("by_user_category", (q) => 
        q.eq("userId", userId).eq("categoryId", args.categoryId)
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        isSubscribed: !existing.isSubscribed,
      });
    } else {
      await ctx.db.insert("userCategories", {
        userId,
        categoryId: args.categoryId,
        isSubscribed: true,
        createdAt: Date.now(),
      });
    }
  },
});

export const seedCategories = mutation({
  args: {},
  handler: async (ctx) => {
    const categories = [
      { name: "Technology", description: "Tech news and innovations" },
      { name: "Business", description: "Business and finance news" },
      { name: "Healthcare", description: "Medical and healthcare updates" },
      { name: "Environment", description: "Environmental and climate news" },
      { name: "Politics", description: "Political news and updates" },
      { name: "Sports", description: "Sports news and events" },
      { name: "Entertainment", description: "Entertainment and media news" },
    ];

    for (const category of categories) {
      const existing = await ctx.db
        .query("categories")
        .filter((q) => q.eq(q.field("name"), category.name))
        .first();

      if (!existing) {
        await ctx.db.insert("categories", {
          ...category,
          isActive: true,
        });
      }
    }
  },
});
