'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type SearchResults = {
  topics: { id: string | number; title: string; semester_id: string | number }[];
  drugs: { id: string | number; name: string; pharmacological_group: string | null }[];
  books: { id: string | number; title: string; author: string | null }[];
};

export default function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResults>({ topics: [], drugs: [], books: [] });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!open || query.trim().length < 2) return;
    const t = setTimeout(async () => {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`);
      if (res.ok) {
        const json = await res.json();
        setResults(json);
      }
    }, 220);
    return () => clearTimeout(t);
  }, [query, open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 text-xs text-[var(--text-muted)] hover:border-cyan-500/50 cursor-pointer mb-4"
      >
        <span>🔍 Qidirish...</span>
        <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-card)] text-[10px] font-mono">⌘K</kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-20 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-2xl overflow-hidden"
          >
            <div className="p-3 border-b border-[var(--border-subtle)] flex items-center gap-2">
              <span className="text-sm">🔍</span>
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Mavzu, dori yoki kitob qidiring..."
                className="flex-1 bg-transparent text-sm outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-xs text-[var(--text-muted)] cursor-pointer"
              >
                Esc
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-3 space-y-3 text-xs">
              {query.trim().length < 2 ? (
                <p className="text-[var(--text-muted)] p-2">Kamida 2 ta harf kiriting...</p>
              ) : (
                <>
                  {results.topics.length > 0 && (
                    <div>
                      <div className="font-bold text-cyan-400 mb-1 px-2">📚 Mavzular</div>
                      {results.topics.map((t) => (
                        <Link
                          key={String(t.id)}
                          href={`/semestr/${t.semester_id}/topic/${t.id}`}
                          onClick={() => setOpen(false)}
                          className="block px-3 py-2 rounded-lg hover:bg-[var(--bg-elevated)]"
                        >
                          {t.title}
                        </Link>
                      ))}
                    </div>
                  )}
                  {results.drugs.length > 0 && (
                    <div>
                      <div className="font-bold text-cyan-400 mb-1 px-2">💊 Dorilar</div>
                      {results.drugs.map((d) => (
                        <Link
                          key={String(d.id)}
                          href="/farma/dori"
                          onClick={() => setOpen(false)}
                          className="block px-3 py-2 rounded-lg hover:bg-[var(--bg-elevated)]"
                        >
                          {d.name}{' '}
                          {d.pharmacological_group && (
                            <span className="text-[var(--text-muted)]">({d.pharmacological_group})</span>
                          )}
                        </Link>
                      ))}
                    </div>
                  )}
                  {results.books.length > 0 && (
                    <div>
                      <div className="font-bold text-cyan-400 mb-1 px-2">📖 Kitoblar</div>
                      {results.books.map((b) => (
                        <Link
                          key={String(b.id)}
                          href={`/books/${b.id}`}
                          onClick={() => setOpen(false)}
                          className="block px-3 py-2 rounded-lg hover:bg-[var(--bg-elevated)]"
                        >
                          {b.title}
                        </Link>
                      ))}
                    </div>
                  )}
                  {results.topics.length === 0 &&
                    results.drugs.length === 0 &&
                    results.books.length === 0 && (
                      <p className="text-[var(--text-muted)] p-2">Hech narsa topilmadi.</p>
                    )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
