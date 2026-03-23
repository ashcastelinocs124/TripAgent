"use client";

import { useMemo, useState } from "react";

import type { TripState } from "@/hooks/useTripState";
import { ActivityCard } from "./ActivityCard";
import { BookingSummary } from "./BookingSummary";
import { FlightCard } from "./FlightCard";
import { HotelCard } from "./HotelCard";

type ItineraryPanelProps = {
  trip: TripState | null;
  loading: boolean;
  onRefresh: () => Promise<void>;
};

export function ItineraryPanel({
  trip,
  loading,
  onRefresh,
}: ItineraryPanelProps) {
  const [noteDraft, setNoteDraft] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const total = useMemo(() => {
    if (!trip) return 0;

    const flights = trip.flights.reduce((sum, item) => sum + (item.price ?? 0), 0);
    const hotels = trip.hotels.reduce((sum, item) => sum + (item.price ?? 0), 0);
    const activities = trip.activities.reduce((sum, item) => sum + (item.price ?? 0), 0);

    return flights + hotels + activities;
  }, [trip]);

  async function saveNote() {
    if (!trip || !noteDraft.trim()) return;

    setPending("note");
    setMessage(null);

    try {
      const response = await fetch("/api/tools/save-trip-note", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripId: trip.id, content: noteDraft.trim() }),
      });
      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(data.message ?? "Unable to save note.");
      }

      setNoteDraft("");
      setMessage(data.message ?? "Note saved.");
      await onRefresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to save note.");
    } finally {
      setPending(null);
    }
  }

  async function restartTrip() {
    setPending("restart");
    setMessage(null);

    try {
      const response = await fetch("/api/tools/restart-trip", { method: "POST" });
      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(data.message ?? "Unable to restart trip.");
      }

      setMessage(data.message ?? "Trip restarted.");
      await onRefresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to restart trip.");
    } finally {
      setPending(null);
    }
  }

  async function confirmTrip() {
    if (!trip) return;

    setPending("confirm");
    setMessage(null);

    try {
      const response = await fetch("/api/tools/confirm-simulated-booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripId: trip.id }),
      });
      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(data.message ?? "Unable to confirm trip.");
      }

      setMessage(data.message ?? "Trip confirmed in demo mode.");
      await onRefresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to confirm trip.");
    } finally {
      setPending(null);
    }
  }

  return (
    <section className="flex h-full min-h-[24rem] flex-col rounded-[2rem] border border-white/10 bg-slate-950/70">
      <div className="border-b border-white/10 px-5 py-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-amber-200">
              Itinerary
            </p>
            <h2 className="text-xl font-semibold text-white">
              {trip ? "Live trip state" : "Waiting for trip"}
            </h2>
          </div>
          <button
            className="rounded-full border border-white/15 px-4 py-2 text-sm text-slate-200 transition hover:border-white/30 hover:bg-white/5"
            onClick={() => {
              void onRefresh();
            }}
            type="button"
          >
            Refresh
          </button>
        </div>
        <p className="mt-2 text-sm text-slate-300">
          Demo mode: simulated confirmations
        </p>
        {message ? <p className="mt-2 text-sm text-cyan-200">{message}</p> : null}
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
        {loading ? (
          <p className="text-sm text-slate-300">Loading trip state…</p>
        ) : null}

        {!loading && !trip ? (
          <p className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-4 text-sm text-slate-300">
            No active trip yet. The app will create one automatically when needed.
          </p>
        ) : null}

        {trip ? (
          <>
            <div className="grid gap-4 xl:grid-cols-2">
              {trip.flights.map((flight) => (
                <FlightCard key={flight.id} flight={flight} />
              ))}
              {trip.hotels.map((hotel) => (
                <HotelCard key={hotel.id} hotel={hotel} />
              ))}
            </div>

            <div className="space-y-4">
              {trip.activities.map((activity) => (
                <ActivityCard key={activity.id} activity={activity} />
              ))}
            </div>

            <BookingSummary
              simulatedBookings={trip.simulatedBookings}
              total={total}
              status={trip.status}
            />

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.2em] text-violet-200">
                    Notes
                  </p>
                  <h3 className="text-lg font-semibold text-white">
                    Trip notes and guidance
                  </h3>
                </div>
                <button
                  className="rounded-full bg-violet-300 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-violet-200 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={pending === "note" || !noteDraft.trim()}
                  onClick={() => {
                    void saveNote();
                  }}
                  type="button"
                >
                  {pending === "note" ? "Saving…" : "Save note"}
                </button>
              </div>
              <textarea
                className="mt-4 min-h-28 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
                onChange={(event) => setNoteDraft(event.target.value)}
                placeholder="Add a planning note, preference, or reminder for the itinerary."
                value={noteDraft}
              />
              <div className="mt-4 space-y-2">
                {trip.notes.length === 0 ? (
                  <p className="text-sm text-slate-400">No saved notes yet.</p>
                ) : (
                  trip.notes.map((note) => (
                    <div
                      key={note.id}
                      className="rounded-2xl border border-white/10 bg-slate-950/70 p-3 text-sm text-slate-200"
                    >
                      <p>{note.content}</p>
                      <p className="mt-2 text-xs text-slate-500">
                        Updated {new Date(note.updatedAt).toLocaleString()}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                className="rounded-full bg-cyan-300 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={pending === "confirm"}
                onClick={() => {
                  void confirmTrip();
                }}
                type="button"
              >
                {pending === "confirm" ? "Confirming…" : "Simulate confirmation"}
              </button>
              <button
                className="rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-white transition hover:border-white/35 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={pending === "restart"}
                onClick={() => {
                  void restartTrip();
                }}
                type="button"
              >
                {pending === "restart" ? "Restarting…" : "Restart trip"}
              </button>
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
