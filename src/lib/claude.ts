import { ProcessAnalysis, AIInsight } from "@/types";

export async function getProcessInsights(
  analysis: ProcessAnalysis,
  language: string = "en"
): Promise<AIInsight[]> {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY is not configured");
  }

  const languageInstruction = language === "de"
  ? "Respond entirely in German. All titles and descriptions must be in German."
  : "Respond entirely in English.";

  const prompt = `${languageInstruction} You are a senior business process optimization consultant specializing in process mining (like SAP Signavio or Celonis).

Analyze this process mining data and provide 4-5 actionable, specific insights:

PROCESS SUMMARY:
- Total cases analyzed: ${analysis.totalCases}
- Average cycle time: ${analysis.avgCycleTime.toFixed(1)} hours
- Median cycle time: ${analysis.medianCycleTime.toFixed(1)} hours
- Number of process variants: ${analysis.variants.length}
- Identified bottleneck activities: ${analysis.bottlenecks.length > 0 ? analysis.bottlenecks.join(", ") : "None detected"}
- Start activities: ${analysis.startActivities.join(", ")}
- End activities: ${analysis.endActivities.join(", ")}

TOP PROCESS VARIANTS:
${analysis.variants
  .slice(0, 8)
  .map(
    (v, i) =>
      `${i + 1}. ${v.activities.join(" → ")}
   Frequency: ${v.frequency} cases (${v.percentage.toFixed(1)}%)
   Avg cycle time: ${v.avgCycleTime.toFixed(1)} hours
   ${v.isHappyPath ? "⭐ HAPPY PATH (most common)" : ""}`
  )
  .join("\n\n")}

ACTIVITY STATISTICS:
${analysis.nodes
  .map(
    (n) =>
      `- ${n.activity}: ${n.frequency} occurrences, avg ${n.avgDuration.toFixed(0)} min before next step${n.isBottleneck ? " ⚠️ BOTTLENECK" : ""}`
  )
  .join("\n")}

TRANSITION STATISTICS (top 10):
${analysis.edges
  .slice(0, 10)
  .map(
    (e) =>
      `- ${e.source} → ${e.target}: ${e.frequency} times, avg ${e.avgDuration.toFixed(0)} min`
  )
  .join("\n")}

Provide exactly 4-5 insights. Each insight must be specific to THIS data (reference actual activity names, numbers, and percentages).

Respond ONLY with a valid JSON array (no markdown, no backticks):
[
  {
    "title": "Short actionable title (max 8 words)",
    "description": "2-3 sentences with specific data references and a concrete recommendation.",
    "impact": "high" | "medium" | "low",
    "category": "bottleneck" | "automation" | "compliance" | "cost"
  }
]`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1500,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Anthropic API error: ${response.status} - ${errorBody}`);
  }

  const data = await response.json();

  const text =
    data.content?.[0]?.type === "text" ? data.content[0].text : null;

  if (!text) {
    throw new Error("No text response from Claude");
  }

  // Parse JSON (strip any accidental markdown fences)
  const cleaned = text.replace(/```json\s*|```\s*/g, "").trim();
  const insights: AIInsight[] = JSON.parse(cleaned);

  // Validate structure
  return insights.map((insight) => ({
    title: insight.title || "Insight",
    description: insight.description || "",
    impact: (["high", "medium", "low"].includes(insight.impact)
      ? insight.impact
      : "medium") as AIInsight["impact"],
    category: (["bottleneck", "automation", "compliance", "cost"].includes(
      insight.category
    )
      ? insight.category
      : "bottleneck") as AIInsight["category"],
  }));
}
