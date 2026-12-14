import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';

export async function POST(req: Request) {
  const supabase = await createServerSupabase();
  const body = await req.json().catch(() => null);
  const topicId = body?.topicId ? String(body.topicId) : '';
  const mode = ['practice', 'mastery', 'diagnostic'].includes(body?.mode)
    ? body.mode
    : 'practice';
  const level = [1, 2, 3].includes(Number(body?.level)) ? Number(body.level) : 1;

  if (!topicId) {
    return NextResponse.json({ error: 'Mavzu ID ko‘rsatilmadi' }, { status: 400 });
  }

  const { data, error } = await supabase.rpc('start_test_session', {
    p_topic_id: topicId,
    p_mode: mode,
    p_level: level,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  }
  if (data?.error) {
    return NextResponse.json({ error: data.error }, { status: 404 });
  }

  return NextResponse.json(data);
}
