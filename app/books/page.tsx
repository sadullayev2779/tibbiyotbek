import MedicalQuoteCard from '@/components/ui/MedicalQuoteCard';
import BooksQuickGuide from '@/components/ui/BooksQuickGuide';
import BooksCountPill from '@/components/ui/BooksCountPill';
import BooksShortcutsModal from '@/components/ui/BooksShortcutsModal';
import NetworkStatusBanner from '@/components/ui/NetworkStatusBanner';
import ScrollToTopButton from '@/components/ui/ScrollToTopButton';
import BookRequestCard from '@/components/ui/BookRequestCard';
import PharmaTipBanner from '@/components/ui/PharmaTipBanner';
import ReadingStreakBadge from '@/components/ui/ReadingStreakBadge';
import BooksCloudSync from '@/components/ui/BooksCloudSync';
import BooksCommandPalette from '@/components/ui/BooksCommandPalette';
import Link from 'next/link';
import AppShell from '@/components/layout/AppShell';
import BookmarksList from '@/components/ui/BookmarksList';
import BooksCatalog, { type CatalogBook } from '@/components/ui/BooksCatalog';
import ReadingReminder from '@/components/ui/ReadingReminder';
import ReadingShelves from '@/components/ui/ReadingShelves';
import ReadingLogPanel from '@/components/ui/ReadingLogPanel';
import DailyReadingGoal from '@/components/ui/DailyReadingGoal';
import ReadingStatsStrip from '@/components/ui/ReadingStatsStrip';
import { createServerSupabase } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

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

  const books = (data ?? []) as CatalogBook[];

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

      <div className="mb-6 flex flex-wrap items-center gap-2 text-xs">
        <span className="text-[var(--text-muted)] mr-1">Tezkor vositalar:</span>
        <Link href="/farma/dori" className="px-3 py-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 font-semibold hover:bg-emerald-500/20">💊 Dorilar bazasi</Link>
        <Link href="/tools" className="px-3 py-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 font-semibold hover:bg-cyan-500/20">🧮 Doza kalkulyatori</Link>
        <Link href="/farma/ai" className="px-3 py-1.5 rounded-xl border border-violet-500/30 bg-violet-500/10 text-violet-400 font-semibold hover:bg-violet-500/20">🤖 AI Yordamchi</Link>
        <Link href="/semestr" className="px-3 py-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-400 font-semibold hover:bg-amber-500/20">📚 Semestr mavzulari</Link>
      </div>
      <ReadingStatsStrip />
      <DailyReadingGoal />

      {bookBookmarks.length > 0 && (
        <section className="mb-8">
          <h2 className="text-lg font-bold mb-3">🔖 Saqlangan kitob sahifalari</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {bookBookmarks.map((bm) => (
              <Link
                key={bm.bookId}
                href={`/books/${bm.bookId}?page=${bm.pageNumber}`}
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
          Hozircha kutubxonaga kitob yuklanmagan. Admin panel orqali qo‘shishingiz mumkin.
        </div>
      ) : (
        <><BooksCountPill count={(books || []).length} />
      <ReadingStreakBadge />
      <PharmaTipBanner />
      <BookRequestCard />
      <ScrollToTopButton />
      <NetworkStatusBanner />
      <BooksShortcutsModal />
      <BooksQuickGuide />
      <MedicalQuoteCard />
      <BooksCloudSync />
      <BooksCommandPalette books={(books || []).map((b: { id: string | number; title: string }) => ({ id: b.id, title: b.title }))} /><BooksCatalog books={books} /></>
      )}

      <BookmarksList />
      <ReadingReminder />
          <ReadingShelves />
          <ReadingLogPanel />
    </AppShell>
  );
}
