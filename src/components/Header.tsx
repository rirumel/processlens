"use client";

import { Activity, Sun, Moon  } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useLanguage } from "@/context/LanguageContext";

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage } = useLanguage();
  const { t } = useLanguage();

  const toggleLanguage = () => {
    setLanguage(language === "en" ? "de" : "en");
  };

  const buttonStyle = {
    color: "var(--pl-text-muted)",
    border: "1px solid var(--pl-border)",
  };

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
          <h1
            className="text-lg font-semibold tracking-tight"
            style={{ color: "var(--pl-text)" }}
          >
            ProcessLens
          </h1>
          <p className="text-xs" style={{ color: "var(--pl-text-dim)" }}>
            {t("appTagline")}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggleLanguage}
          className="text-sm font-medium px-3 py-1.5 rounded-md transition-colors"
          style={buttonStyle}
          aria-label="Switch language"
        >
          {language === "en" ? "DE" : "EN"}
        </button>
        <button
          onClick={toggleTheme}
          className="p-2 rounded-md transition-colors"
          style={{
            color: "var(--pl-text-muted)",
            border: "1px solid var(--pl-border)",
          }}
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>
    </header>
  );
}
