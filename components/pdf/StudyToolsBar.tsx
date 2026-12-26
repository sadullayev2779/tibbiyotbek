"use client";

import { useEffect, useState } from "react";

export default function StudyToolsBar({
  onReadAloud,
  onStopAloud,
  isSpeaking,
}: {
  onReadAloud: (rate?: number) => void;
  onStopAloud: () => void;
  isSpeaking: boolean;
}) {
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [rate, setRate] = useState(1);
  const [eyeBreak, setEyeBreak] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          setRunning(false);
          setEyeBreak(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const mins = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-1.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/50 text-xs">
      {/* Pomodoro taymeri */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="font-mono font-bold text-cyan-400">
          ⏱ {mins}:{secs}
        </span>
        <button
          type="button"
          onClick={() => {
            setEyeBreak(false);
            setRunning((r) => !r);
          }}
          className="px-2 py-0.5 rounded-md border border-[var(--border-subtle)] hover:border-cyan-500/50 cursor-pointer"
        >
          {running ? "Pauza" : "Boshlash"}
        </button>
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setEyeBreak(false);
            setSeconds(25 * 60);
          }}
          className="px-2 py-0.5 rounded-md border border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-cyan-500/50 cursor-pointer"
        >
          25m
        </button>
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setEyeBreak(false);
            setSeconds(5 * 60);
          }}
          className="px-2 py-0.5 rounded-md border border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-cyan-500/50 cursor-pointer"
        >
          5m
        </button>
        {eyeBreak && (
          <span className="ml-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-semibold">
            👁 20 soniya uzoqqa qarang!
          </span>
        )}
      </div>

      {/* Audio o‘qish (TTS) tezlik bilan */}
      <div className="flex items-center gap-1.5">
        <select
          value={rate}
          onChange={(e) => setRate(Number(e.target.value))}
          className="px-1.5 py-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[11px]"
          aria-label="O‘qish tezligi"
        >
          <option value={0.75}>0.75x</option>
          <option value={1}>1x</option>
          <option value={1.25}>1.25x</option>
          <option value={1.5}>1.5x</option>
        </select>
        {!isSpeaking ? (
          <button
            type="button"
            onClick={() => onReadAloud(rate)}
            className="px-2.5 py-0.5 rounded-md bg-cyan-600/15 border border-cyan-500/30 text-cyan-400 font-semibold hover:bg-cyan-600/25 cursor-pointer"
          >
            🔊 Sahifani tinglash
          </button>
        ) : (
          <button
            type="button"
            onClick={onStopAloud}
            className="px-2.5 py-0.5 rounded-md bg-red-500/15 border border-red-500/30 text-red-400 font-semibold hover:bg-red-500/25 cursor-pointer"
          >
            ⏹ To‘xtatish
          </button>
        )}
      </div>
    </div>
  );
}
