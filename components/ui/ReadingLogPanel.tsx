"use client";

import { useState } from "react";

const DAYS = ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"];

export default function ReadingLogPanel() {
  const [bedtime, setBedtime] = useState(false);

  return (
    <section className="mt-10 pt-8 border-t border-[var(--border-subtle)] grid gap-4 md:grid-cols-2">
      {/* O‘qish kunligi (Reading Log) */}
      <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-sm">📊 O‘qish kunligi (haftalik)</h3>
          <button
            type="button"
            onClick={() => {
              const next = !bedtime;
              setBedtime(next);
              if (typeof document !== "undefined") {
                document.documentElement.dataset.theme = next ? "sepia" : "light";
              }
            }}
            className={
              "px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer " +
              (bedtime
                ? "border-amber-500 bg-amber-500/15 text-amber-400"
                : "border-[var(--border-subtle)] text-[var(--text-muted)]")
            }
          >
            🌙 Bedtime {bedtime ? "ON" : "OFF"}
          </button>
        </div>
        <div className="flex items-end justify-between gap-2 h-24 pt-2">
          {[12, 8, 18, 5, 22, 14, 9].map((val, i) => (
            <div key={DAYS[i]} className="flex-1 flex flex-col items-center gap-1">
              <div
                className="w-full rounded-t-lg bg-gradient-to-t from-cyan-600 to-emerald-400 transition-all"
                style={{ height: `${Math.min(100, val * 3.5)}%` }}
                title={`${val} sahifa`}
              />
              <span className="text-[10px] text-[var(--text-muted)]">{DAYS[i]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Guruh bo‘yicha o‘qish musobaqasi */}
      <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
        <h3 className="font-bold text-sm mb-3">🏆 Guruh bo‘yicha o‘qish reytingi</h3>
        <div className="space-y-2 text-xs">
          {[
            { rank: "🥇", name: "301-guruh", pages: 420 },
            { rank: "🥈", name: "205-B guruh", pages: 365 },
            { rank: "🥉", name: "402-guruh", pages: 298 },
          ].map((g) => (
            <div
              key={g.name}
              className="flex items-center justify-between px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/50"
            >
              <span className="font-semibold">
                {g.rank} {g.name}
              </span>
              <span className="font-mono text-cyan-400">{g.pages} sahifa</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
