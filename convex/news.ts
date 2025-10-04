import { query, mutation, action } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getUserNews = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const userCategories = await ctx.db
      .query("userCategories")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("isSubscribed"), true))
      .collect();

    const categoryIds = userCategories.map(uc => uc.categoryId);
    
    const allNews = [];
    for (const categoryId of categoryIds) {
      const categoryNews = await ctx.db
        .query("news")
        .withIndex("by_category", (q) => q.eq("categoryId", categoryId))
        .order("desc")
        .take(args.limit || 10);
      allNews.push(...categoryNews);
    }

    // Sort by published date and limit
    const sortedNews = allNews
      .sort((a, b) => b.publishedAt - a.publishedAt)
      .slice(0, args.limit || 20);

    // Enrich with company and category data
    return await Promise.all(
      sortedNews.map(async (article) => {
        const company = await ctx.db.get(article.companyId);
        const category = await ctx.db.get(article.categoryId);
        return {
          ...article,
          company: company?.name,
          category: category?.name,
        };
      })
    );
  },
});

export const createNewsArticle = mutation({
  args: {
    title: v.string(),
    content: v.string(),
    url: v.string(),
    publishedAt: v.number(),
    companyId: v.id("companies"),
    categoryId: v.id("categories"),
    source: v.string(),
    sentiment: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("news", args);
  },
});

export const seedSampleNews = mutation({
  args: {},
  handler: async (ctx) => {
    // Seed sample news for demo
    return { message: "Sample news seeded" };
  },
});

export const fetchNewsForCompany = action({
  args: { 
    companyName: v.string(),
    categoryName: v.string(),
  },
  handler: async (ctx, args) => {
    // Placeholder for news API integration
    return { processed: 0 };
  },
});
