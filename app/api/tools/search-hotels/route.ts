import { NextRequest, NextResponse } from "next/server";

import { searchHotels } from "@/lib/firecrawl/hotels";
import { SearchHotelsInputSchema } from "@/lib/schemas";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.log("[search-hotels] Received body:", JSON.stringify(body));
    const parsed = SearchHotelsInputSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Invalid hotel search input.",
          issues: parsed.error.flatten(),
          hotels: [],
        },
        { status: 400 }
      );
    }

    const hotels = await searchHotels(parsed.data);

    return NextResponse.json({
      message:
        hotels.length > 0
          ? `Found ${hotels.length} hotel option${hotels.length === 1 ? "" : "s"} in ${parsed.data.location}.`
          : "I couldn't find hotel options for those constraints yet.",
      hotels,
    });
  } catch (error) {
    console.error("search-hotels route error", error);
    return NextResponse.json(
      {
        message: "Hotel search failed.",
        hotels: [],
      },
      { status: 500 }
    );
  }
}
