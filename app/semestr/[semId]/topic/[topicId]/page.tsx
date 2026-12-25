import Link from 'next/link';
import { notFound } from 'next/navigation';
import AppShell from '@/components/layout/AppShell';
import ReadingToolbar from '@/components/ui/ReadingToolbar';
import MarkdownView from '@/components/ui/MarkdownView';
import AudioPlayer from '@/components/audio/AudioPlayer';
import ModelViewer from '@/components/3d/ModelViewer';
import { createServerSupabase } from '@/lib/supabase/server';
import { toYouTubeEmbedUrl } from '@/lib/video';

export const dynamic = 'force-dynamic';

type VideoRow = {
  id: string;
  video_code: string;
  youtube_url: string;
  title: string;
  order_index: number;
};

type GuideRow = {
  id: string | number;
  content_md: string;
  comparison_json: Record<string, string>[];
  red_flags_json: string[];
  audio_url: string | null;
  model_3d_url: string | null;
  pubchem_cid: number | null;
  guide_videos?: VideoRow[];
};

export default async function TopicGuidePage({
  params,
}: {
  params: Promise<{ semId: string; topicId: string }>;
}) {
  const { semId, topicId } = await params;
  const supabase = await createServerSupabase();

  const { data: topic } = await supabase
    .from('topics')
    .select('id, title, description, order_index, semester_id')
    .eq('id', topicId)
    .single();

  if (!topic) notFound();

  const { data: guide } = await supabase
    .from('guides')
    .select('id, content_md, comparison_json, red_flags_json, audio_url, model_3d_url, pubchem_cid, guide_videos(id, video_code, youtube_url, title, order_index)')
    .eq('topic_id', topic.id)
    .maybeSingle();

  const g = guide as GuideRow | null;
  const comparisonRows = Array.isArray(g?.comparison_json) ? g.comparison_json : [];
  const comparisonCols = comparisonRows.length > 0 ? Object.keys(comparisonRows[0]) : [];
  const redFlags = Array.isArray(g?.red_flags_json) ? g.red_flags_json : [];
  const videos = [...(g?.guide_videos ?? [])].sort((a, b) => a.order_index - b.order_index);

  return (
    <AppShell>
      <div className="mb-6">
        <Link
          href={`/semestr`}
          className="text-xs text-[var(--text-muted)] hover:text-cyan-400 inline-block mb-3"
        >
          &larr; Semestrlar ro‘yxatiga qaytish
        </Link>
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-400 text-xs font-semibold">
            {topic.order_index}-mavzu
          </span>
          <span className="text-xs text-[var(--text-muted)]">Semestr #{semId}</span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl md:text-3xl font-extrabold">{topic.title}</h1>
          <Link
            href={`/semestr/${semId}/topic/${topicId}/test`}
            className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold"
          >
            📝 Mavzu testini topshirish
          </Link>
        </div>
        {topic.description && (
          <p className="text-sm text-[var(--text-muted)] mt-2">{topic.description}</p>
        )}
      </div>

      <div className="space-y-6">
        {/* Audio konspekt */}
        <AudioPlayer src={g?.audio_url ?? null} title={topic.title} />

        {/* Nazariy qo'llanma */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 md:p-8">
          {g?.content_md ? (
            <>
            <ReadingToolbar topicKey={`${semId}-${topicId}`} topicTitle={topic?.title || "Mavzu"} href={`/semestr/${semId}/topic/${topicId}`} />
            <div className="reading-body"><MarkdownView content={g.content_md} /></div>
          </>
          ) : (
            <p className="text-sm text-[var(--text-muted)]">
              Bu mavzu uchun nazariy qo‘llanma matni hali kiritilmagan.
            </p>
          )}
        </section>

        {/* Qizil bayroqlar (Red Flags) */}
        {redFlags.length > 0 && (
          <section className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 md:p-6">
            <h2 className="text-base font-bold text-red-400 mb-3">
              🚩 Qizil bayroqlar (Klinik ogohlantirishlar)
            </h2>
            <ul className="space-y-2 text-sm text-[var(--text-main)]">
              {redFlags.map((flag, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-red-400">•</span>
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Dori taqqoslash jadvali */}
        {comparisonRows.length > 0 && comparisonCols.length > 0 && (
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden">
            <div className="px-6 py-4 border-b border-[var(--border-subtle)]">
              <h2 className="text-base font-bold text-cyan-400">
                ⚖️ Dori vositalarini taqqoslash
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[var(--bg-elevated)] text-xs uppercase text-[var(--text-muted)]">
                  <tr>
                    {comparisonCols.map((col) => (
                      <th key={col} className="px-4 py-3 font-semibold">
                        {col.replace(/_/g, ' ')}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {comparisonRows.map((row, idx) => (
                    <tr key={idx}>
                      {comparisonCols.map((col) => (
                        <td key={col} className="px-4 py-3 text-[var(--text-main)]">
                          {row[col]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* 3D Molekula */}
        <ModelViewer
          pubchemCid={g?.pubchem_cid ?? null}
          modelUrl={g?.model_3d_url ?? null}
          title={topic.title}
        />

        {/* Videolar */}
        {videos.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-cyan-400">🎥 Mavzu videolari</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {videos.map((v) => {
                const embed = toYouTubeEmbedUrl(v.youtube_url);
                if (!embed) return null;
                return (
                  <div
                    key={v.id}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden"
                  >
                    <div className="aspect-video">
                      <iframe
                        src={embed}
                        title={v.title}
                        className="w-full h-full"
                        loading="lazy"
                        allow="encrypted-media; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                    <div className="p-3.5 flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold">{v.title}</span>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-400 font-mono">
                        {v.video_code}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
