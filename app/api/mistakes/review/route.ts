import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';

export async function POST(req: Request) {
  const supabase = await createServerSupabase();
  const body = await req.json().catch(() => null);
  const mistakeId = body?.mistakeId ? String(body.mistakeId) : '';
  const chosen = Number(body?.chosen);

  if (!mistakeId || Number.isNaN(chosen)) {
    return NextResponse.json({ error: 'Ma’lumotlar to‘liq emas' }, { status: 400 });
  }

  const { data, error } = await supabase.rpc('review_mistake_item', {
    p_mistake_id: mistakeId,
    p_chosen: chosen,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(data);
}
