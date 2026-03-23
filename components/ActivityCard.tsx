type ActivityCardProps = {
  activity: {
    name: string;
    dayNumber: number;
    timeSlot: string;
    price: number | null;
    providerUrl: string;
    status: string;
  };
};

export function ActivityCard({ activity }: ActivityCardProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-rose-200">Activity</p>
          <h3 className="text-lg font-semibold text-white">{activity.name}</h3>
          <p className="text-sm text-slate-300">
            Day {activity.dayNumber} · {activity.timeSlot.toLowerCase()}
          </p>
        </div>
        <div className="text-right">
          <p className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-200">
            {activity.status.toLowerCase()}
          </p>
          <p className="mt-2 text-lg font-semibold text-white">
            {activity.price != null ? `$${activity.price.toFixed(0)}` : "TBD"}
          </p>
        </div>
      </div>
      <a
        className="mt-3 inline-flex text-sm text-sky-300 underline underline-offset-4"
        href={activity.providerUrl}
        target="_blank"
        rel="noreferrer"
      >
        View provider page
      </a>
    </div>
  );
}
