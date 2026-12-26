"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const getServer = () => "";

function parseProgress(raw: string): { page: number; pct: number } | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as { page?: number; total?: number };
    if (!data.page || !data.total) return null;
    return {
      page: data.page,
      pct: Math.min(100, Math.round((data.page / data.total) * 100)),
    };
  } catch {
    return null;
  }
}

export default function BookProgressBadge({ bookId }: { bookId: string | number }) {
  const raw = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return window.localStorage.getItem(`tb_last_page_${bookId}`) || "";
      } catch {
        return "";
      }
    },
    getServer
  );

  const info = parseProgress(raw);
  if (!info) return null;

  return (
    <div className="mt-3">
      <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] mb-1">
        <span>Oxirgi: {info.page}-sahifa</span>
        <span className="font-semibold text-cyan-400">{info.pct}%</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-black/15 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all"
          style={{ width: `${info.pct}%` }}
        />
      </div>
    </div>
  );
}
