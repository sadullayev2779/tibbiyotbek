'use client';

import { useEffect, useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { supabase } from '@/lib/supabase';

type Question = { id: string; question_text: string; options_json: string[] };
type LeaderEntry = { display_name: string; score: number; duration_sec: number };
type TopicOption = { id: string | number; title: string };

export default function OlympiadPage() {
  const [round, setRound] = useState<{ id: string; title: string; ends_at: string } | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [leaders, setLeaders] = useState<LeaderEntry[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [startedAt] = useState(() => Date.now());
  const [result, setResult] = useState<{ correct: number; total: number; score: number } | null>(null);

  // UGC forma
  const [topics, setTopics] = useState<TopicOption[]>([]);
  const [topicId, setTopicId] = useState('');
  const [level, setLevel] = useState<1 | 2 | 3>(1);
  const [qText, setQText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctIdx, setCorrectIdx] = useState(0);
  const [explanation, setExplanation] = useState('');
  const [ugcNotice, setUgcNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const [{ data: oly }, { data: tList }] = await Promise.all([
        supabase.rpc('get_active_olympiad'),
        supabase.from('topics').select('id, title').order('order_index', { ascending: true }),
      ]);
      if (!active) return;
      if (oly?.round) {
        setRound(oly.round);
        setQuestions(oly.questions || []);
        setLeaders(oly.leaderboard || []);
      }
      const ts = (tList as TopicOption[]) ?? [];
      setTopics(ts);
      if (ts[0]) setTopicId(String(ts[0].id));
    })();
    return () => {
      active = false;
    };
  }, []);

  const submitOlympiad = async () => {
    if (!round) return;
    const durationSec = Math.round((Date.now() - startedAt) / 1000);
    const { data, error } = await supabase.rpc('submit_olympiad_attempt', {
      p_round_id: round.id,
      p_answers: answers,
      p_duration_sec: durationSec,
    });
    if (!error && data) {
      setResult(data);
    }
  };

  const submitUgc = async (e: React.FormEvent) => {
    e.preventDefault();
    setUgcNotice(null);
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) {
      setUgcNotice('Savol taklif qilish uchun avval tizimga kiring.');
      return;
    }
    const { error } = await supabase.from('ugc_questions').insert({
      author_id: auth.user.id,
      topic_id: topicId || null,
      level,
      question_text: qText.trim(),
      options_json: [optA.trim(), optB.trim(), optC.trim(), optD.trim()],
      correct_index: correctIdx,
      explanation: explanation.trim(),
    });
    if (error) {
      setUgcNotice(`Xatolik: ${error.message}`);
    } else {
      setUgcNotice('✅ Savolingiz moderatsiyaga yuborildi!');
      setQText('');
      setOptA('');
      setOptB('');
      setOptC('');
      setOptD('');
      setExplanation('');
    }
  };

  return (
    <AppShell>
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-extrabold text-cyan-400 mb-2">
          Haftalik Olimpiada va Savol Taklif Qilish
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Haftalik musobaqada qatnashing hamda o‘z savollaringizni platforma bazasiga taklif qiling.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3 mb-10">
        <div className="lg:col-span-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 md:p-6 space-y-5">
          {round ? (
            <>
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 text-xs font-semibold">
                  🥇 Faol Raund
                </span>
                <h2 className="text-lg font-bold mt-2">{round.title}</h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Tugash sanasi: {new Date(round.ends_at).toLocaleDateString('uz-UZ')}
                </p>
              </div>

              {result ? (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-sm">
                  ✅ Natija: <strong>{result.score} ball</strong> ({result.correct}/{result.total} to‘g‘ri)
                </div>
              ) : (
                <div className="space-y-4">
                  {questions.map((q, idx) => (
                    <div key={q.id} className="p-4 rounded-xl bg-[var(--bg-elevated)]/40 space-y-2">
                      <div className="text-sm font-semibold">
                        {idx + 1}. {q.question_text}
                      </div>
                      <div className="space-y-1.5">
                        {q.options_json.map((opt, oi) => (
                          <button
                            key={oi}
                            type="button"
                            onClick={() => setAnswers((p) => ({ ...p, [q.id]: oi }))}
                            className={`w-full text-left px-3 py-2 rounded-lg border text-xs cursor-pointer ${
                              answers[q.id] === oi
                                ? 'border-cyan-500 bg-cyan-500/15 text-cyan-300 font-semibold'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-card)]'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                  {questions.length > 0 && (
                    <button
                      type="button"
                      onClick={submitOlympiad}
                      className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold cursor-pointer"
                    >
                      Olimpiada javoblarini topshirish
                    </button>
                  )}
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-[var(--text-muted)]">Hozircha faol olimpiada yo‘q.</p>
          )}
        </div>

        {/* Olimpiada Top-10 */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3">
          <h3 className="font-bold text-base text-cyan-400">🏆 Hafta peshqadamlari</h3>
          {leaders.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">Hali hech kim topshirmagan.</p>
          ) : (
            <div className="space-y-2">
              {leaders.map((l, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-[var(--bg-elevated)]/50 text-xs"
                >
                  <span>
                    <strong className="text-cyan-400">#{i + 1}</strong> {l.display_name}
                  </span>
                  <span className="font-mono font-bold">
                    {l.score} b ({l.duration_sec}s)
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Talaba savol taklif qilish (UGC) */}
      <form
        onSubmit={submitUgc}
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 md:p-6 space-y-4"
      >
        <h2 className="text-lg font-bold text-cyan-400">✍️ Yangi savol taklif qilish (UGC)</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <select
            value={topicId}
            onChange={(e) => setTopicId(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs"
          >
            {topics.map((t) => (
              <option key={String(t.id)} value={String(t.id)}>
                {t.title}
              </option>
            ))}
          </select>
          <select
            value={level}
            onChange={(e) => setLevel(Number(e.target.value) as 1 | 2 | 3)}
            className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs"
          >
            <option value={1}>1-daraja (Oson)</option>
            <option value={2}>2-daraja (O‘rta)</option>
            <option value={3}>3-daraja (Klinik keys)</option>
          </select>
        </div>
        <textarea
          required
          rows={2}
          value={qText}
          onChange={(e) => setQText(e.target.value)}
          placeholder="Savol matni..."
          className="w-full p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs"
        />
        <div className="grid gap-2 sm:grid-cols-2 text-xs">
          <input required value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="A varianti" className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]" />
          <input required value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="B varianti" className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]" />
          <input required value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="C varianti" className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]" />
          <input required value={optD} onChange={(e) => setOptD(e.target.value)} placeholder="D varianti" className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 text-xs">
          <select
            value={correctIdx}
            onChange={(e) => setCorrectIdx(Number(e.target.value))}
            className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
          >
            <option value={0}>To‘g‘ri javob: A</option>
            <option value={1}>To‘g‘ri javob: B</option>
            <option value={2}>To‘g‘ri javob: C</option>
            <option value={3}>To‘g‘ri javob: D</option>
          </select>
          <input
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            placeholder="Qisqa ilmiy izoh..."
            className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
          />
        </div>
        {ugcNotice && <p className="text-xs text-cyan-400">{ugcNotice}</p>}
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold cursor-pointer"
        >
          Moderatsiyaga yuborish
        </button>
      </form>
    </AppShell>
  );
}
