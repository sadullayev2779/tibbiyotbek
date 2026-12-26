"use client";

import { useState } from "react";

interface GoalState {
  target: number;
  done: number;
  date: string;
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function loadGoal(): GoalState {
  if (typeof window === "undefined") return { target: 10, done: 0, date: todayKey() };
  try {
    const raw = JSON.parse(window.localStorage.getItem("tb_daily_goal") || "null") as GoalState | null;
    if (raw && raw.date === todayKey()) return raw;
  } catch {
    // ignore
  }
  return { target: 10, done: 0, date: todayKey() };
}

export default function DailyReadingGoal() {
  const [goal, setGoal] = useState<GoalState>(() => loadGoal());

  const save = (next: GoalState) => {
    setGoal(next);
    try {
      window.localStorage.setItem("tb_daily_goal", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const pct = Math.min(100, Math.round((goal.done / Math.max(1, goal.target)) * 100));

  return (
    <div className="mb-6 p-4 rounded-2xl border border-cyan-500/30 bg-[var(--bg-card)] flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-[200px] flex-1">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="font-bold">🎯 Bugungi o‘qish maqsadi</span>
          <span className="font-mono text-cyan-400 font-semibold">
            {goal.done} / {goal.target} sahifa ({pct}%)
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-black/15 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="flex items-center gap-1.5 text-xs">
        <button
          type="button"
          onClick={() => save({ ...goal, done: Math.max(0, goal.done - 1) })}
          className="px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] hover:border-cyan-500/50 cursor-pointer"
        >
          −1
        </button>
        <button
          type="button"
          onClick={() => save({ ...goal, done: goal.done + 1 })}
          className="px-2.5 py-1 rounded-lg bg-cyan-600 text-white font-semibold hover:bg-cyan-500 cursor-pointer"
        >
          +1 sahifa
        </button>
        <select
          value={goal.target}
          onChange={(e) => save({ ...goal, target: Number(e.target.value) })}
          className="ml-1 px-2 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          aria-label="Kunlik maqsad"
        >
          <option value={5}>5 / kun</option>
          <option value={10}>10 / kun</option>
          <option value={20}>20 / kun</option>
          <option value={30}>30 / kun</option>
          <option value={50}>50 / kun</option>
        </select>
      </div>
    </div>
  );
}
