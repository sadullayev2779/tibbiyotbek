import AppShell from '@/components/layout/AppShell';
import ArenaClient from '@/components/arena/ArenaClient';

export default function ArenaPage() {
  return (
    <AppShell>
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-extrabold text-cyan-400 mb-2">
          Bilim Arenasi: 1v1 Duel va Konsilium
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Real vaqt rejimida (Supabase Realtime) kursdoshlaringiz bilan bellashing yoki birgalikda muhokama qiling.
        </p>
      </div>
      <ArenaClient />
    </AppShell>
  );
}
