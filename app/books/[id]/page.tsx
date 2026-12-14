import Link from 'next/link';
import { notFound } from 'next/navigation';
import AppShell from '@/components/layout/AppShell';
import PdfViewer from '@/components/pdf/PdfViewer';
import { createServerSupabase } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function BookReaderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerSupabase();

  const { data: book } = await supabase
    .from('books')
    .select('id, title, author')
    .eq('id', id)
    .single();

  if (!book) notFound();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let initialPage = 1;
  if (user) {
    const { data: bm } = await supabase
      .from('book_bookmarks')
      .select('page_number')
      .eq('user_id', user.id)
      .eq('book_id', book.id)
      .maybeSingle();
    if (bm?.page_number) initialPage = bm.page_number;
  }

  return (
    <AppShell>
      <div className="mb-4">
        <Link
          href="/books"
          className="text-xs text-[var(--text-muted)] hover:text-cyan-400 inline-block mb-2"
        >
          &larr; Kutubxonaga qaytish
        </Link>
        <h1 className="text-xl md:text-2xl font-bold">{book.title}</h1>
        {book.author && (
          <p className="text-xs text-[var(--text-muted)] mt-0.5">{book.author}</p>
        )}
      </div>

      <PdfViewer
        bookId={String(book.id)}
        bookTitle={book.title}
        initialPage={initialPage}
      />
    </AppShell>
  );
}
