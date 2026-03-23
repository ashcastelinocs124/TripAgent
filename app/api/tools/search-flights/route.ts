import { NextRequest, NextResponse } from "next/server";

import { searchFlights } from "@/lib/firecrawl/flights";
import { SearchFlightsInputSchema } from "@/lib/schemas";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.log("[search-flights] Received body:", JSON.stringify(body));
    const parsed = SearchFlightsInputSchema.safeParse(body);

    if (!parsed.success) {
      console.log("[search-flights] Validation errors:", JSON.stringify(parsed.error.flatten()));
      return NextResponse.json(
        {
          message: "Invalid flight search input.",
          issues: parsed.error.flatten(),
          flights: [],
        },
        { status: 400 }
      );
    }

    const flights = await searchFlights(parsed.data);

    return NextResponse.json({
      message:
        flights.length > 0
          ? `Found ${flights.length} flight option${flights.length === 1 ? "" : "s"} for ${parsed.data.origin} to ${parsed.data.destination}.`
          : "I couldn't find any flight options for those constraints yet.",
      flights,
    });
  } catch (error) {
    console.error("search-flights route error", error);
    return NextResponse.json(
      {
        message: "Flight search failed.",
        flights: [],
      },
      { status: 500 }
    );
  }
}
