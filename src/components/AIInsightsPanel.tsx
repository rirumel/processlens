"use client";

import { useState } from "react";
import { Sparkles, Loader2, AlertTriangle, Zap, Shield, DollarSign } from "lucide-react";
import { ProcessAnalysis, AIInsight } from "@/types";

interface AIInsightsPanelProps {
  analysis: ProcessAnalysis;
}

const categoryIcons: Record<AIInsight["category"], React.ReactNode> = {
  bottleneck: <AlertTriangle size={16} />,
  automation: <Zap size={16} />,
  compliance: <Shield size={16} />,
  cost: <DollarSign size={16} />,
};

const categoryColors: Record<AIInsight["category"], string> = {
  bottleneck: "var(--pl-bottleneck)",
  automation: "var(--pl-accent)",
  compliance: "var(--pl-variant)",
  cost: "var(--pl-warning)",
};

const impactColors: Record<AIInsight["impact"], string> = {
  high: "var(--pl-bottleneck)",
  medium: "var(--pl-warning)",
  low: "var(--pl-success)",
};

export default function AIInsightsPanel({ analysis }: AIInsightsPanelProps) {
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchInsights = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ analysis }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Failed to generate insights");
      }

      setInsights(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="rounded-xl overflow-hidden animate-fade-in-up"
      style={{
        background: "var(--pl-bg-card)",
        border: "1px solid var(--pl-border)",
      }}
    >
      <div
        className="px-4 py-3 flex items-center justify-between"
        style={{ borderBottom: "1px solid var(--pl-border)" }}
      >
        <div className="flex items-center gap-2">
          <Sparkles size={16} style={{ color: "var(--pl-accent)" }} />
          <h3 className="text-sm font-semibold" style={{ color: "var(--pl-text)" }}>
            AI-Powered Insights
          </h3>
          <span
            className="text-xs px-2 py-0.5 rounded-full"
            style={{
              background: "var(--pl-accent-glow)",
              color: "var(--pl-accent)",
            }}
          >
            Claude
          </span>
        </div>

        <button
          onClick={fetchInsights}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200"
          style={{
            background: isLoading ? "var(--pl-bg-input)" : "var(--pl-accent)",
            color: isLoading ? "var(--pl-text-dim)" : "#ffffff",
            opacity: isLoading ? 0.7 : 1,
          }}
        >
          {isLoading ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              Analyzing…
            </>
          ) : (
            <>
              <Sparkles size={14} />
              {insights.length > 0 ? "Regenerate" : "Generate Insights"}
            </>
          )}
        </button>
      </div>

      <div className="p-4">
        {/* Empty state */}
        {!isLoading && insights.length === 0 && !error && (
          <div className="text-center py-8">
            <Sparkles
              size={32}
              className="mx-auto mb-3"
              style={{ color: "var(--pl-text-dim)" }}
            />
            <p className="text-sm mb-1" style={{ color: "var(--pl-text-muted)" }}>
              Get AI-powered optimization suggestions
            </p>
            <p className="text-xs" style={{ color: "var(--pl-text-dim)" }}>
              Claude will analyze your process data and identify improvement opportunities
            </p>
          </div>
        )}

        {/* Error state */}
        {error && (
          <div
            className="rounded-lg p-4 text-sm"
            style={{
              background: "rgba(239, 68, 68, 0.08)",
              border: "1px solid rgba(239, 68, 68, 0.2)",
              color: "var(--pl-text-muted)",
            }}
          >
            <p className="font-medium mb-1" style={{ color: "var(--pl-text)" }}>
              Premium Feature
            </p>
            {error}
          </div>
        )}

        {/* Loading skeleton */}
        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-lg p-4 animate-pulse"
                style={{ background: "var(--pl-bg-input)" }}
              >
                <div
                  className="h-4 rounded w-1/3 mb-2"
                  style={{ background: "var(--pl-border)" }}
                />
                <div
                  className="h-3 rounded w-full mb-1"
                  style={{ background: "var(--pl-border)" }}
                />
                <div
                  className="h-3 rounded w-2/3"
                  style={{ background: "var(--pl-border)" }}
                />
              </div>
            ))}
          </div>
        )}

        {/* Insight cards */}
        {insights.length > 0 && (
          <div className="space-y-3">
            {insights.map((insight, idx) => (
              <div
                key={idx}
                className="rounded-lg p-4 transition-colors"
                style={{
                  background: "var(--pl-bg-input)",
                  border: "1px solid var(--pl-border)",
                  animationDelay: `${idx * 100}ms`,
                }}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    <span style={{ color: categoryColors[insight.category] }}>
                      {categoryIcons[insight.category]}
                    </span>
                    <h4
                      className="text-sm font-semibold"
                      style={{ color: "var(--pl-text)" }}
                    >
                      {insight.title}
                    </h4>
                  </div>
                  <span
                    className="text-xs px-2 py-0.5 rounded-full font-medium shrink-0"
                    style={{
                      background: `color-mix(in srgb, ${impactColors[insight.impact]} 12%, transparent)`,
                      color: impactColors[insight.impact],
                    }}
                  >
                    {insight.impact} impact
                  </span>
                </div>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "var(--pl-text-muted)" }}
                >
                  {insight.description}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
