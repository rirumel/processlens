import { NextRequest, NextResponse } from "next/server";
import { discoverProcess } from "@/lib/processmining";
import { EventLog, AnalyzeResponse } from "@/types";

export async function POST(request: NextRequest): Promise<NextResponse<AnalyzeResponse>> {
  try {
    const body = await request.json();
    const events: EventLog[] = body.events;

    if (!events || !Array.isArray(events) || events.length === 0) {
      return NextResponse.json(
        { success: false, error: "No event data provided" },
        { status: 400 }
      );
    }

    // Validate minimum data
    const uniqueCases = new Set(events.map((e) => e.case_id));
    if (uniqueCases.size < 2) {
      return NextResponse.json(
        {
          success: false,
          error: "At least 2 cases are required for meaningful analysis",
        },
        { status: 400 }
      );
    }

    const analysis = discoverProcess(events);

    return NextResponse.json({ success: true, data: analysis });
  } catch (error) {
    console.error("Analysis error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to analyze process data" },
      { status: 500 }
    );
  }
}
