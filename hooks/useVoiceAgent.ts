"use client";

import { useConversation } from "@11labs/react";
import { useCallback, useState } from "react";

type TranscriptMessage = {
  id: string;
  role: "user" | "agent";
  content: string;
};

type ElevenLabsMessage = {
  source?: string;
  message?: string;
};

export function useVoiceAgent() {
  const [messages, setMessages] = useState<TranscriptMessage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);

  const conversation = useConversation({
    onConnect: () => setError(null),
    onDisconnect: () => undefined,
    onError: (nextError: string | Error | unknown) => {
      setError(nextError instanceof Error ? nextError.message : "Voice session failed.");
    },
    onMessage: (message: ElevenLabsMessage) => {
      const content = message.message;

      if (!content) return;

      setMessages((previous) => [
        ...previous,
        {
          id: `${Date.now()}-${previous.length}`,
          role: message.source === "user" ? "user" : "agent",
          content,
        },
      ]);
    },
  });

  const startConversation = useCallback(async () => {
    setError(null);

    try {
      const response = await fetch("/api/elevenlabs/signed-url", {
        cache: "no-store",
      });
      const data = (await response.json()) as { signedUrl?: string; error?: string };

      if (!response.ok || !data.signedUrl) {
        throw new Error(data.error ?? "Unable to start ElevenLabs session.");
      }

      const nextConversationId = await conversation.startSession({
        signedUrl: data.signedUrl,
      });

      setConversationId(nextConversationId);
    } catch (startError) {
      setError(
        startError instanceof Error
          ? startError.message
          : "Unable to start ElevenLabs session."
      );
    }
  }, [conversation]);

  const endConversation = useCallback(async () => {
    await conversation.endSession();
  }, [conversation]);

  return {
    conversationId,
    messages,
    status: conversation.status,
    isConnected: conversation.status === "connected",
    isSpeaking: conversation.isSpeaking,
    error,
    startConversation,
    endConversation,
  };
}
