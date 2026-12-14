'use client';

import { useEffect, useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { supabase } from '@/lib/supabase';

type UgcRow = {
  id: string;
  level: number;
  question_text: string;
  options_json: string[];
  correct_index: number;
  explanation: string;
  status: string;
};

type FlaggedRow = {
  id: string;
  level: number;
  question_text: string;
  needs_review: boolean;
};

type TopicRow = { id: string | number; title: string };

export default function ModerationPage() {
  const [allowed, setAllowed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [ugcList, setUgcList] = useState<UgcRow[]>([]);
  const [flagged, setFlagged] = useState<FlaggedRow[]>([]);
  const [topics, setTopics] = useState<TopicRow[]>([]);
  const [selectedTopic, setSelectedTopic] = useState('');
  const [bulkJson, setBulkJson] = useState(
    '[\n  {\n    "level": 1,\n    "question_text": "Namuna savol matni?",\n    "options_json": ["A", "B", "C", "D"],\n    "correct_index": 0,\n    "explanation": "Qisqa izoh"\n  }\n]'
  );
  const [notice, setNotice] = useState<string | null>(null);

  const loadData = async () => {
    const [{ data: ugc }, { data: flg }, { data: tps }] = await Promise.all([
      supabase.from('ugc_questions').select('*').eq('status', 'pending').order('created_at', { ascending: false }),
      supabase.from('questions').select('id, level, question_text, needs_review').eq('needs_review', true),
      supabase.from('topics').select('id, title').order('order_index', { ascending: true }),
    ]);
    setUgcList((ugc as UgcRow[]) ?? []);
    setFlagged((flg as FlaggedRow[]) ?? []);
    const tList = (tps as TopicRow[]) ?? [];
    setTopics(tList);
    if (tList[0]) setSelectedTopic((prev) => prev || String(tList[0].id));
  };

  useEffect(() => {
    let active = true;
    (async () => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) {
        if (active) setLoading(false);
        return;
      }
      const { data: prof } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', auth.user.id)
        .single();
      if (active && prof && ['admin', 'teacher'].includes(prof.role)) {
        setAllowed(true);
        await loadData();
      }
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const approveUgc = async (id: string) => {
    await supabase.rpc('approve_ugc_question', { p_ugc_id: id });
    await loadData();
  };

  const rejectUgc = async (id: string) => {
    await supabase.from('ugc_questions').update({ status: 'rejected' }).eq('id', id);
    await loadData();
  };

  const resolveFlagged = async (id: string) => {
    await supabase.from('questions').update({ needs_review: false }).eq('id', id);
    await loadData();
  };

  const importBulk = async () => {
    setNotice(null);
    try {
      const parsed = JSON.parse(bulkJson);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        setNotice('❌ JSON massiv bo‘lishi kerak.');
        return;
      }
      const rows = parsed.map((q) => ({
        topic_id: selectedTopic,
        level: Number(q.level) || 1,
        question_text: String(q.question_text),
        options_json: q.options_json,
        correct_index: Number(q.correct_index) || 0,
        explanation: String(q.explanation || ''),
      }));
      const { error } = await supabase.from('questions').insert(rows);
      if (error) setNotice(`❌ Xatolik: ${error.message}`);
      else setNotice(`✅ ${rows.length} ta savol bazaga yuklandi!`);
    } catch {
      setNotice('❌ JSON formatida sintaksis xatosi bor.');
    }
  };

  if (loading) {
    return (
      <AppShell>
        <div className="p-8 text-sm text-[var(--text-muted)]">Tekshirilmoqda...</div>
      </AppShell>
    );
  }

  if (!allowed) {
    return (
      <AppShell>
        <div className="p-8 rounded-2xl border border-red-500/30 bg-red-500/10 text-sm text-red-400">
          Bu sahifa faqat admin va o‘qituvchilar uchun.
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-extrabold text-cyan-400 mb-2">
          Moderatsiya va Ommaviy Savol Yuklash
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Talabalar taklif qilgan savollar, bahsli savollar va JSON orqali ommaviy import.
        </p>
      </div>

      <div className="space-y-8">
        {/* Bulk Import */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-4">
          <h2 className="text-base font-bold text-cyan-400">📥 Ommaviy savol yuklash (Bulk JSON)</h2>
          <select
            value={selectedTopic}
            onChange={(e) => setSelectedTopic(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs"
          >
            {topics.map((t) => (
              <option key={String(t.id)} value={String(t.id)}>
                {t.title}
              </option>
            ))}
          </select>
          <textarea
            rows={7}
            value={bulkJson}
            onChange={(e) => setBulkJson(e.target.value)}
            className="w-full p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-mono text-xs"
          />
          {notice && <p className="text-xs text-cyan-400">{notice}</p>}
          <button
            type="button"
            onClick={importBulk}
            className="px-5 py-2 rounded-xl bg-cyan-600 text-white text-xs font-semibold cursor-pointer"
          >
            Bazaga yuklash
          </button>
        </section>

        {/* Bahsli savollar */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3">
          <h2 className="text-base font-bold text-amber-400">
            🚩 Bahsli deb belgilangan savollar ({flagged.length})
          </h2>
          {flagged.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">Bahsli savollar yo‘q.</p>
          ) : (
            flagged.map((f) => (
              <div
                key={f.id}
                className="p-3.5 rounded-xl bg-[var(--bg-elevated)]/50 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <span>{f.question_text}</span>
                <button
                  type="button"
                  onClick={() => resolveFlagged(f.id)}
                  className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-semibold cursor-pointer"
                >
                  Tekshirildi
                </button>
              </div>
            ))
          )}
        </section>

        {/* UGC moderatsiya */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3">
          <h2 className="text-base font-bold text-cyan-400">
            ✍️ Talabalar taklif qilgan savollar ({ugcList.length})
          </h2>
          {ugcList.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">Kutilayotgan savollar yo‘q.</p>
          ) : (
            ugcList.map((u) => (
              <div
                key={u.id}
                className="p-4 rounded-xl bg-[var(--bg-elevated)]/50 space-y-2 text-xs"
              >
                <div className="font-semibold">{u.question_text}</div>
                <div className="text-[var(--text-muted)]">
                  Variantlar: {u.options_json.join(' | ')} (To‘g‘ri: #{u.correct_index + 1})
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => approveUgc(u.id)}
                    className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-semibold cursor-pointer"
                  >
                    Tasdiqlash
                  </button>
                  <button
                    type="button"
                    onClick={() => rejectUgc(u.id)}
                    className="px-3 py-1 rounded-lg bg-red-600 text-white font-semibold cursor-pointer"
                  >
                    Rad etish
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      </div>
    </AppShell>
  );
}
