"use client";

import { Activity } from "lucide-react";

export default function Header() {
  return (
    <header
      className="border-b px-6 py-4 flex items-center justify-between"
      style={{
        borderColor: "var(--pl-border)",
        background: "var(--pl-bg-card)",
      }}
    >
      <div className="flex items-center gap-3">
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center"
          style={{ background: "var(--pl-accent)" }}
        >
          <Activity size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-lg font-semibold tracking-tight" style={{ color: "var(--pl-text)" }}>
            ProcessLens
          </h1>
          <p className="text-xs" style={{ color: "var(--pl-text-dim)" }}>
            AI-Powered Process Mining
          </p>
        </div>
      </div>

      <a
        href="https://github.com/YOUR_USERNAME/processlens"
        target="_blank"
        rel="noopener noreferrer"
        className="text-sm px-3 py-1.5 rounded-md transition-colors"
        style={{
          color: "var(--pl-text-muted)",
          border: "1px solid var(--pl-border)",
        }}
      >
        GitHub ↗
      </a>
    </header>
  );
}
