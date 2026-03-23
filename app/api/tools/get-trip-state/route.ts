import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { getTripState } from "@/lib/trip-state";

const GetTripStateSchema = z.object({
  tripId: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.log("[get-trip-state] Received body:", JSON.stringify(body));
    const parsed = GetTripStateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "tripId is required.",
          trip: null,
          issues: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const trip = await getTripState(parsed.data.tripId);

    if (!trip) {
      return NextResponse.json(
        {
          message: "Trip not found.",
          trip: null,
        },
        { status: 404 }
      );
    }

    return NextResponse.json({ trip });
  } catch (error) {
    console.error("get-trip-state route error", error);
    return NextResponse.json(
      {
        message: "Unable to load trip state.",
        trip: null,
      },
      { status: 500 }
    );
  }
}
