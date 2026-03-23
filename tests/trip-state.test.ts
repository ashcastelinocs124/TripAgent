import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { db } from "../lib/db";
import {
  addActivity,
  confirmSimulatedBooking,
  getOrCreateActiveTrip,
  getTripState,
  replaceSelectedFlight,
  restartTrip,
  saveTripNote,
} from "../lib/trip-state";

async function resetDatabase() {
  await db.simulatedBooking.deleteMany();
  await db.tripNote.deleteMany();
  await db.activityOption.deleteMany();
  await db.hotelOption.deleteMany();
  await db.flightOption.deleteMany();
  await db.trip.deleteMany();
}

describe("trip-state", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  afterEach(async () => {
    await resetDatabase();
  });

  it("creates one active trip and reuses it on subsequent reads", async () => {
    const firstTrip = await getOrCreateActiveTrip();
    const secondTrip = await getOrCreateActiveTrip();

    expect(secondTrip.id).toBe(firstTrip.id);

    const tripCount = await db.trip.count();
    expect(tripCount).toBe(1);
    expect(firstTrip.status).toBe("PLANNING");
    expect(firstTrip.isActive).toBe(true);
  });

  it("persists trip notes and can restart into a new active trip", async () => {
    const trip = await getOrCreateActiveTrip();

    await saveTripNote(trip.id, "Prefer boutique hotels near the city center.");
    const withNote = await getTripState(trip.id);

    expect(withNote?.notes).toHaveLength(1);
    expect(withNote?.notes[0]?.content).toBe(
      "Prefer boutique hotels near the city center."
    );

    const restartedTrip = await restartTrip();
    const oldTrip = await db.trip.findUnique({ where: { id: trip.id } });

    expect(restartedTrip.id).not.toBe(trip.id);
    expect(restartedTrip.isActive).toBe(true);
    expect(oldTrip?.isActive).toBe(false);
  });

  it("rejects simulated confirmation for an empty itinerary", async () => {
    const trip = await getOrCreateActiveTrip();

    await expect(confirmSimulatedBooking(trip.id)).rejects.toThrow(
      /cannot confirm an empty itinerary/i
    );
  });

  it("creates a simulated booking and marks selected items confirmed", async () => {
    const trip = await getOrCreateActiveTrip();

    await replaceSelectedFlight(trip.id, {
      airline: "United",
      origin: "ORD",
      destination: "SFO",
      departureTime: "2026-04-10T09:00:00.000Z",
      arrivalTime: "2026-04-10T11:45:00.000Z",
      price: 320,
      providerUrl: "https://example.com/flights/ua-1",
    });

    await addActivity(trip.id, {
      name: "Golden Gate walk",
      dayNumber: 1,
      timeSlot: "morning",
      providerUrl: "https://example.com/activities/goldengate",
    });

    const booking = await confirmSimulatedBooking(trip.id);
    const refreshedTrip = await getTripState(trip.id);

    expect(booking.isSimulated).toBe(true);
    expect(booking.tripId).toBe(trip.id);
    expect(refreshedTrip?.status).toBe("CONFIRMED");
    expect(refreshedTrip?.flights[0]?.status).toBe("CONFIRMED");
    expect(refreshedTrip?.activities[0]?.status).toBe("CONFIRMED");
    expect(refreshedTrip?.simulatedBookings).toHaveLength(1);
  });
});
