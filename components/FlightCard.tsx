type FlightCardProps = {
  flight: {
    airline: string;
    origin: string;
    destination: string;
    departureTime: string;
    arrivalTime: string;
    price: number | null;
    providerUrl: string;
    status: string;
  };
};

export function FlightCard({ flight }: FlightCardProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-sky-200">Flight</p>
          <h3 className="text-lg font-semibold text-white">{flight.airline}</h3>
          <p className="text-sm text-slate-300">
            {flight.origin} to {flight.destination}
          </p>
          <p className="text-xs text-slate-400">
            {new Date(flight.departureTime).toLocaleString()} to{" "}
            {new Date(flight.arrivalTime).toLocaleString()}
          </p>
        </div>
        <div className="text-right">
          <p className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-200">
            {flight.status.toLowerCase()}
          </p>
          <p className="mt-2 text-lg font-semibold text-white">
            {flight.price != null ? `$${flight.price.toFixed(0)}` : "TBD"}
          </p>
        </div>
      </div>
      <a
        className="mt-3 inline-flex text-sm text-sky-300 underline underline-offset-4"
        href={flight.providerUrl}
        target="_blank"
        rel="noreferrer"
      >
        View provider page
      </a>
    </div>
  );
}
