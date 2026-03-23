export const ELEVENLABS_TOOL_NAMES = [
  "search_flights",
  "search_hotels",
  "search_activities",
  "get_trip_state",
  "update_trip_state",
  "save_trip_note",
  "restart_trip",
  "confirm_simulated_booking",
] as const;

export async function getSignedUrl() {
  const agentId = process.env.ELEVENLABS_AGENT_ID;
  const apiKey = process.env.ELEVENLABS_API_KEY;

  if (!agentId || !apiKey) {
    throw new Error(
      "Missing ElevenLabs configuration. Set ELEVENLABS_AGENT_ID and ELEVENLABS_API_KEY."
    );
  }

  const response = await fetch(
    `https://api.elevenlabs.io/v1/convai/conversation/get_signed_url?agent_id=${agentId}`,
    {
      method: "GET",
      headers: {
        "xi-api-key": apiKey,
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch ElevenLabs signed URL: ${response.status}`);
  }

  const data = (await response.json()) as { signed_url?: string };

  if (!data.signed_url) {
    throw new Error("ElevenLabs response did not include a signed URL.");
  }

  return data.signed_url;
}
