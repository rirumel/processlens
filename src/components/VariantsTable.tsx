"use client";

import { ProcessVariant } from "@/types";
import { formatDuration } from "@/lib/processmining";
import { useLanguage } from "@/context/LanguageContext";

interface VariantsTableProps {
  variants: ProcessVariant[];
}

export default function VariantsTable({ variants }: VariantsTableProps) {
  const { t } = useLanguage();

  return (
    <div
      className="rounded-xl overflow-hidden animate-fade-in-up"
      style={{
        background: "var(--pl-bg-card)",
        border: "1px solid var(--pl-border)",
      }}
    >
      <div
        className="px-4 py-3"
        style={{ borderBottom: "1px solid var(--pl-border)" }}
      >
        <h3 className="text-sm font-semibold" style={{ color: "var(--pl-text)" }}>
          {t("variantsTitle")}
        </h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom: "1px solid var(--pl-border)" }}>
              <th
                className="text-left px-4 py-2.5 font-medium text-xs"
                style={{ color: "var(--pl-text-dim)" }}
              >
                #
              </th>
              <th
                className="text-left px-4 py-2.5 font-medium text-xs"
                style={{ color: "var(--pl-text-dim)" }}
              >
                {t("variantPath")}
              </th>
              <th
                className="text-right px-4 py-2.5 font-medium text-xs"
                style={{ color: "var(--pl-text-dim)" }}
              >
                {t("variantCases")}
              </th>
              <th
                className="text-right px-4 py-2.5 font-medium text-xs"
                style={{ color: "var(--pl-text-dim)" }}
              >
                {t("variantShare")}
              </th>
              <th
                className="text-right px-4 py-2.5 font-medium text-xs"
                style={{ color: "var(--pl-text-dim)" }}
              >
                {t("variantCycleTime")}
              </th>
            </tr>
          </thead>
          <tbody>
            {variants.map((variant, idx) => (
              <tr
                key={variant.id}
                style={{ borderBottom: "1px solid var(--pl-border)" }}
                className="transition-colors"
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "var(--pl-bg-card-hover)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "transparent")
                }
              >
                <td className="px-4 py-3">
                  <span
                    className="text-xs font-mono"
                    style={{ color: "var(--pl-text-dim)" }}
                  >
                    {idx + 1}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {variant.isHappyPath && (
                      <span
                        className="text-xs px-1.5 py-0.5 rounded font-medium mr-1"
                        style={{
                          background: "rgba(34, 197, 94, 0.1)",
                          color: "var(--pl-happy-path)",
                        }}
                      >
                        {t("variantHappyPath")}
                      </span>
                    )}
                    {variant.activities.map((act, i) => (
                      <span key={i} className="flex items-center gap-1">
                        <span
                          className="text-xs"
                          style={{ color: "var(--pl-text)" }}
                        >
                          {act}
                        </span>
                        {i < variant.activities.length - 1 && (
                          <span style={{ color: "var(--pl-text-dim)" }}>→</span>
                        )}
                      </span>
                    ))}
                  </div>
                </td>
                <td
                  className="px-4 py-3 text-right font-medium"
                  style={{ color: "var(--pl-text)" }}
                >
                  {variant.frequency}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <div
                      className="w-16 h-1.5 rounded-full overflow-hidden"
                      style={{ background: "var(--pl-bg-input)" }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${variant.percentage}%`,
                          background: variant.isHappyPath
                            ? "var(--pl-happy-path)"
                            : "var(--pl-accent)",
                        }}
                      />
                    </div>
                    <span
                      className="text-xs w-12 text-right"
                      style={{ color: "var(--pl-text-muted)" }}
                    >
                      {variant.percentage.toFixed(1)}%
                    </span>
                  </div>
                </td>
                <td
                  className="px-4 py-3 text-right text-xs"
                  style={{ color: "var(--pl-text-muted)" }}
                >
                  {formatDuration(variant.avgCycleTime * 60)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
