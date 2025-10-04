import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const trackVisit = mutation({
  args: { domain: v.string() },
  handler: async (ctx, args) => {
    const existingDomain = await ctx.db
      .query("domains")
      .withIndex("by_domain", (q) => q.eq("domain", args.domain))
      .unique();

    if (existingDomain) {
      await ctx.db.patch(existingDomain._id, {
        views: existingDomain.views + 1,
        lastVisited: Date.now(),
      });
    } else {
      await ctx.db.insert("domains", {
        domain: args.domain,
        views: 1,
        lastVisited: Date.now(),
        isProcessed: false,
      });
    }
  },
});

export const getTopUnprocessedDomains = query({
  args: { limit: v.number() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("domains")
      .withIndex("by_unprocessed", (q) => q.eq("isProcessed", false))
      .order("desc")
      .take(args.limit);
  },
});

export const markDomainProcessed = mutation({
  args: { domainId: v.id("domains"), companyId: v.union(v.id("companies"), v.null()) },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.domainId, {
      isProcessed: true,
      companyId: args.companyId || undefined,
    });
  },
});
