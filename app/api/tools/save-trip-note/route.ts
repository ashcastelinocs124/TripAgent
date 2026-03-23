import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { saveTripNote } from "@/lib/trip-state";

const SaveTripNoteSchema = z.object({
  tripId: z.string().min(1),
  content: z.string().trim().min(1).max(1000),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.log("[save-trip-note] Received body:", JSON.stringify(body));
    const parsed = SaveTripNoteSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Invalid trip note input.",
          issues: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const note = await saveTripNote(parsed.data.tripId, parsed.data.content);

    return NextResponse.json({
      message: "Trip note saved.",
      note,
    });
  } catch (error) {
    console.error("save-trip-note route error", error);
    return NextResponse.json(
      {
        message: "Unable to save the trip note.",
      },
      { status: 500 }
    );
  }
}
