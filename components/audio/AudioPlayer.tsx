'use client';

import { useRef, useState } from 'react';

export default function AudioPlayer({
  src,
  title,
}: {
  src: string | null;
  title: string;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [rate, setRate] = useState(1);

  if (!src) {
    return (
      <div className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 text-xs text-[var(--text-muted)]">
        🎧 Ushbu mavzu uchun 3–5 daqiqalik audio konspekt tez orada qo‘shiladi.
      </div>
    );
  }

  const changeRate = (next: number) => {
    setRate(next);
    if (audioRef.current) audioRef.current.playbackRate = next;
  };

  return (
    <div className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-cyan-400">
          🎧 Audio konspekt — {title}
        </span>
        <div className="flex gap-1">
          {[1, 1.25, 1.5].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => changeRate(r)}
              className={`px-2 py-0.5 rounded text-[11px] font-medium cursor-pointer ${
                rate === r
                  ? 'bg-cyan-600 text-white'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
              }`}
            >
              {r}x
            </button>
          ))}
        </div>
      </div>
      <audio ref={audioRef} controls src={src} className="w-full h-10" />
    </div>
  );
}
