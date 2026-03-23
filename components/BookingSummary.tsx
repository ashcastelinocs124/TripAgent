type BookingSummaryProps = {
  simulatedBookings: Array<{
    id: string;
    confirmedAt: string;
    summary: string | null;
  }>;
  total: number;
  status: string;
};

export function BookingSummary({
  simulatedBookings,
  total,
  status,
}: BookingSummaryProps) {
  const latestBooking = simulatedBookings[0];

  return (
    <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-emerald-200">Demo confirmation</p>
          <h3 className="text-lg font-semibold text-white">
            {status === "CONFIRMED" ? "Confirmed" : "Planning"}
          </h3>
        </div>
        <p className="text-2xl font-semibold text-white">${total.toFixed(0)}</p>
      </div>
      {latestBooking ? (
        <p className="mt-2 text-sm text-emerald-100">
          {latestBooking.summary ?? "Simulated itinerary confirmation"} ·{" "}
          {new Date(latestBooking.confirmedAt).toLocaleString()}
        </p>
      ) : (
        <p className="mt-2 text-sm text-emerald-100">
          No simulated confirmation yet.
        </p>
      )}
      <p className="mt-3 text-xs text-emerald-50/80">
        Demo mode: simulated confirmations. No real payment or supplier booking is
        created.
      </p>
    </div>
  );
}
