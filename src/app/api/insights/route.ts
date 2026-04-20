import { NextRequest, NextResponse } from "next/server";
import { getProcessInsights } from "@/lib/claude";
import { ProcessAnalysis, InsightsResponse } from "@/types";

export async function POST(request: NextRequest): Promise<NextResponse<InsightsResponse>> {
  try {
    const body = await request.json();
    const analysis: ProcessAnalysis = body.analysis;

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        {
          success: false,
          error: "AI Insights are available in the premium version of ProcessLens. This live demo runs without a configured AI backend.",
        },
        { status: 200 }
      );
    }

    if (!analysis || !analysis.nodes || !analysis.edges) {
      return NextResponse.json(
        { success: false, error: "No process analysis data provided" },
        { status: 400 }
      );
    }

    const insights = await getProcessInsights(analysis);

    return NextResponse.json({ success: true, data: insights });
  } catch (error) {
    console.error("Insights error:", error);

    const message =
      error instanceof Error ? error.message : "Failed to generate insights";

    // Distinguish API key issues
    if (message.includes("ANTHROPIC_API_KEY")) {
      return NextResponse.json(
        {
          success: false,
          error:
            "AI insights are unavailable — API key not configured. Set ANTHROPIC_API_KEY in your .env.local file.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
