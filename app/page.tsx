import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6">
      <div className="w-full max-w-5xl rounded-[2.5rem] border border-white/10 bg-slate-950/80 p-8 shadow-2xl shadow-cyan-950/30 backdrop-blur sm:p-12">
        <p className="text-sm uppercase tracking-[0.35em] text-cyan-200">
          TripAgent Hackathon V1
        </p>
        <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <h1 className="max-w-3xl text-4xl font-semibold leading-tight text-white sm:text-6xl">
              Real travel research with a demo-only confirmation flow.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
              TripAgent combines real search hooks, local itinerary persistence, and
              ElevenLabs voice sessions for a fast hackathon demo. The app can mark
              a trip as confirmed, but the confirmation is simulated and never
              charges money or books with a provider.
            </p>
          </div>
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6">
            <p className="text-sm uppercase tracking-[0.24em] text-amber-200">
              Demo guarantees
            </p>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li>Real search integrations and provider links</li>
              <li>Single-user local persistence with SQLite</li>
              <li>Voice-ready UI built around ElevenLabs</li>
              <li>Simulated confirmation with explicit demo labeling</li>
            </ul>
            <Link
              className="mt-8 inline-flex rounded-full bg-cyan-300 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200"
              href="/chat"
            >
              Launch the demo
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
