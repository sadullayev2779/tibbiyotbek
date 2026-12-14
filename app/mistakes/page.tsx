'use client';

import { useEffect, useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { supabase } from '@/lib/supabase';

type MistakeItem = {
  mistake_id: string;
  question_id: string;
  box_level: number;
  wrong_count: number;
  next_review_at: string;
  question_text: string;
  options_json: string[];
};

type ReviewResult = {
  is_correct: boolean;
  correct_index: number;
  explanation: string;
  next_box: number;
  next_days: number;
};

export default function MistakesPage() {
  const [items, setItems] = useState<MistakeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState<Record<string, ReviewResult>>({});

  useEffect(() => {
    let active = true;
    (async () => {
      const { data } = await supabase.rpc('get_due_mistakes');
      if (active) {
        setItems((data as MistakeItem[]) ?? []);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const answerMistake = async (mistakeId: string, chosen: number) => {
    const res = await fetch('/api/mistakes/review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mistakeId, chosen }),
    });
    const json = await res.json();
    if (res.ok) {
      setReviews((prev) => ({ ...prev, [mistakeId]: json }));
    }
  };

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-extrabold text-cyan-400 mb-2">
          Xatolar banki (1–3–7 takrorlash)
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Testlarda xato qilingan savollar Leitner tizimi bo‘yicha 1, 3 va 7 kunlik intervallar bilan qayta mustahkamlanadi.
        </p>
      </div>

      {loading ? (
        <div className="p-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-sm text-[var(--text-muted)]">
          Yuklanmoqda...
        </div>
      ) : items.length === 0 ? (
        <div className="p-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-center text-sm text-[var(--text-muted)]">
          🎉 Hozircha xato qilingan savollar yo‘q. Testlarni ishlaganingizda xatolar avtomatik shu yerga tushadi.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const rev = reviews[item.mistake_id];
            return (
              <div
                key={item.mistake_id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 font-semibold">
                    Quti #{item.box_level} • {item.wrong_count} marta xato
                  </span>
                  <span className="text-[var(--text-muted)]">
                    Keyingi takrorlash: {new Date(item.next_review_at).toLocaleDateString('uz-UZ')}
                  </span>
                </div>

                <p className="text-sm font-semibold">{item.question_text}</p>

                <div className="space-y-2">
                  {item.options_json.map((opt, oi) => (
                    <button
                      key={oi}
                      type="button"
                      disabled={Boolean(rev)}
                      onClick={() => answerMistake(item.mistake_id, oi)}
                      className={`w-full text-left px-4 py-2 rounded-xl border text-xs transition cursor-pointer ${
                        rev
                          ? oi === rev.correct_index
                            ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300 font-semibold'
                            : 'border-[var(--border-subtle)] opacity-60'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 hover:border-cyan-500/50'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>

                {rev && (
                  <div
                    className={`p-3 rounded-xl text-xs ${
                      rev.is_correct
                        ? 'bg-emerald-500/10 text-emerald-300'
                        : 'bg-red-500/10 text-red-300'
                    }`}
                  >
                    <div className="font-semibold mb-1">
                      {rev.is_correct
                        ? `✅ To‘g‘ri! Quti #${rev.next_box} ga o‘tdi (+${rev.next_days} kun).`
                        : '❌ Noto‘g‘ri. 1-qutiga qaytarildi (+1 kun).'}
                    </div>
                    {rev.explanation && <p className="text-[var(--text-muted)]">{rev.explanation}</p>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
