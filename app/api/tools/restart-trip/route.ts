import { NextResponse } from "next/server";

import { getTripState, restartTrip } from "@/lib/trip-state";

export async function POST() {
  try {
    const trip = await restartTrip();
    const fullTrip = await getTripState(trip.id);

    return NextResponse.json({
      message: "Started a fresh planning trip.",
      trip: fullTrip,
    });
  } catch (error) {
    console.error("restart-trip route error", error);
    return NextResponse.json(
      {
        message: "Unable to restart the trip.",
      },
      { status: 500 }
    );
  }
}
