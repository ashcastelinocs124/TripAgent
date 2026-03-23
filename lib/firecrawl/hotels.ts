import { getFirecrawlClient } from "./client";
import { HotelResultSchema, type HotelResult, type SearchHotelsInput } from "@/lib/schemas";

function normalizeHotelResults(payload: unknown): HotelResult[] {
  if (!payload || typeof payload !== "object") return [];

  const candidates =
    Array.isArray((payload as { hotels?: unknown }).hotels)
      ? ((payload as { hotels: unknown[] }).hotels as unknown[])
      : Array.isArray(payload)
        ? payload
        : [];

  return candidates
    .map((item) => {
      if (!item || typeof item !== "object") return null;

      const hotel = HotelResultSchema.safeParse({
        name: (item as any).name,
        location: (item as any).location || (item as any).neighborhood || (item as any).address || "City center",
        rating: (item as any).rating,
        reviewCount: (item as any).reviewCount,
        pricePerNight: (item as any).pricePerNight || (item as any).price,
        totalPrice: (item as any).totalPrice || ((item as any).pricePerNight || (item as any).price || 0),
        amenities: Array.isArray((item as any).amenities) ? (item as any).amenities : [],
        providerUrl: (item as any).providerUrl || (item as any).url || "https://www.booking.com",
        displayName: (item as any).name,
      });

      return hotel.success ? hotel.data : null;
    })
    .filter((item): item is HotelResult => item !== null);
}

const HOTEL_EXTRACT_SCHEMA = {
  type: "object" as const,
  properties: {
    hotels: {
      type: "array" as const,
      description: "List of hotels with prices",
      items: {
        type: "object" as const,
        properties: {
          name: { type: "string" as const, description: "Hotel name" },
          location: { type: "string" as const, description: "Neighborhood or area" },
          rating: { type: "number" as const, description: "Rating score" },
          reviewCount: { type: "number" as const, description: "Number of reviews" },
          pricePerNight: { type: "number" as const, description: "Price per night in USD" },
          totalPrice: { type: "number" as const, description: "Total price in USD" },
          amenities: { type: "array" as const, items: { type: "string" as const }, description: "Amenities" },
          providerUrl: { type: "string" as const, description: "Booking URL" },
        },
        required: ["name", "location", "pricePerNight"],
      },
    },
  },
  required: ["hotels"],
};

export async function searchHotels(params: SearchHotelsInput): Promise<HotelResult[]> {
  const query = `hotels in ${params.location} ${params.checkIn} to ${params.checkOut} price per night USD${params.maxPricePerNight ? ` under $${params.maxPricePerNight}` : ""}`;
  console.log("[firecrawl:hotels] Searching:", query);

  try {
    const client = getFirecrawlClient() as any;
    const results = await client.search(query, { limit: 3 });

    console.log("[firecrawl:hotels] Search results:", results?.success, "count:", results?.data?.length);

    if (!results?.success || !results?.data?.length) return [];

    for (const result of results.data) {
      if (!result.url) continue;
      console.log("[firecrawl:hotels] Scraping:", result.url);

      try {
        const scraped = await client.scrapeUrl(result.url, {
          formats: ["extract"],
          extract: {
            schema: HOTEL_EXTRACT_SCHEMA,
            prompt: `Extract all hotel listings from this page. For each hotel include name, neighborhood/location, rating, price per night in USD, total price, amenities, and booking URL. Location: ${params.location}.`,
          },
        });

        if (scraped?.success && scraped?.extract) {
          console.log("[firecrawl:hotels] Extracted:", JSON.stringify(scraped.extract).slice(0, 500));
          const hotels = normalizeHotelResults(scraped.extract);
          if (hotels.length > 0) return hotels.slice(0, 5);
        }
      } catch (e) {
        console.log("[firecrawl:hotels] Scrape failed for", result.url);
      }
    }

    return [];
  } catch (err) {
    console.error("[firecrawl:hotels] Error:", err);
    return [];
  }
}
