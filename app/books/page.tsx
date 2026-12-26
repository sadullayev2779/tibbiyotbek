import Link from 'next/link';
import AppShell from '@/components/layout/AppShell';
import BookmarksList from '@/components/ui/BookmarksList';
import BookProgressBadge from '@/components/ui/BookProgressBadge';
import ReadingReminder from '@/components/ui/ReadingReminder';
import { createServerSupabase } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

type BookRow = {
  id: string | number;
  title: string;
  author: string | null;
  description: string | null;
};

type BookBookmarkRow = {
  book_id: string | number;
  page_number: number;
};

export default async function BooksPage() {
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from('books')
    .select('id, title, author, description')
    .eq('is_published', true)
    .order('id', { ascending: false });

  const books = (data ?? []) as BookRow[];

  const { data: authData } = await supabase.auth.getUser();
  let bookBookmarks: { bookId: string; title: string; pageNumber: number }[] = [];

  if (authData.user) {
    const { data: bmData } = await supabase
      .from('book_bookmarks')
      .select('book_id, page_number')
      .eq('user_id', authData.user.id);

    const rows = (bmData ?? []) as BookBookmarkRow[];
    const bookMap = new Map(books.map((b) => [String(b.id), b.title]));
    bookBookmarks = rows
      .filter((r) => bookMap.has(String(r.book_id)))
      .map((r) => ({
        bookId: String(r.book_id),
        title: bookMap.get(String(r.book_id)) || 'Kitob',
        pageNumber: r.page_number,
      }));
  }

  return (
    <AppShell>
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-extrabold text-cyan-400 mb-2">
          Elektron Kutubxona
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Himoyalangan o‘quv qo‘llanmalar va darsliklar. O‘qish faqat platforma ichida amalga oshiriladi.
        </p>
      </div>

      {bookBookmarks.length > 0 && (
        <section className="mb-8">
          <h2 className="text-lg font-bold mb-3">🔖 Saqlangan kitob sahifalari</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {bookBookmarks.map((bm) => (
              <Link
                key={bm.bookId}
                href={`/books/${bm.bookId}`}
                className="flex items-center justify-between gap-3 p-4 rounded-2xl border border-cyan-500/30 bg-[var(--bg-card)] hover:border-cyan-400 transition"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-sm truncate">{bm.title}</div>
                  <div className="text-xs text-cyan-400 mt-0.5">{bm.pageNumber}-sahifa</div>
                </div>
                <span className="text-xs font-semibold text-cyan-400 shrink-0">
                  Davom etish &rarr;
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {books.length === 0 ? (
        <div className="p-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-center text-sm text-[var(--text-muted)]">
          Hozircha kutubxonaga kitob yuklanmagan. Admin panel yoki Storage orqali qo‘shishingiz mumkin.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => (
            <Link
              key={String(book.id)}
              href={`/books/${book.id}`}
              className="group p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-cyan-500/50 transition flex flex-col justify-between"
            >
              <div>
                <div className="text-2xl mb-3">📖</div>
                <h2 className="font-bold text-base group-hover:text-cyan-400 transition">
                  {book.title}
                </h2>
                {book.author && (
                  <p className="text-xs text-cyan-400 mt-1">{book.author}</p>
                )}
                {book.description && (
                  <p className="text-xs text-[var(--text-muted)] mt-2 line-clamp-3">
                    {book.description}
                  </p>
                )}
              </div>
              <BookProgressBadge bookId={book.id} />
              <span className="text-xs font-semibold text-cyan-400 mt-4 inline-block">
                O‘qish &rarr;
              </span>
            </Link>
          ))}
        </div>
      )}

      <BookmarksList />
          <ReadingReminder />
    </AppShell>
  );
}
