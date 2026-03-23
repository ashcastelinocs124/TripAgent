type VoiceBarProps = {
  isConnected: boolean;
  isSpeaking: boolean;
  status: string;
  onStart: () => Promise<void>;
  onEnd: () => Promise<void>;
};

export function VoiceBar({
  isConnected,
  isSpeaking,
  status,
  onStart,
  onEnd,
}: VoiceBarProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-[1.5rem] border border-white/10 bg-white/5 px-5 py-4">
      <div>
        <p className="text-sm uppercase tracking-[0.2em] text-cyan-200">Voice</p>
        <p className="text-sm text-slate-300">
          {isConnected ? "Live session connected" : "Session offline"} · {status}
          {isSpeaking ? " · speaking" : ""}
        </p>
      </div>
      <button
        className={`rounded-full px-5 py-3 text-sm font-semibold transition ${
          isConnected
            ? "bg-rose-400 text-slate-950 hover:bg-rose-300"
            : "bg-cyan-300 text-slate-950 hover:bg-cyan-200"
        }`}
        onClick={() => {
          void (isConnected ? onEnd() : onStart());
        }}
        type="button"
      >
        {isConnected ? "End voice session" : "Start voice session"}
      </button>
    </div>
  );
}
