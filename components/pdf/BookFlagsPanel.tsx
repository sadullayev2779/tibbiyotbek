"use client";

import { useState } from "react";

type Tab = "fav" | "high" | "review" | "confused" | "done";

const TABS: { id: Tab; label: string }[] = [
  { id: "high", label: "🔥 Muhim" },
  { id: "fav", label: "★ Sevimli" },
  { id: "review", label: "🔁 Takrorlash" },
  { id: "confused", label: "❓ Savol" },
  { id: "done", label: "✅ O‘qilgan" },
];

export default function BookFlagsPanel({
  bookId,
  onJump,
  onClose,
}: {
  bookId: string | number;
  onJump: (page: number) => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<Tab>("high");

  const getPages = (kind: Tab): number[] => {
    if (typeof window === "undefined") return [];
    try {
      const raw = JSON.parse(window.localStorage.getItem(`tb_flags_${bookId}_${kind}`) || "[]");
      return Array.isArray(raw) ? [...raw].sort((a, b) => a - b) : [];
    } catch {
      return [];
    }
  };

  const pages = getPages(tab);

  return (
    <aside className="border-b lg:border-b-0 lg:border-r border-[var(--border-subtle)] bg-[var(--bg-card)] flex flex-col max-h-[76vh] w-full lg:w-72 shrink-0">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--border-subtle)]">
        <span className="text-xs font-bold">🏷 Belgilangan sahifalar</span>
        <button
          type="button"
          onClick={onClose}
          className="px-2 py-0.5 rounded border border-[var(--border-subtle)] text-xs hover:bg-white/10 cursor-pointer"
        >
          ✕
        </button>
      </div>
      <div className="flex flex-wrap gap-1 p-2 border-b border-[var(--border-subtle)]">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={
              "px-2 py-1 rounded-lg text-[11px] font-medium cursor-pointer border " +
              (tab === t.id
                ? "border-cyan-500 bg-cyan-500/15 text-cyan-400"
                : "border-[var(--border-subtle)] text-[var(--text-muted)]")
            }
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-auto p-3">
        {pages.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">Bu toifada hali sahifalar belgilanmagan.</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {pages.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onJump(p)}
                className="px-3 py-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 text-xs font-semibold hover:bg-cyan-500/20 cursor-pointer"
              >
                {p}-sahifa
              </button>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
