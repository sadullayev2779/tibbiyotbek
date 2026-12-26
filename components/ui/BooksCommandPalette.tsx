'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

type BookItem = {
  id: string | number;
  title: string;
};

const QUICK_LINKS = [
  { label: 'Dori ma’lumotnomasi', href: '/farma/dori', icon: '💊' },
  { label: 'Klinik kalkulyatorlar', href: '/tools', icon: '🧮' },
  { label: 'Tibbiyotbek AI', href: '/farma/ai', icon: '🤖' },
  { label: 'Xatolar tahlili', href: '/mistakes', icon: '🔁' },
  { label: 'Semestr rejasi', href: '/semestr', icon: '📅' },
];

export default function BooksCommandPalette({ books }: { books: BookItem[] }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const router = useRouter();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredBooks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return books.slice(0, 6);
    return books.filter((b) => b.title.toLowerCase().includes(q)).slice(0, 8);
  }, [books, query]);

  const filteredLinks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return QUICK_LINKS;
    return QUICK_LINKS.filter((l) => l.label.toLowerCase().includes(q));
  }, [query]);

  const go = (href: string) => {
    setOpen(false);
    setQuery('');
    router.push(href);
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-20 right-4 z-40 hidden sm:flex items-center gap-2 rounded-full border border-zinc-700/70 bg-zinc-900/90 px-3.5 py-2 text-xs text-zinc-200 shadow-lg backdrop-blur hover:border-emerald-500/60 hover:text-white transition"
        title="Tezkor qidiruv (Cmd+K / Ctrl+K)"
      >
        <span>🔎 Tezkor qidiruv</span>
        <kbd className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400">⌘K</kbd>
      </button>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-20 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-700 bg-zinc-900 text-zinc-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-zinc-800 px-4 py-3">
          <span className="text-zinc-400">🔎</span>
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Kitob yoki bo‘lim qidiring..."
            className="w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-400 hover:text-white"
          >
            ESC
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-2">
          {filteredBooks.length > 0 && (
            <div>
              <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                Kitoblar
              </div>
              {filteredBooks.map((book) => (
                <button
                  key={String(book.id)}
                  type="button"
                  onClick={() => go(`/books/${book.id}`)}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm hover:bg-zinc-800 transition"
                >
                  <span>📖</span>
                  <span className="truncate">{book.title}</span>
                </button>
              ))}
            </div>
          )}

          {filteredLinks.length > 0 && (
            <div>
              <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                Tezkor bo‘limlar
              </div>
              {filteredLinks.map((link) => (
                <button
                  key={link.href}
                  type="button"
                  onClick={() => go(link.href)}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm hover:bg-zinc-800 transition"
                >
                  <span>{link.icon}</span>
                  <span>{link.label}</span>
                </button>
              ))}
            </div>
          )}

          {filteredBooks.length === 0 && filteredLinks.length === 0 && (
            <div className="px-3 py-6 text-center text-xs text-zinc-400">
              Hech narsa topilmadi. Boshqa so‘z bilan urinib ko‘ring.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
