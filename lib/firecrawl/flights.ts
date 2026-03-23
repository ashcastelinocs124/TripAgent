import { getFirecrawlClient } from "./client";
import { FlightResultSchema, type FlightResult, type SearchFlightsInput } from "@/lib/schemas";

function normalizeFlightResults(payload: unknown): FlightResult[] {
  if (!payload || typeof payload !== "object") return [];

  const candidates =
    Array.isArray((payload as { flights?: unknown }).flights)
      ? ((payload as { flights: unknown[] }).flights as unknown[])
      : Array.isArray(payload)
        ? payload
        : [];

  return candidates
    .map((item) => {
      if (!item || typeof item !== "object") return null;

      const flight = FlightResultSchema.safeParse({
        airline: (item as any).airline,
        flightNumber: (item as any).flightNumber,
        origin: (item as any).origin,
        destination: (item as any).destination,
        departureTime: (item as any).departureTime,
        arrivalTime: (item as any).arrivalTime,
        duration: (item as any).duration,
        stops: (item as any).stops,
        price: (item as any).price,
        providerUrl: (item as any).providerUrl || (item as any).url || "https://www.google.com/travel/flights",
        displayName: (item as any).displayName ?? `${(item as any).airline ?? "Flight"} ${(item as any).flightNumber ?? ""}`.trim(),
      });

      return flight.success ? flight.data : null;
    })
    .filter((item): item is FlightResult => item !== null);
}

const FLIGHT_EXTRACT_SCHEMA = {
  type: "object" as const,
  properties: {
    flights: {
      type: "array" as const,
      description: "List of available flights",
      items: {
        type: "object" as const,
        properties: {
          airline: { type: "string" as const, description: "Airline name" },
          flightNumber: { type: "string" as const, description: "Flight number" },
          origin: { type: "string" as const, description: "Departure airport code" },
          destination: { type: "string" as const, description: "Arrival airport code" },
          departureTime: { type: "string" as const, description: "Departure time" },
          arrivalTime: { type: "string" as const, description: "Arrival time" },
          duration: { type: "string" as const, description: "Flight duration" },
          stops: { type: "number" as const, description: "Number of stops, 0 for nonstop" },
          price: { type: "number" as const, description: "Price in USD" },
          providerUrl: { type: "string" as const, description: "Booking URL" },
        },
        required: ["airline", "origin", "destination", "departureTime", "arrivalTime", "duration", "stops", "price"],
      },
    },
  },
  required: ["flights"],
};

export async function searchFlights(params: SearchFlightsInput): Promise<FlightResult[]> {
  const query = `flights from ${params.origin} to ${params.destination} on ${params.departureDate}${params.returnDate ? ` returning ${params.returnDate}` : ""}${params.nonstopOnly ? " nonstop" : ""} price USD`;
  console.log("[firecrawl:flights] Searching:", query);

  try {
    const client = getFirecrawlClient() as any;
    const results = await client.search(query, { limit: 3 });

    console.log("[firecrawl:flights] Search results:", results?.success, "count:", results?.data?.length);

    if (!results?.success || !results?.data?.length) return [];

    // Scrape the first result that has content with extract
    for (const result of results.data) {
      if (!result.url) continue;

      console.log("[firecrawl:flights] Scraping result:", result.url);

      try {
        const scraped = await client.scrapeUrl(result.url, {
          formats: ["extract"],
          extract: {
            schema: FLIGHT_EXTRACT_SCHEMA,
            prompt: `Extract all flight options from this page. For each flight include airline name, flight number, departure/arrival times, duration, stops (0 for nonstop), and price in USD. Origin: ${params.origin}, Destination: ${params.destination}.`,
          },
        });

        if (scraped?.success && scraped?.extract) {
          console.log("[firecrawl:flights] Extracted:", JSON.stringify(scraped.extract).slice(0, 500));
          const flights = normalizeFlightResults(scraped.extract);
          if (flights.length > 0) return flights.slice(0, 5);
        }
      } catch (e) {
        console.log("[firecrawl:flights] Scrape failed for", result.url, e);
      }
    }

    return [];
  } catch (err) {
    console.error("[firecrawl:flights] Error:", err);
    return [];
  }
}
