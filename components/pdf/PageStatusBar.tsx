"use client";

import { useState } from "react";

type StatusKind = "done" | "fav" | "high";

function readFlag(bookId: string | number, pageNum: number, kind: StatusKind): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = JSON.parse(window.localStorage.getItem(`tb_flags_${bookId}_${kind}`) || "[]");
    return Array.isArray(raw) && raw.includes(pageNum);
  } catch {
    return false;
  }
}

function toggleFlag(bookId: string | number, pageNum: number, kind: StatusKind): boolean {
  try {
    const key = `tb_flags_${bookId}_${kind}`;
    const raw = JSON.parse(window.localStorage.getItem(key) || "[]");
    const list: number[] = Array.isArray(raw) ? raw : [];
    const exists = list.includes(pageNum);
    const next = exists ? list.filter((p) => p !== pageNum) : [...list, pageNum];
    window.localStorage.setItem(key, JSON.stringify(next));
    return !exists;
  } catch {
    return false;
  }
}

export default function PageStatusBar({
  bookId,
  pageNum,
}: {
  bookId: string | number;
  pageNum: number;
}) {
  const [done, setDone] = useState(() => readFlag(bookId, pageNum, "done"));
  const [fav, setFav] = useState(() => readFlag(bookId, pageNum, "fav"));
  const [high, setHigh] = useState(() => readFlag(bookId, pageNum, "high"));

  return (
    <div className="flex flex-wrap items-center gap-1.5 px-4 py-1.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/30 text-[11px]">
      <button
        type="button"
        onClick={() => setDone(toggleFlag(bookId, pageNum, "done"))}
        className={
          "px-2.5 py-0.5 rounded-full border font-semibold transition cursor-pointer " +
          (done
            ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-400"
            : "border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-emerald-500/40")
        }
      >
        {done ? "✅ O‘qilgan" : "○ O‘qildi"}
      </button>
      <button
        type="button"
        onClick={() => setFav(toggleFlag(bookId, pageNum, "fav"))}
        className={
          "px-2.5 py-0.5 rounded-full border font-semibold transition cursor-pointer " +
          (fav
            ? "border-amber-500/50 bg-amber-500/15 text-amber-400"
            : "border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-amber-500/40")
        }
      >
        {fav ? "★ Sevimli" : "☆ Sevimli"}
      </button>
      <button
        type="button"
        onClick={() => setHigh(toggleFlag(bookId, pageNum, "high"))}
        className={
          "px-2.5 py-0.5 rounded-full border font-semibold transition cursor-pointer " +
          (high
            ? "border-rose-500/50 bg-rose-500/15 text-rose-400"
            : "border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-rose-500/40")
        }
      >
        {high ? "🔥 Imtihonda muhim" : "🔥 Muhim"}
      </button>
    </div>
  );
}
