import { NextRequest, NextResponse } from "next/server";

import { searchActivities } from "@/lib/firecrawl/activities";
import { SearchActivitiesInputSchema } from "@/lib/schemas";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.log("[search-activities] Received body:", JSON.stringify(body));
    const parsed = SearchActivitiesInputSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Invalid activity search input.",
          issues: parsed.error.flatten(),
          activities: [],
        },
        { status: 400 }
      );
    }

    const activities = await searchActivities(parsed.data);

    return NextResponse.json({
      message:
        activities.length > 0
          ? `Found ${activities.length} activity option${activities.length === 1 ? "" : "s"} in ${parsed.data.destination}.`
          : "I couldn't find activity ideas for those constraints yet.",
      activities,
    });
  } catch (error) {
    console.error("search-activities route error", error);
    return NextResponse.json(
      {
        message: "Activity search failed.",
        activities: [],
      },
      { status: 500 }
    );
  }
}
