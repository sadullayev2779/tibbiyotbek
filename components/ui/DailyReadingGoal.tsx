"use client";

import { useState } from "react";

interface GoalState {
  target: number;
  done: number;
  date: string;
  examDate?: string;
  examPages?: number;
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function loadGoal(): GoalState {
  if (typeof window === "undefined") return { target: 10, done: 0, date: todayKey(), examDate: "", examPages: 100 };
  try {
    const raw = JSON.parse(window.localStorage.getItem("tb_daily_goal") || "null") as GoalState | null;
    if (raw) {
      if (raw.date === todayKey()) return raw;
      return { ...raw, done: 0, date: todayKey() };
    }
  } catch {
    // ignore
  }
  return { target: 10, done: 0, date: todayKey(), examDate: "", examPages: 100 };
}

export default function DailyReadingGoal() {
  const [goal, setGoal] = useState<GoalState>(() => loadGoal());
  const [showExam, setShowExam] = useState(false);

  const save = (next: GoalState) => {
    setGoal(next);
    try {
      window.localStorage.setItem("tb_daily_goal", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const pct = Math.min(100, Math.round((goal.done / Math.max(1, goal.target)) * 100));

  let daysLeft: number | null = null;
  let perDay: number | null = null;
  if (goal.examDate) {
    const diff = Math.ceil((new Date(goal.examDate).getTime() - new Date(todayKey()).getTime()) / 86400000);
    if (diff > 0) {
      daysLeft = diff;
      perDay = Math.max(1, Math.ceil((goal.examPages || 0) / diff));
    }
  }

  return (
    <div className="mb-6 p-4 rounded-2xl border border-cyan-500/30 bg-[var(--bg-card)] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-4">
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

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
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
          <button
            type="button"
            onClick={() => setShowExam((v) => !v)}
            className="ml-1 px-2.5 py-1 rounded-lg border border-amber-500/40 text-amber-400 font-semibold hover:bg-amber-500/10 cursor-pointer"
          >
            📅 Imtihon rejasi
          </button>
        </div>
      </div>

      {daysLeft !== null && perDay !== null && (
        <div className="text-xs text-amber-400 font-medium">
          Imtihonga {daysLeft} kun qoldi — tugatish uchun kuniga kamida {perDay} sahifa o‘qing.
        </div>
      )}

      {showExam && (
        <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-end gap-3 text-xs">
          <div>
            <label className="block text-[var(--text-muted)] mb-1">Imtihon sanasi</label>
            <input
              type="date"
              value={goal.examDate || ""}
              onChange={(e) => save({ ...goal, examDate: e.target.value })}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            />
          </div>
          <div>
            <label className="block text-[var(--text-muted)] mb-1">Qolgan sahifalar</label>
            <input
              type="number"
              min={1}
              value={goal.examPages || 100}
              onChange={(e) => save({ ...goal, examPages: Math.max(1, Number(e.target.value)) })}
              className="w-28 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            />
          </div>
          {perDay !== null && (
            <button
              type="button"
              onClick={() => save({ ...goal, target: perDay || 10 })}
              className="px-3 py-1.5 rounded-lg bg-amber-500 text-black font-bold hover:bg-amber-400 cursor-pointer"
            >
              Kunlik maqsadni {perDay} ga qo‘yish
            </button>
          )}
        </div>
      )}
    </div>
  );
}
