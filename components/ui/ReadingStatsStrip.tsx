"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const getServer = () => "0|0|0";

function computeStats(): string {
  try {
    let notes = 0;
    let booksTouched = 0;
    let bookmarks = 0;
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i) || "";
      if (k.startsWith("tb_note_") && (window.localStorage.getItem(k) || "").trim()) notes++;
      if (k.startsWith("tb_last_page_")) booksTouched++;
    }
    const rawBm = JSON.parse(window.localStorage.getItem("tb_bookmarks") || "[]");
    bookmarks = Array.isArray(rawBm) ? rawBm.length : 0;
    return `${booksTouched}|${bookmarks}|${notes}`;
  } catch {
    return "0|0|0";
  }
}

export default function ReadingStatsStrip() {
  const raw = useSyncExternalStore(subscribe, computeStats, getServer);
  const [booksTouched, bookmarks, notes] = raw.split("|");

  return (
    <div className="mb-6 grid grid-cols-3 gap-3">
      <div className="p-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-center">
        <div className="text-xl font-extrabold text-cyan-400 font-mono">{booksTouched}</div>
        <div className="text-[11px] text-[var(--text-muted)] mt-0.5">O‘qilayotgan kitob</div>
      </div>
      <div className="p-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-center">
        <div className="text-xl font-extrabold text-amber-400 font-mono">{bookmarks}</div>
        <div className="text-[11px] text-[var(--text-muted)] mt-0.5">Saqlangan xatcho‘p</div>
      </div>
      <div className="p-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-center">
        <div className="text-xl font-extrabold text-emerald-400 font-mono">{notes}</div>
        <div className="text-[11px] text-[var(--text-muted)] mt-0.5">Shaxsiy eslatma</div>
      </div>
    </div>
  );
}
