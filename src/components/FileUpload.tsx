"use client";

import { useCallback, useState } from "react";
import { Upload, FileText, Database, Loader2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface FileUploadProps {
  onUpload: (file: File) => void;
  onLoadSample: () => void;
  isLoading: boolean;
}

export default function FileUpload({ onUpload, onLoadSample, isLoading }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const { t } = useLanguage();

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file && file.name.endsWith(".csv")) {
        onUpload(file);
      }
    },
    [onUpload]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        onUpload(file);
      }
    },
    [onUpload]
  );

  if (isLoading) {
    return (
      <div
        className="rounded-xl p-12 flex flex-col items-center justify-center gap-4"
        style={{ background: "var(--pl-bg-card)", border: "1px solid var(--pl-border)" }}
      >
        <Loader2 size={32} className="animate-spin" style={{ color: "var(--pl-accent)" }} />
        <p style={{ color: "var(--pl-text-muted)" }}>{t("aiAnalyzing")}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 py-12">
      <div className="text-center mb-2">
        <h2 className="text-2xl font-semibold mb-2" style={{ color: "var(--pl-text)" }}>
          {t("uploadTitle")}
        </h2>
        <p className="text-sm max-w-md" style={{ color: "var(--pl-text-muted)" }}>
            {t("uploadSubtitleStart")}{" "}
          <code className="text-xs px-1.5 py-0.5 rounded" style={{ background: "var(--pl-bg-input)", color: "var(--pl-accent)" }}>case_id</code>,{" "}
          <code className="text-xs px-1.5 py-0.5 rounded" style={{ background: "var(--pl-bg-input)", color: "var(--pl-accent)" }}>activity</code>,{" "}
            {t("uploadSubtitleMiddle")}{" "}
          <code className="text-xs px-1.5 py-0.5 rounded" style={{ background: "var(--pl-bg-input)", color: "var(--pl-accent)" }}>timestamp</code>{" "}
            {t("uploadSubtitleEnd")}
        </p>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className="w-full max-w-lg rounded-xl p-10 flex flex-col items-center gap-4 cursor-pointer transition-all duration-200"
        style={{
          background: isDragging ? "var(--pl-accent-glow)" : "var(--pl-bg-card)",
          border: `2px dashed ${isDragging ? "var(--pl-accent)" : "var(--pl-border)"}`,
        }}
        onClick={() => document.getElementById("csv-input")?.click()}
      >
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center"
          style={{ background: "var(--pl-accent-glow)" }}
        >
          <Upload size={24} style={{ color: "var(--pl-accent)" }} />
        </div>
        <div className="text-center">
          <p className="font-medium mb-1" style={{ color: "var(--pl-text)" }}>
            {t("uploadDropzone")}
          </p>
          <p className="text-xs" style={{ color: "var(--pl-text-dim)" }}>
            {t("uploadSizeLimit")}
          </p>
        </div>
        <input
          id="csv-input"
          type="file"
          accept=".csv"
          className="hidden"
          onChange={handleFileSelect}
        />
      </div>

      {/* Divider */}
      <div className="flex items-center gap-4 w-full max-w-lg">
        <div className="flex-1 h-px" style={{ background: "var(--pl-border)" }} />
        <span className="text-xs" style={{ color: "var(--pl-text-dim)" }}>{t("uploadOr")}</span>
        <div className="flex-1 h-px" style={{ background: "var(--pl-border)" }} />
      </div>

      {/* Sample data button */}
      <button
        onClick={onLoadSample}
        className="flex items-center gap-2 px-5 py-2.5 rounded-lg transition-all duration-200 text-sm font-medium"
        style={{
          background: "var(--pl-bg-card)",
          border: "1px solid var(--pl-border)",
          color: "var(--pl-text-muted)",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = "var(--pl-accent)";
          e.currentTarget.style.color = "var(--pl-accent)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = "var(--pl-border)";
          e.currentTarget.style.color = "var(--pl-text-muted)";
        }}
      >
        <Database size={16} />
        {t("uploadSample")}
      </button>

      {/* CSV format hint */}
      <div
        className="w-full max-w-lg rounded-lg p-4 text-xs"
        style={{ background: "var(--pl-bg-input)", border: "1px solid var(--pl-border)" }}
      >
        <div className="flex items-center gap-2 mb-2" style={{ color: "var(--pl-text-muted)" }}>
          <FileText size={14} />
          <span className="font-medium">{t("uploadFormat")}</span>
        </div>
        <pre style={{ color: "var(--pl-text-dim)" }}>
{`case_id,activity,timestamp,resource,cost
1001,Order Created,2024-03-01 08:00:00,System,0
1001,Credit Check,2024-03-01 08:35:00,Finance,5`}
        </pre>
      </div>
    </div>
  );
}
