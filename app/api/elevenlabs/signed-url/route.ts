import { NextResponse } from "next/server";

import { getSignedUrl } from "@/lib/elevenlabs";

export async function GET() {
  try {
    const signedUrl = await getSignedUrl();
    return NextResponse.json({ signedUrl });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to create ElevenLabs session.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
