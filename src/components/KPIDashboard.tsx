"use client";

import { Clock, GitBranch, AlertTriangle, BarChart3 } from "lucide-react";
import { ProcessAnalysis } from "@/types";
import { formatDuration } from "@/lib/processmining";
import { useLanguage } from "@/context/LanguageContext";

interface KPIDashboardProps {
  analysis: ProcessAnalysis;
}

interface KPICardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  subtitle?: string;
  accentColor?: string;
}

function KPICard({ icon, label, value, subtitle, accentColor = "var(--pl-accent)" }: KPICardProps) {
  return (
    <div
      className="rounded-xl p-5 animate-fade-in-up"
      style={{
        background: "var(--pl-bg-card)",
        border: "1px solid var(--pl-border)",
      }}
    >
      <div className="flex items-center gap-2 mb-3">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: `color-mix(in srgb, ${accentColor} 15%, transparent)` }}
        >
          <span style={{ color: accentColor }}>{icon}</span>
        </div>
        <span className="text-xs font-medium" style={{ color: "var(--pl-text-muted)" }}>
          {label}
        </span>
      </div>
      <p className="text-2xl font-bold tracking-tight" style={{ color: "var(--pl-text)" }}>
        {value}
      </p>
      {subtitle && (
        <p className="text-xs mt-1" style={{ color: "var(--pl-text-dim)" }}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

export default function KPIDashboard({ analysis }: KPIDashboardProps) {
  const topBottleneck = analysis.bottlenecks[0] || "None";
  const bottleneckNode = analysis.nodes.find((n) => n.activity === topBottleneck);
  const { t } = useLanguage();

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <KPICard
        icon={<BarChart3 size={16} />}
        label={t("kpiTotalCases")}
        value={analysis.totalCases.toLocaleString()}
        subtitle={`${analysis.nodes.length} ${t("kpiUniqueActivities")}`}
      />
      <KPICard
        icon={<Clock size={16} />}
        label={t("kpiAvgCycleTime")}
        value={formatDuration(analysis.avgCycleTime * 60)}
        subtitle={`Median: ${formatDuration(analysis.medianCycleTime * 60)}`}
        accentColor="var(--pl-warning)"
      />
      <KPICard
        icon={<GitBranch size={16} />}
        label={t("kpiVariants")}
        value={analysis.variants.length.toString()}
        subtitle={`${t("kpiHappyPath")}: ${analysis.variants[0]?.percentage.toFixed(0) || 0}% of ${t("kpiOfCases")}`}
        accentColor="var(--pl-variant)"
      />
      <KPICard
        icon={<AlertTriangle size={16} />}
        label={t("kpiBottleneck")}
        value={topBottleneck}
        subtitle={
          bottleneckNode
            ? `${t("kpiAvgWait")}: ${formatDuration(bottleneckNode.avgDuration)}`
            : t("kpiNoBottleneck")
        }
        accentColor="var(--pl-bottleneck)"
      />
    </div>
  );
}
