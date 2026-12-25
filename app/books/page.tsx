import Link from 'next/link';
import AppShell from '@/components/layout/AppShell';
import BookmarksList from '@/components/ui/BookmarksList';
import { createServerSupabase } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

type BookRow = {
  id: string | number;
  title: string;
  author: string | null;
  description: string | null;
};

export default async function BooksPage() {
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from('books')
    .select('id, title, author, description')
    .eq('is_published', true)
    .order('id', { ascending: false });

  const books = (data ?? []) as BookRow[];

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
              <span className="text-xs font-semibold text-cyan-400 mt-4 inline-block">
                O‘qish &rarr;
              </span>
            </Link>
          ))}
        </div>
      )}
          <BookmarksList />
    </AppShell>
  );
}
