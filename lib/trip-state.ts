import { ItemStatus, TimeSlot, TripStatus } from "@prisma/client";
import { db } from "./db";

type FlightSelection = {
  airline: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  price?: number;
  providerUrl: string;
};

type HotelSelection = {
  name: string;
  location: string;
  checkIn?: string;
  checkOut?: string;
  price?: number;
  pricePerNight?: number;
  totalPrice?: number;
  providerUrl: string;
};

type ActivitySelection = {
  name: string;
  dayNumber: number;
  timeSlot: "morning" | "afternoon" | "evening";
  price?: number;
  providerUrl: string;
};

export async function getOrCreateActiveTrip() {
  const existing = await db.trip.findFirst({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
  });

  if (existing) {
    return existing;
  }

  return db.trip.create({
    data: {},
  });
}

export async function getTripState(tripId: string) {
  return db.trip.findUnique({
    where: { id: tripId },
    include: {
      flights: { orderBy: { createdAt: "asc" } },
      hotels: { orderBy: { createdAt: "asc" } },
      activities: { orderBy: [{ dayNumber: "asc" }, { createdAt: "asc" }] },
      notes: { orderBy: { updatedAt: "desc" } },
      simulatedBookings: { orderBy: { createdAt: "desc" } },
    },
  });
}

export async function replaceSelectedFlight(tripId: string, flight: FlightSelection) {
  await db.flightOption.deleteMany({
    where: { tripId, status: ItemStatus.SELECTED },
  });

  return db.flightOption.create({
    data: {
      tripId,
      airline: flight.airline,
      origin: flight.origin,
      destination: flight.destination,
      departureTime: new Date(flight.departureTime),
      arrivalTime: new Date(flight.arrivalTime),
      price: flight.price,
      providerUrl: flight.providerUrl,
      status: ItemStatus.SELECTED,
    },
  });
}

export async function replaceSelectedHotel(tripId: string, hotel: HotelSelection) {
  await db.hotelOption.deleteMany({
    where: { tripId, status: ItemStatus.SELECTED },
  });

  return db.hotelOption.create({
    data: {
      tripId,
      name: hotel.name,
      location: hotel.location,
      checkIn: hotel.checkIn ? new Date(hotel.checkIn) : new Date(),
      checkOut: hotel.checkOut ? new Date(hotel.checkOut) : new Date(),
      price: hotel.price ?? hotel.pricePerNight,
      providerUrl: hotel.providerUrl,
      status: ItemStatus.SELECTED,
    },
  });
}

export async function addActivity(tripId: string, activity: ActivitySelection) {
  return db.activityOption.create({
    data: {
      tripId,
      name: activity.name,
      dayNumber: activity.dayNumber,
      timeSlot:
        activity.timeSlot === "morning"
          ? TimeSlot.MORNING
          : activity.timeSlot === "afternoon"
            ? TimeSlot.AFTERNOON
            : TimeSlot.EVENING,
      price: activity.price,
      providerUrl: activity.providerUrl,
      status: ItemStatus.SELECTED,
    },
  });
}

export async function saveTripNote(tripId: string, content: string) {
  return db.tripNote.create({
    data: { tripId, content },
  });
}

export async function restartTrip() {
  await db.trip.updateMany({
    where: { isActive: true },
    data: { isActive: false },
  });

  return db.trip.create({
    data: {},
  });
}

export async function confirmSimulatedBooking(tripId: string) {
  const trip = await getTripState(tripId);

  if (!trip) {
    throw new Error("Trip not found");
  }

  const hasSelections =
    trip.flights.length > 0 || trip.hotels.length > 0 || trip.activities.length > 0;

  if (!hasSelections) {
    throw new Error("Cannot confirm an empty itinerary");
  }

  await db.flightOption.updateMany({
    where: { tripId, status: ItemStatus.SELECTED },
    data: { status: ItemStatus.CONFIRMED },
  });

  await db.hotelOption.updateMany({
    where: { tripId, status: ItemStatus.SELECTED },
    data: { status: ItemStatus.CONFIRMED },
  });

  await db.activityOption.updateMany({
    where: { tripId, status: ItemStatus.SELECTED },
    data: { status: ItemStatus.CONFIRMED },
  });

  await db.trip.update({
    where: { id: tripId },
    data: { status: TripStatus.CONFIRMED },
  });

  return db.simulatedBooking.create({
    data: {
      tripId,
      isSimulated: true,
      summary: "Demo confirmation",
    },
  });
}
