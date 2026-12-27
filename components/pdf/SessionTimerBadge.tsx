'use client';

import { useEffect, useState } from 'react';

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function SessionTimerBadge() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/60 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 print:hidden">
      <span>⏱</span>
      <span className="font-mono tabular-nums">{formatTime(seconds)}</span>
      <button
        type="button"
        onClick={() => setSeconds(0)}
        className="rounded px-1 text-zinc-400 hover:bg-zinc-800 hover:text-white transition"
        title="Taymerni noldan boshlash"
        aria-label="Taymerni noldan boshlash"
      >
        ↻
      </button>
    </div>
  );
}
