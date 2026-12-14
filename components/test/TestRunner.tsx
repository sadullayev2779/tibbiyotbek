'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Question = {
  id: string;
  level: number;
  question_text: string;
  options_json: string[];
};

type GradeResult = {
  score_percent: number;
  correct: number;
  total: number;
  mastered: boolean;
  diagnostic_skipped: boolean;
  results: {
    question_id: string;
    chosen: number;
    correct_index: number;
    is_correct: boolean;
    explanation: string;
  }[];
};

export default function TestRunner({
  topicId,
  topicTitle,
  backHref,
}: {
  topicId: string;
  topicTitle: string;
  backHref: string;
}) {
  const [mode, setMode] = useState<'practice' | 'mastery' | 'diagnostic'>('mastery');
  const [level, setLevel] = useState<1 | 2 | 3>(1);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [tabWarnings, setTabWarnings] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GradeResult | null>(null);
  const [votes, setVotes] = useState<Record<string, string>>({});

  const sendVote = async (questionId: string, vote: 'oson' | 'togri' | 'bahsli') => {
    setVotes((prev) => ({ ...prev, [questionId]: vote }));
    await fetch('/api/questions/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId, vote }),
    });
  };

  useEffect(() => {
    if (!sessionId || result) return;
    const onVis = () => {
      if (document.hidden) setTabWarnings((w) => w + 1);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [sessionId, result]);

  const startTest = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    setAnswers({});
    setTabWarnings(0);
    try {
      const res = await fetch('/api/tests/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topicId, mode, level }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Testni boshlab bo‘lmadi');
      } else {
        setSessionId(json.session_id);
        setQuestions(json.questions || []);
      }
    } catch {
      setError('Server bilan aloqa xatosi');
    } finally {
      setLoading(false);
    }
  };

  const submitTest = async () => {
    if (!sessionId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/tests/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, answers }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Natijani hisoblab bo‘lmadi');
      } else {
        setResult(json);
      }
    } catch {
      setError('Server bilan aloqa xatosi');
    } finally {
      setLoading(false);
    }
  };

  if (!sessionId) {
    return (
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-cyan-400">📝 {topicTitle} — Bilim tekshiruvi</h2>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Mavzuni o‘zlashtirish uchun kamida <strong>80%</strong> ball to‘plang. Diagnostik testda <strong>90%+</strong> to‘plasangiz mavzu avtomatik o‘zlashtirilgan deb hisoblanadi. Test vaqtida AI yordamchi bloklanadi.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold mb-1.5">Rejim</label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as 'practice' | 'mastery' | 'diagnostic')}
              className="w-full px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm"
            >
              <option value="mastery">O‘zlashtirish testi (Mastery ≥ 80%)</option>
              <option value="diagnostic">Diagnostik sakrash (≥ 90%)</option>
              <option value="practice">Mashq rejimi</option>
            </select>
          </div>

          {mode !== 'diagnostic' && (
            <div>
              <label className="block text-xs font-semibold mb-1.5">Qiyinlik darajasi</label>
              <select
                value={level}
                onChange={(e) => setLevel(Number(e.target.value) as 1 | 2 | 3)}
                className="w-full px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm"
              >
                <option value={1}>1-daraja: Asosiy tushunchalar</option>
                <option value={2}>2-daraja: Mexanizm va tahlil</option>
                <option value={3}>3-daraja: Klinik keys</option>
              </select>
            </div>
          )}
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400">
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={startTest}
          disabled={loading}
          className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
        >
          {loading ? 'Yuklanmoqda...' : 'Testni boshlash'}
        </button>
      </div>
    );
  }

  if (result) {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-3xl font-extrabold text-cyan-400">
                {result.score_percent}%
              </div>
              <p className="text-sm text-[var(--text-muted)]">
                {result.correct} / {result.total} ta to‘g‘ri javob
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {result.mastered && (
                <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-semibold">
                  ✅ Mavzu o‘zlashtirildi (≥ 80%)
                </span>
              )}
              {result.diagnostic_skipped && (
                <span className="px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 text-xs font-semibold">
                  ⚡ Diagnostik sakrash (≥ 90%)
                </span>
              )}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setSessionId(null);
                setResult(null);
              }}
              className="px-4 py-2 rounded-xl bg-cyan-600 text-white text-xs font-semibold cursor-pointer"
            >
              Yana ishlash
            </button>
            <Link
              href="/mistakes"
              className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] text-xs font-semibold"
            >
              🔁 Xatolar bankiga o‘tish
            </Link>
            <Link
              href={backHref}
              className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-semibold"
            >
              Qo‘llanmaga qaytish
            </Link>
          </div>
        </div>

        <div className="space-y-4">
          {questions.map((q, idx) => {
            const r = result.results.find((x) => x.question_id === q.id);
            return (
              <div
                key={q.id}
                className={`rounded-2xl border p-5 ${
                  r?.is_correct
                    ? 'border-emerald-500/30 bg-emerald-500/5'
                    : 'border-red-500/30 bg-red-500/5'
                }`}
              >
                <div className="text-sm font-semibold mb-2">
                  {idx + 1}. {q.question_text}
                </div>
                <div className="text-xs space-y-1 mb-2">
                  {q.options_json.map((opt, oi) => (
                    <div
                      key={oi}
                      className={`px-3 py-1.5 rounded-lg ${
                        oi === r?.correct_index
                          ? 'bg-emerald-500/20 text-emerald-300 font-semibold'
                          : oi === r?.chosen && !r?.is_correct
                            ? 'bg-red-500/20 text-red-300'
                            : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {opt}
                    </div>
                  ))}
                </div>
                {r?.explanation && (
                  <p className="text-xs text-[var(--text-muted)] pt-2 border-t border-[var(--border-subtle)]">
                    💡 {r.explanation}
                  </p>
                )}
                <div className="flex items-center gap-2 pt-2 mt-2 border-t border-[var(--border-subtle)] text-[11px]">
                  <span className="text-[var(--text-muted)]">Savol sifati:</span>
                  {(['oson', 'togri', 'bahsli'] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => sendVote(q.id, v)}
                      className={`px-2 py-0.5 rounded border cursor-pointer ${
                        votes[q.id] === v
                          ? 'bg-cyan-600 text-white border-cyan-500'
                          : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-muted)]'
                      }`}
                    >
                      {v === 'oson' ? '🟢 Oson' : v === 'togri' ? '👍 To‘g‘ri' : '🚩 Bahsli'}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="select-none space-y-5">
      {tabWarnings > 0 && (
        <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/30 text-xs text-amber-300">
          ⚠️ Diqqat: Test vaqtida boshqa oynaga o‘tish qayd etildi ({tabWarnings} marta).
        </div>
      )}

      {questions.map((q, idx) => (
        <div
          key={q.id}
          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-cyan-400">
              {idx + 1}-savol • {q.level}-daraja
            </span>
          </div>
          <p className="text-sm font-semibold mb-3">{q.question_text}</p>
          <div className="space-y-2">
            {q.options_json.map((opt, oi) => {
              const selected = answers[q.id] === oi;
              return (
                <button
                  key={oi}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                  className={`w-full text-left px-4 py-2.5 rounded-xl border text-xs transition cursor-pointer ${
                    selected
                      ? 'border-cyan-500 bg-cyan-500/15 text-cyan-300 font-semibold'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 hover:border-cyan-500/40'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {error && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400">
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={submitTest}
        disabled={loading}
        className="px-6 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
      >
        {loading ? 'Tekshirilmoqda...' : 'Javoblarni topshirish'}
      </button>
    </div>
  );
}
