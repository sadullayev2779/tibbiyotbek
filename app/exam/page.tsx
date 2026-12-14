'use client';

import { useEffect, useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { supabase } from '@/lib/supabase';

type ExamQ = { id: string; level: number; question_text: string; options_json: string[] };

export default function ExamSimulatorPage() {
  const [count, setCount] = useState<50 | 100>(50);
  const [questions, setQuestions] = useState<ExamQ[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [started, setStarted] = useState(false);
  const [result, setResult] = useState<{ correct: number; total: number; score_percent: number } | null>(null);

  useEffect(() => {
    if (!started || result || secondsLeft <= 0) return;
    const t = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [started, result, secondsLeft]);

  const startExam = async () => {
    setResult(null);
    setAnswers({});
    const { data } = await supabase.rpc('start_exam_session', { p_count: count });
    setQuestions((data?.questions as ExamQ[]) ?? []);
    setSecondsLeft(count === 100 ? 90 * 60 : 60 * 60);
    setStarted(true);
  };

  const finishExam = async () => {
    const { data } = await supabase.rpc('submit_exam_session', { p_answers: answers });
    if (data) setResult(data);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-extrabold text-cyan-400 mb-2">
          Yakuniy Imtihon Simulyatori
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          50 yoki 100 ta aralash savol bilan real imtihon muhitini mashq qiling.
        </p>
      </div>

      {!started ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4 max-w-lg">
          <div className="flex gap-3">
            {([50, 100] as const).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setCount(n)}
                className={`flex-1 py-3 rounded-xl border text-sm font-bold cursor-pointer ${
                  count === n
                    ? 'border-cyan-500 bg-cyan-500/15 text-cyan-400'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40'
                }`}
              >
                {n} ta savol ({n === 100 ? '90 daq' : '60 daq'})
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={startExam}
            className="w-full py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold cursor-pointer"
          >
            Imtihonni boshlash
          </button>
        </div>
      ) : result ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4">
          <div className="text-3xl font-extrabold text-cyan-400">{result.score_percent}%</div>
          <p className="text-sm">
            To‘g‘ri javoblar: <strong>{result.correct}</strong> / {result.total}
          </p>
          <button
            type="button"
            onClick={() => setStarted(false)}
            className="px-5 py-2 rounded-xl bg-cyan-600 text-white text-xs font-semibold cursor-pointer"
          >
            Yangi imtihon
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="sticky top-14 md:top-4 z-20 rounded-xl border border-cyan-500/30 bg-[var(--bg-card)]/95 backdrop-blur px-4 py-2.5 flex items-center justify-between">
            <span className="text-xs font-semibold">
              Javob berildi: {Object.keys(answers).length} / {questions.length}
            </span>
            <span className="font-mono text-sm font-bold text-amber-400">
              ⏱️ {mins}:{secs}
            </span>
          </div>

          {questions.map((q, idx) => (
            <div
              key={q.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-2.5"
            >
              <div className="text-sm font-semibold">
                {idx + 1}. {q.question_text}
              </div>
              <div className="space-y-1.5">
                {q.options_json.map((opt, oi) => (
                  <button
                    key={oi}
                    type="button"
                    onClick={() => setAnswers((p) => ({ ...p, [q.id]: oi }))}
                    className={`w-full text-left px-3.5 py-2 rounded-xl border text-xs cursor-pointer ${
                      answers[q.id] === oi
                        ? 'border-cyan-500 bg-cyan-500/15 text-cyan-300 font-semibold'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={finishExam}
            className="px-6 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold cursor-pointer"
          >
            Imtihonni yakunlash
          </button>
        </div>
      )}
    </AppShell>
  );
}
