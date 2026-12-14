'use client';

import { useState } from 'react';

export type CaseStep = {
  id: string;
  prompt: string;
  vitals: string;
  options: {
    label: string;
    next_step_id: string;
    delta_hp: number;
    feedback: string;
    is_optimal: boolean;
  }[];
};

export default function CaseSimulator({
  title,
  patientSummary,
  steps,
}: {
  title: string;
  patientSummary: string;
  steps: CaseStep[];
}) {
  const [currentId, setCurrentId] = useState(steps[0]?.id || 'start');
  const [hp, setHp] = useState(80);
  const [history, setHistory] = useState<{ label: string; feedback: string; ok: boolean }[]>([]);

  const step = steps.find((s) => s.id === currentId);

  const choose = (opt: CaseStep['options'][number]) => {
    setHp((prev) => Math.max(0, Math.min(100, prev + opt.delta_hp)));
    setHistory((prev) => [
      ...prev,
      { label: opt.label, feedback: opt.feedback, ok: opt.is_optimal },
    ]);
    setCurrentId(opt.next_step_id);
  };

  const reset = () => {
    setCurrentId(steps[0]?.id || 'start');
    setHp(80);
    setHistory([]);
  };

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 md:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-cyan-400">🩺 {title}</h2>
        <div className="flex items-center gap-3">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              hp >= 70
                ? 'bg-emerald-500/15 text-emerald-400'
                : hp >= 40
                  ? 'bg-amber-500/15 text-amber-300'
                  : 'bg-red-500/15 text-red-400'
            }`}
          >
            Bemor barqarorligi: {hp}%
          </span>
          <button
            type="button"
            onClick={reset}
            className="px-3 py-1 rounded-xl bg-[var(--bg-elevated)] text-xs cursor-pointer"
          >
            Qayta boshlash
          </button>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-[var(--bg-elevated)]/50 text-xs text-[var(--text-muted)] leading-relaxed">
        <strong className="text-[var(--text-main)] block mb-1">Bemor kartasi:</strong>
        {patientSummary}
      </div>

      {history.length > 0 && (
        <div className="space-y-2">
          {history.map((h, i) => (
            <div
              key={i}
              className={`p-3 rounded-xl border text-xs ${
                h.ok
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-red-500/30 bg-red-500/10 text-red-300'
              }`}
            >
              <div className="font-semibold mb-0.5">{h.label}</div>
              <div className="text-[var(--text-muted)]">{h.feedback}</div>
            </div>
          ))}
        </div>
      )}

      {step && (
        <div className="space-y-3 pt-2 border-t border-[var(--border-subtle)]">
          <div className="text-[11px] font-mono text-cyan-400">{step.vitals}</div>
          <p className="text-sm font-semibold">{step.prompt}</p>
          <div className="space-y-2">
            {step.options.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => choose(opt)}
                className="w-full text-left px-4 py-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 hover:border-cyan-500/60 text-xs transition cursor-pointer"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
