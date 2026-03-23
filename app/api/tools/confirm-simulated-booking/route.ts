import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { confirmSimulatedBooking, getTripState } from "@/lib/trip-state";

const ConfirmSimulatedBookingSchema = z.object({
  tripId: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.log("[confirm-booking] Received body:", JSON.stringify(body));
    const parsed = ConfirmSimulatedBookingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "tripId is required.",
          issues: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const booking = await confirmSimulatedBooking(parsed.data.tripId);
    const trip = await getTripState(parsed.data.tripId);

    return NextResponse.json({
      success: true,
      message: "Trip confirmed in demo mode. No real payment or supplier reservation was created.",
      booking: {
        id: booking.id,
        isSimulated: booking.isSimulated,
        confirmedAt: booking.confirmedAt,
        summary: booking.summary,
      },
      summary: trip
        ? {
            tripId: trip.id,
            status: trip.status,
            flights: trip.flights.length,
            hotels: trip.hotels.length,
            activities: trip.activities.length,
            notes: trip.notes.length,
          }
        : null,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to confirm trip in demo mode.";

    return NextResponse.json(
      {
        success: false,
        message,
      },
      { status: 400 }
    );
  }
}
