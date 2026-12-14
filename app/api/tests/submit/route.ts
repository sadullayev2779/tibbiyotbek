import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';

export async function POST(req: Request) {
  const supabase = await createServerSupabase();
  const body = await req.json().catch(() => null);
  const sessionId = body?.sessionId ? String(body.sessionId) : '';
  const answers = body?.answers && typeof body.answers === 'object' ? body.answers : {};

  if (!sessionId) {
    return NextResponse.json({ error: 'Sessiya ID topilmadi' }, { status: 400 });
  }

  const { data, error } = await supabase.rpc('grade_test_session', {
    p_session_id: sessionId,
    p_answers: answers,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(data);
}
