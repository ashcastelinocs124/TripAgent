"use client";

import { ConversationPanel } from "@/components/ConversationPanel";
import { ItineraryPanel } from "@/components/ItineraryPanel";
import { VoiceBar } from "@/components/VoiceBar";
import { useTripState } from "@/hooks/useTripState";
import { useVoiceAgent } from "@/hooks/useVoiceAgent";

export default function ChatPage() {
  const { conversationId, messages, status, isConnected, isSpeaking, error, startConversation, endConversation } =
    useVoiceAgent();
  const { trip, loading, refetch } = useTripState();

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1440px] flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="rounded-[2rem] border border-white/10 bg-white/5 px-6 py-5 backdrop-blur">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-200">
              TripAgent
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-white sm:text-4xl">
              Voice travel planning copilot
            </h1>
            <p className="mt-3 max-w-3xl text-sm text-slate-300 sm:text-base">
              Real travel research through Firecrawl, live itinerary persistence in
              SQLite, and demo-only simulated confirmation for the hackathon flow.
            </p>
          </div>
        </div>
      </header>

      <VoiceBar
        isConnected={isConnected}
        isSpeaking={isSpeaking}
        onEnd={endConversation}
        onStart={startConversation}
        status={status}
      />

      <div className="grid flex-1 gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <ConversationPanel
          conversationId={conversationId}
          error={error}
          isSpeaking={isSpeaking}
          messages={messages}
          status={status}
        />
        <ItineraryPanel loading={loading} onRefresh={refetch} trip={trip} />
      </div>
    </main>
  );
}
