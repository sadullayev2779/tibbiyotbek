import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createServerSupabase();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: 'Avval tizimga kiring' }, { status: 401 });
  }

  const { data: book, error: bookError } = await supabase
    .from('books')
    .select('id, title, file_path')
    .eq('id', id)
    .single();

  if (bookError || !book?.file_path) {
    return NextResponse.json({ error: 'Kitob topilmadi' }, { status: 404 });
  }

  const { data: signed, error: signError } = await supabase.storage
    .from('books')
    .createSignedUrl(book.file_path, 60);

  if (signError || !signed?.signedUrl) {
    return NextResponse.json(
      { error: 'Xavfsiz havola yaratib bo‘lmadi' },
      { status: 500 }
    );
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user.id)
    .single();

  const watermark = `${profile?.full_name || user.email || 'Talaba'} • ${user.id.slice(0, 8)}`;

  return NextResponse.json({
    url: signed.signedUrl,
    watermark,
    expiresIn: 60,
  });
}
