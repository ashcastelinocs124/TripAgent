import { NextResponse } from "next/server";

import { getOrCreateActiveTrip, getTripState } from "@/lib/trip-state";

export async function GET() {
  try {
    const activeTrip = await getOrCreateActiveTrip();
    const trip = await getTripState(activeTrip.id);

    return NextResponse.json({ trip });
  } catch (error) {
    console.error("trip-state route error", error);
    return NextResponse.json(
      {
        message: "Unable to load the active trip.",
        trip: null,
      },
      { status: 500 }
    );
  }
}
