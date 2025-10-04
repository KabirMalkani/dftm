import { action } from "./_generated/server";
import { v } from "convex/values";
import { api, internal } from "./_generated/api";
import { Id } from "./_generated/dataModel";

export const identifyCompanyFromDomain = action({
  args: { domain: v.string() },
  handler: async (ctx, args): Promise<Id<"companies"> | null> => {
    const openai = await import("openai").then(m => m.default);
    
    const client = new openai({
      baseURL: process.env.CONVEX_OPENAI_BASE_URL,
      apiKey: process.env.CONVEX_OPENAI_API_KEY,
    });

    const prompt = `Given the domain "${args.domain}", identify the parent company name. 
    Respond with just the company name, or "UNKNOWN" if you cannot determine it.
    Examples:
    - google.com -> Google
    - microsoft.com -> Microsoft
    - amazon.com -> Amazon
    - cnn.com -> CNN
    - techcrunch.com -> TechCrunch`;

    try {
      const response = await client.chat.completions.create({
        model: "gpt-4.1-nano",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 50,
        temperature: 0.1,
      });

      const companyName = response.choices[0]?.message?.content?.trim();
      
      if (!companyName || companyName === "UNKNOWN") {
        return null;
      }

      // Check if company already exists
      const existingCompany = await ctx.runQuery(api.companies.findCompanyByName, {
        name: companyName,
      });

      if (existingCompany) {
        return existingCompany._id;
      }

      // Create new company
      const companyId = await ctx.runMutation(api.companies.createCompany, {
        name: companyName,
        website: `https://${args.domain}`,
      });

      return companyId;
    } catch (error) {
      console.error("Error identifying company:", error);
      return null;
    }
  },
});

export const processTopDomains = action({
  args: {},
  handler: async (ctx): Promise<{ processed: number }> => {
    const topDomains = await ctx.runQuery(api.domains.getTopUnprocessedDomains, {
      limit: 5,
    });

    for (const domain of topDomains) {
      const companyId: Id<"companies"> | null = await ctx.runAction(api.ai.identifyCompanyFromDomain, {
        domain: domain.domain,
      });

      await ctx.runMutation(api.domains.markDomainProcessed, {
        domainId: domain._id,
        companyId,
      });
    }

    return { processed: topDomains.length };
  },
});
