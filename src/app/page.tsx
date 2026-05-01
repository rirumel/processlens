"use client";

import { useState, useCallback } from "react";
import Header from "@/components/Header";
import FileUpload from "@/components/FileUpload";
import KPIDashboard from "@/components/KPIDashboard";
import ProcessFlowGraph from "@/components/ProcessFlowGraph";
import VariantsTable from "@/components/VariantsTable";
import AIInsightsPanel from "@/components/AIInsightsPanel";
import { EventLog, ProcessAnalysis } from "@/types";
import { RotateCcw } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function Home() {
  const [analysis, setAnalysis] = useState<ProcessAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { t } = useLanguage();

  const analyzeEvents = useCallback(async (events: EventLog[]) => {
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ events }),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error);
    return data.data as ProcessAnalysis;
  }, []);

  const handleUpload = useCallback(
    async (file: File) => {
      setIsLoading(true);
      setError(null);

      try {
        const formData = new FormData();
        formData.append("file", file);

        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const uploadData = await uploadRes.json();

        if (!uploadData.success) {
          throw new Error(uploadData.error);
        }

        const result = await analyzeEvents(uploadData.data);
        setAnalysis(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Upload failed");
      } finally {
        setIsLoading(false);
      }
    },
    [analyzeEvents]
  );

  const handleLoadSample = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/sample-event-log.csv");
      const csvText = await res.text();

      // Create a File from the text
      const file = new File([csvText], "sample-event-log.csv", {
        type: "text/csv",
      });

      await handleUpload(file);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load sample");
      setIsLoading(false);
    }
  }, [handleUpload]);

  const handleReset = useCallback(() => {
    setAnalysis(null);
    setError(null);
  }, []);

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "var(--pl-bg)" }}>
      <Header />

      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto w-full">
        {/* Error banner */}
        {error && (
          <div
            className="rounded-lg p-4 mb-6 text-sm"
            style={{
              background: "rgba(239, 68, 68, 0.08)",
              border: "1px solid rgba(239, 68, 68, 0.2)",
              color: "var(--pl-bottleneck)",
            }}
          >
            {error}
          </div>
        )}

        {/* Upload view */}
        {!analysis && (
          <FileUpload
            onUpload={handleUpload}
            onLoadSample={handleLoadSample}
            isLoading={isLoading}
          />
        )}

        {/* Dashboard view */}
        {analysis && (
          <div className="space-y-6">
            {/* Top bar with reset */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold" style={{ color: "var(--pl-text)" }}>
                  {t("analysisTitle")}
                </h2>
                <p className="text-sm mt-0.5" style={{ color: "var(--pl-text-muted)" }}>
                  {analysis.totalCases} {t("metaCases")} · {analysis.nodes.length} {t("metaActivities")} · {analysis.variants.length} {t("metaVariants")}
                </p>
              </div>
              <button
                onClick={handleReset}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors"
                style={{
                  border: "1px solid var(--pl-border)",
                  color: "var(--pl-text-muted)",
                }}
              >
                <RotateCcw size={14} />
                {t("newAnalysis")}
              </button>
            </div>

            {/* KPI Cards */}
            <KPIDashboard analysis={analysis} />

            {/* Process Flow Graph */}
            <ProcessFlowGraph analysis={analysis} />

            {/* Two-column: Variants + AI Insights */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <VariantsTable variants={analysis.variants} />
              <AIInsightsPanel analysis={analysis} />
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer
        className="border-t px-6 py-4 text-center text-xs"
        style={{
          borderColor: "var(--pl-border)",
          color: "var(--pl-text-dim)",
        }}
      >
        {t("footerText")}
      </footer>
    </div>
  );
}
