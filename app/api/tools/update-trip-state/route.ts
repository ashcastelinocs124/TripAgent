import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import {
  addActivity,
  getTripState,
  replaceSelectedFlight,
  replaceSelectedHotel,
} from "@/lib/trip-state";

const FlightSelectionSchema = z.object({
  airline: z.string().min(1),
  origin: z.string().default(""),
  destination: z.string().default(""),
  departureTime: z.string().default(""),
  arrivalTime: z.string().default(""),
  price: z.coerce.number().nonnegative().optional(),
  providerUrl: z.string().default("https://google.com/travel/flights"),
}).passthrough();

const HotelSelectionSchema = z.object({
  name: z.string().min(1),
  location: z.string().default(""),
  checkIn: z.string().optional(),
  checkOut: z.string().optional(),
  price: z.coerce.number().nonnegative().optional(),
  pricePerNight: z.coerce.number().nonnegative().optional(),
  totalPrice: z.coerce.number().nonnegative().optional(),
  providerUrl: z.string().default("https://booking.com"),
}).passthrough();

const ActivitySelectionSchema = z.object({
  name: z.string().min(1),
  dayNumber: z.coerce.number().int().positive().optional(),
  timeSlot: z.string().optional(),
  price: z.coerce.number().nonnegative().optional(),
  providerUrl: z.string().default("https://tripadvisor.com"),
}).passthrough();

const UpdateTripStateSchema = z.object({
  action: z.enum(["select_flight", "select_hotel", "add_activity"]),
  tripId: z.string().min(1),
  data: z.any(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.log("[update-trip-state] Received body:", JSON.stringify(body));
    const parsed = UpdateTripStateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Invalid trip update input.",
          issues: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { action, tripId, data } = parsed.data;

    switch (action) {
      case "select_flight": {
        const flight = FlightSelectionSchema.parse(data);
        await replaceSelectedFlight(tripId, flight);
        break;
      }
      case "select_hotel": {
        const hotel = HotelSelectionSchema.parse(data);
        await replaceSelectedHotel(tripId, { ...hotel, price: hotel.price ?? hotel.pricePerNight });
        break;
      }
      case "add_activity": {
        const activity = ActivitySelectionSchema.parse(data);
        await addActivity(tripId, { ...activity, dayNumber: activity.dayNumber ?? 1, timeSlot: activity.timeSlot ?? "morning" });
        break;
      }
    }

    const trip = await getTripState(parsed.data.tripId);

    return NextResponse.json({
      message: "Trip updated.",
      trip,
    });
  } catch (error) {
    console.error("update-trip-state route error", error);
    return NextResponse.json(
      {
        message: "Unable to update trip state.",
      },
      { status: 500 }
    );
  }
}
