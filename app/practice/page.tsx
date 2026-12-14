import AppShell from '@/components/layout/AppShell';
import CrosswordPlayer, { type ClueItem } from '@/components/practice/CrosswordPlayer';
import CaseSimulator, { type CaseStep } from '@/components/practice/CaseSimulator';
import { createServerSupabase } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function PracticePage() {
  const supabase = await createServerSupabase();

  const [{ data: crosswords }, { data: cases }] = await Promise.all([
    supabase.from('crosswords').select('id, title, grid_size, clues_json').order('created_at', { ascending: false }),
    supabase.from('clinical_cases').select('id, title, patient_summary, steps_json').order('created_at', { ascending: false }),
  ]);

  return (
    <AppShell>
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-extrabold text-cyan-400 mb-2">
          Amaliyot: Krossvordlar va Klinik Keyslar
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Terminologiyani krossvordlar orqali mustahkamlang va dinamik klinik vaziyatlarda qaror qabul qilishni mashq qiling.
        </p>
      </div>

      <div className="space-y-8">
        {(cases ?? []).map((c) => (
          <CaseSimulator
            key={c.id}
            title={c.title}
            patientSummary={c.patient_summary}
            steps={(c.steps_json as CaseStep[]) ?? []}
          />
        ))}

        {(crosswords ?? []).map((cw) => (
          <CrosswordPlayer
            key={cw.id}
            title={cw.title}
            gridSize={cw.grid_size}
            clues={(cw.clues_json as ClueItem[]) ?? []}
          />
        ))}
      </div>
    </AppShell>
  );
}
