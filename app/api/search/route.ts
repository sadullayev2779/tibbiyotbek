import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') || '').trim();
  if (q.length < 2) {
    return NextResponse.json({ topics: [], drugs: [], books: [] });
  }

  const supabase = await createServerSupabase();
  const pattern = `%${q}%`;

  const [{ data: topics }, { data: drugs }, { data: books }] = await Promise.all([
    supabase.from('topics').select('id, title, semester_id').ilike('title', pattern).limit(5),
    supabase.from('drugs').select('id, name, pharmacological_group').ilike('name', pattern).limit(5),
    supabase.from('books').select('id, title, author').ilike('title', pattern).limit(5),
  ]);

  return NextResponse.json({
    topics: topics ?? [],
    drugs: drugs ?? [],
    books: books ?? [],
  });
}
