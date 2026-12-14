import Link from 'next/link';
import { notFound } from 'next/navigation';
import AppShell from '@/components/layout/AppShell';
import TestRunner from '@/components/test/TestRunner';
import { createServerSupabase } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function TopicTestPage({
  params,
}: {
  params: Promise<{ semId: string; topicId: string }>;
}) {
  const { semId, topicId } = await params;
  const supabase = await createServerSupabase();

  const { data: topic } = await supabase
    .from('topics')
    .select('id, title')
    .eq('id', topicId)
    .single();

  if (!topic) notFound();

  const backHref = `/semestr/${semId}/topic/${topicId}`;

  return (
    <AppShell>
      <div className="mb-5">
        <Link
          href={backHref}
          className="text-xs text-[var(--text-muted)] hover:text-cyan-400 inline-block mb-2"
        >
          &larr; Qo‘llanmaga qaytish
        </Link>
        <h1 className="text-2xl font-extrabold">{topic.title} — Test</h1>
      </div>

      <TestRunner
        topicId={String(topic.id)}
        topicTitle={topic.title}
        backHref={backHref}
      />
    </AppShell>
  );
}
