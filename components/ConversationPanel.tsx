type ConversationPanelProps = {
  conversationId: string | null;
  isSpeaking: boolean;
  messages: Array<{
    id: string;
    role: "user" | "agent";
    content: string;
  }>;
  status: string;
  error: string | null;
};

export function ConversationPanel({
  conversationId,
  isSpeaking,
  messages,
  status,
  error,
}: ConversationPanelProps) {
  return (
    <section className="flex h-full min-h-[24rem] flex-col rounded-[2rem] border border-white/10 bg-slate-950/70">
      <div className="border-b border-white/10 px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-sky-200">
              Conversation
            </p>
            <h2 className="text-xl font-semibold text-white">Voice transcript</h2>
          </div>
          <div className="text-right text-xs text-slate-300">
            <p>Status: {status}</p>
            <p>{isSpeaking ? "Agent is speaking" : "Waiting for voice input"}</p>
          </div>
        </div>
        {conversationId ? (
          <p className="mt-2 text-xs text-slate-400">Session: {conversationId}</p>
        ) : null}
        {error ? <p className="mt-2 text-sm text-rose-300">{error}</p> : null}
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
        {messages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-4 text-sm text-slate-300">
            Start the voice session to begin the travel planning demo.
          </div>
        ) : null}
        {messages.map((message) => (
          <div
            key={message.id}
            className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
              message.role === "user"
                ? "ml-auto bg-sky-400/15 text-sky-50"
                : "bg-white/8 text-slate-100"
            }`}
          >
            <p className="mb-1 text-[11px] uppercase tracking-[0.18em] text-slate-400">
              {message.role}
            </p>
            <p>{message.content}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
