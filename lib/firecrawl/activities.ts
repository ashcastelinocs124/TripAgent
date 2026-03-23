import { getFirecrawlClient } from "./client";
import { ActivityResultSchema, type ActivityResult, type SearchActivitiesInput } from "@/lib/schemas";

function normalizeActivityResults(payload: unknown): ActivityResult[] {
  if (!payload || typeof payload !== "object") return [];

  const candidates =
    Array.isArray((payload as { activities?: unknown }).activities)
      ? ((payload as { activities: unknown[] }).activities as unknown[])
      : Array.isArray(payload)
        ? payload
        : [];

  return candidates
    .map((item) => {
      if (!item || typeof item !== "object") return null;

      const activity = ActivityResultSchema.safeParse({
        name: (item as any).name,
        category: (item as any).category,
        rating: (item as any).rating,
        reviewCount: (item as any).reviewCount,
        duration: (item as any).duration,
        priceRange: (item as any).priceRange,
        price: (item as any).price,
        description: (item as any).description,
        providerUrl: (item as any).providerUrl || (item as any).url || "https://www.tripadvisor.com",
        displayName: (item as any).name,
      });

      return activity.success ? activity.data : null;
    })
    .filter((item): item is ActivityResult => item !== null);
}

const ACTIVITY_EXTRACT_SCHEMA = {
  type: "object" as const,
  properties: {
    activities: {
      type: "array" as const,
      description: "List of things to do, attractions, tours, restaurants",
      items: {
        type: "object" as const,
        properties: {
          name: { type: "string" as const, description: "Activity name" },
          category: { type: "string" as const, description: "Category like Museums, Food, Tours" },
          rating: { type: "number" as const, description: "Rating out of 5" },
          reviewCount: { type: "number" as const, description: "Number of reviews" },
          duration: { type: "string" as const, description: "Duration like 2-3 hours" },
          priceRange: { type: "string" as const, description: "Price range $, $$, $$$" },
          price: { type: "number" as const, description: "Price in USD" },
          description: { type: "string" as const, description: "Short description" },
          providerUrl: { type: "string" as const, description: "URL to book or view" },
        },
        required: ["name"],
      },
    },
  },
  required: ["activities"],
};

export async function searchActivities(params: SearchActivitiesInput): Promise<ActivityResult[]> {
  const interests = Array.isArray(params.interests) ? params.interests.join(", ") : params.interests || "";
  const query = `best things to do in ${params.destination}${interests ? ` ${interests}` : ""} attractions tours restaurants`;
  console.log("[firecrawl:activities] Searching:", query);

  try {
    const client = getFirecrawlClient() as any;
    const results = await client.search(query, { limit: 3 });

    console.log("[firecrawl:activities] Search results:", results?.success, "count:", results?.data?.length);

    if (!results?.success || !results?.data?.length) return [];

    for (const result of results.data) {
      if (!result.url) continue;
      console.log("[firecrawl:activities] Scraping:", result.url);

      try {
        const scraped = await client.scrapeUrl(result.url, {
          formats: ["extract"],
          extract: {
            schema: ACTIVITY_EXTRACT_SCHEMA,
            prompt: `Extract all things to do, attractions, tours, and restaurants from this page for ${params.destination}. Include ratings, prices, durations, and descriptions where available.`,
          },
        });

        if (scraped?.success && scraped?.extract) {
          console.log("[firecrawl:activities] Extracted:", JSON.stringify(scraped.extract).slice(0, 500));
          const activities = normalizeActivityResults(scraped.extract);
          if (activities.length > 0) return activities.slice(0, 10);
        }
      } catch (e) {
        console.log("[firecrawl:activities] Scrape failed for", result.url);
      }
    }

    return [];
  } catch (err) {
    console.error("[firecrawl:activities] Error:", err);
    return [];
  }
}
