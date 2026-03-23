"use client";

import { useCallback, useEffect, useState } from "react";

export type TripState = {
  id: string;
  status: "PLANNING" | "CONFIRMED";
  isActive: boolean;
  flights: Array<{
    id: string;
    airline: string;
    origin: string;
    destination: string;
    departureTime: string;
    arrivalTime: string;
    price: number | null;
    providerUrl: string;
    status: "SELECTED" | "CONFIRMED";
  }>;
  hotels: Array<{
    id: string;
    name: string;
    location: string;
    checkIn: string;
    checkOut: string;
    price: number | null;
    providerUrl: string;
    status: "SELECTED" | "CONFIRMED";
  }>;
  activities: Array<{
    id: string;
    name: string;
    dayNumber: number;
    timeSlot: "MORNING" | "AFTERNOON" | "EVENING";
    price: number | null;
    providerUrl: string;
    status: "SELECTED" | "CONFIRMED";
  }>;
  notes: Array<{
    id: string;
    content: string;
    updatedAt: string;
  }>;
  simulatedBookings: Array<{
    id: string;
    isSimulated: boolean;
    confirmedAt: string;
    summary: string | null;
  }>;
};

export function useTripState() {
  const [trip, setTrip] = useState<TripState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    try {
      const response = await fetch("/api/trip-state", { cache: "no-store" });
      const data = (await response.json()) as { trip?: TripState; message?: string };

      if (!response.ok) {
        throw new Error(data.message ?? "Unable to load trip state.");
      }

      setTrip(data.trip ?? null);
      setError(null);
    } catch (fetchError) {
      setError(
        fetchError instanceof Error ? fetchError.message : "Unable to load trip state."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refetch();
    const interval = window.setInterval(() => {
      void refetch();
    }, 2000);

    return () => window.clearInterval(interval);
  }, [refetch]);

  return { trip, loading, error, refetch };
}
