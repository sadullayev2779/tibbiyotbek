"use client";

import { useState } from "react";

type StatusKind = "done" | "fav" | "high" | "review" | "confused";
type DiffLevel = "" | "easy" | "medium" | "hard";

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

function readDiff(bookId: string | number, pageNum: number): DiffLevel {
  if (typeof window === "undefined") return "";
  try {
    return (window.localStorage.getItem(`tb_diff_${bookId}_p${pageNum}`) as DiffLevel) || "";
  } catch {
    return "";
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
  const [review, setReview] = useState(() => readFlag(bookId, pageNum, "review"));
  const [confused, setConfused] = useState(() => readFlag(bookId, pageNum, "confused"));
  const [diff, setDiff] = useState<DiffLevel>(() => readDiff(bookId, pageNum));

  const setDifficulty = (next: DiffLevel) => {
    const val = diff === next ? "" : next;
    setDiff(val);
    try {
      if (val) window.localStorage.setItem(`tb_diff_${bookId}_p${pageNum}`, val);
      else window.localStorage.removeItem(`tb_diff_${bookId}_p${pageNum}`);
    } catch {
      // ignore
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-1.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/30 text-[11px]">
      <div className="flex flex-wrap items-center gap-1.5">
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
        <button
          type="button"
          onClick={() => setReview(toggleFlag(bookId, pageNum, "review"))}
          className={
            "px-2.5 py-0.5 rounded-full border font-semibold transition cursor-pointer " +
            (review
              ? "border-cyan-500/50 bg-cyan-500/15 text-cyan-400"
              : "border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-cyan-500/40")
          }
        >
          {review ? "🔁 Takrorlashda" : "🔁 Takrorlash"}
        </button>
        <button
          type="button"
          onClick={() => setConfused(toggleFlag(bookId, pageNum, "confused"))}
          className={
            "px-2.5 py-0.5 rounded-full border font-semibold transition cursor-pointer " +
            (confused
              ? "border-violet-500/50 bg-violet-500/15 text-violet-400"
              : "border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-violet-500/40")
          }
        >
          {confused ? "❓ Tushunmadim" : "❓ Savol"}
        </button>
      </div>

      <div className="flex items-center gap-1">
        <span className="text-[var(--text-muted)] mr-1">Qiyinlik:</span>
        {(
          [
            { id: "easy", label: "Oson", cls: "border-emerald-500/50 bg-emerald-500/15 text-emerald-400" },
            { id: "medium", label: "O‘rta", cls: "border-amber-500/50 bg-amber-500/15 text-amber-400" },
            { id: "hard", label: "Qiyin", cls: "border-rose-500/50 bg-rose-500/15 text-rose-400" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setDifficulty(item.id)}
            className={
              "px-2 py-0.5 rounded-full border font-medium transition cursor-pointer " +
              (diff === item.id
                ? item.cls
                : "border-[var(--border-subtle)] text-[var(--text-muted)]")
            }
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
