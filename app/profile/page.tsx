import AppShell from '@/components/layout/AppShell';
import KnowledgeRadar from '@/components/profile/KnowledgeRadar';
import { createServerSupabase } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

type LeaderRow = {
  id: string;
  full_name: string;
  rating_elo: number;
  streak_days: number;
  course_year: number | null;
};

export default async function ProfilePage() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: leaders }, { data: topics }] = await Promise.all([
    supabase.rpc('get_leaderboard'),
    supabase.from('topics').select('id, title').order('order_index', { ascending: true }).limit(8),
  ]);

  let profile: { full_name: string; rating_elo: number; streak_days: number; role: string } | null = null;
  const progressMap = new Map<string, { best_score: number; is_mastered: boolean }>();

  if (user) {
    const [{ data: prof }, { data: prog }] = await Promise.all([
      supabase.from('profiles').select('full_name, rating_elo, streak_days, role').eq('id', user.id).single(),
      supabase.from('topic_progress').select('topic_id, best_score, is_mastered').eq('user_id', user.id),
    ]);
    profile = prof;
    for (const p of prog ?? []) {
      progressMap.set(String(p.topic_id), {
        best_score: p.best_score,
        is_mastered: p.is_mastered,
      });
    }
  }

  const radarItems = (topics ?? []).map((t) => ({
    label: t.title,
    score: progressMap.get(String(t.id))?.best_score ?? 0,
  }));

  const masteredCount = Array.from(progressMap.values()).filter((v) => v.is_mastered).length;

  return (
    <AppShell>
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-extrabold text-cyan-400 mb-2">
          Profil, Bilim Xaritasi va Reyting
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Elo reytingingiz, kunlik uzluksiz o‘qish seriyasi (Streak) va mavzular bo‘yicha o‘zlashtirish darajasi.
        </p>
      </div>

      {/* Statistika kartalari */}
      <div className="grid gap-4 sm:grid-cols-3 mb-8">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
          <div className="text-xs text-[var(--text-muted)] mb-1">Elo Reyting</div>
          <div className="text-3xl font-extrabold text-cyan-400">
            {profile?.rating_elo ?? 1000}
          </div>
          <div className="text-[11px] text-[var(--text-muted)] mt-1">
            {profile?.full_name || 'Mehmon talaba'}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
          <div className="text-xs text-[var(--text-muted)] mb-1">Kunlik Streak</div>
          <div className="text-3xl font-extrabold text-amber-400">
            🔥 {profile?.streak_days ?? 0} kun
          </div>
          <div className="text-[11px] text-[var(--text-muted)] mt-1">
            Har kuni kamida 1 ta test ishlang
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
          <div className="text-xs text-[var(--text-muted)] mb-1">O‘zlashtirilgan mavzular</div>
          <div className="text-3xl font-extrabold text-emerald-400">
            {masteredCount} / {(topics ?? []).length}
          </div>
          <div className="text-[11px] text-[var(--text-muted)] mt-1">
            Mastery Gate ≥ 80%
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <KnowledgeRadar items={radarItems} />

        {/* Top-20 Reyting jadvali */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
          <h2 className="text-base font-bold text-cyan-400 mb-4">🏆 Top-20 Talabalar Reytingi</h2>
          <div className="space-y-2">
            {((leaders as LeaderRow[]) ?? []).map((row, idx) => (
              <div
                key={row.id}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs ${
                  row.id === user?.id
                    ? 'bg-cyan-500/15 border border-cyan-500/40'
                    : 'bg-[var(--bg-elevated)]/40'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-6 text-center font-bold text-cyan-400">#{idx + 1}</span>
                  <span className="font-semibold">{row.full_name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-amber-400">🔥 {row.streak_days}</span>
                  <span className="font-mono font-bold text-cyan-400">{row.rating_elo} Elo</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
