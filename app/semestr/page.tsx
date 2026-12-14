import Link from 'next/link';
import AppShell from '@/components/layout/AppShell';
import { createServerSupabase } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

type TopicRow = {
  id: string | number;
  order_index: number;
  title: string;
  slug: string;
  description: string;
};

type SemesterRow = {
  id: string | number;
  semester_no: number;
  title: string;
  description: string;
  topics: TopicRow[];
};

export default async function SemestersPage() {
  const supabase = await createServerSupabase();

  const { data } = await supabase
    .from('semesters')
    .select('id, semester_no, title, description, topics(id, order_index, title, slug, description)')
    .order('semester_no', { ascending: true });

  const semesters = ((data ?? []) as SemesterRow[]).map((s) => ({
    ...s,
    topics: [...(s.topics ?? [])].sort((a, b) => a.order_index - b.order_index),
  }));

  return (
    <AppShell>
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-extrabold text-cyan-400 mb-2">
          Semestrlar va O‘quv Mavzulari
        </h1>
        <p className="text-sm md:text-base text-[var(--text-muted)]">
          Bosqichma-bosqich farmakologiya dasturi: nazariy qo‘llanma, taqqoslash jadvallari, 3D molekulalar va Red Flags.
        </p>
      </div>

      {semesters.length === 0 ? (
        <div className="p-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-center text-sm text-[var(--text-muted)]">
          Hozircha semestrlar yuklanmagan.
        </div>
      ) : (
        <div className="space-y-8">
          {semesters.map((sem) => (
            <section
              key={String(sem.id)}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6"
            >
              <div className="mb-5">
                <span className="inline-block px-3 py-1 rounded-lg bg-cyan-500/15 text-cyan-400 text-xs font-semibold mb-2">
                  {sem.semester_no}-semestr
                </span>
                <h2 className="text-xl font-bold">{sem.title}</h2>
                {sem.description && (
                  <p className="text-sm text-[var(--text-muted)] mt-1">{sem.description}</p>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {sem.topics.map((topic) => (
                  <Link
                    key={String(topic.id)}
                    href={`/semestr/${sem.id}/topic/${topic.id}`}
                    className="group p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 hover:border-cyan-500/50 transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="text-xs font-semibold text-cyan-400 mb-1">
                        {topic.order_index}-mavzu
                      </div>
                      <h3 className="font-bold text-base group-hover:text-cyan-400 transition">
                        {topic.title}
                      </h3>
                      {topic.description && (
                        <p className="text-xs text-[var(--text-muted)] mt-1.5 line-clamp-2">
                          {topic.description}
                        </p>
                      )}
                    </div>
                    <span className="text-xs font-medium text-cyan-400 mt-3 inline-block">
                      Qo‘llanmani ochish &rarr;
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </AppShell>
  );
}
