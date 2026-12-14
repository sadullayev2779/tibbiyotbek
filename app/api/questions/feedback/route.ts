import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';

export async function POST(req: Request) {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Avval tizimga kiring' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const questionId = body?.questionId ? String(body.questionId) : '';
  const vote = ['oson', 'togri', 'bahsli'].includes(body?.vote) ? body.vote : '';
  const comment = typeof body?.comment === 'string' ? body.comment.slice(0, 400) : '';

  if (!questionId || !vote) {
    return NextResponse.json({ error: 'Noto‘g‘ri ma’lumot' }, { status: 400 });
  }

  const { error } = await supabase.from('question_feedback').upsert(
    {
      question_id: questionId,
      user_id: user.id,
      vote,
      comment,
    },
    { onConflict: 'question_id,user_id' }
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
