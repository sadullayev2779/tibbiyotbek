'use client';

import { useState } from 'react';

type StreakData = {
  count: number;
  lastDate: string;
};

const STORAGE_KEY = 'tb_reading_streak_v1';

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

function readAndTouchStreak(): StreakData {
  if (typeof window === 'undefined') return { count: 1, lastDate: todayKey() };
  try {
    const today = todayKey();
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const init = { count: 1, lastDate: today };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
      return init;
    }
    const parsed = JSON.parse(raw) as Partial<StreakData>;
    const last = parsed.lastDate || '';
    const count = typeof parsed.count === 'number' && parsed.count > 0 ? parsed.count : 1;

    if (last === today) return { count, lastDate: today };
    const nextCount = last === yesterdayKey() ? count + 1 : 1;
    const next = { count: nextCount, lastDate: today };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return next;
  } catch {
    return { count: 1, lastDate: todayKey() };
  }
}

export default function ReadingStreakBadge() {
  const [streak] = useState<StreakData>(() => readAndTouchStreak());

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
      <span>🔥</span>
      <span>{streak.count} kunlik seriya</span>
    </div>
  );
}
