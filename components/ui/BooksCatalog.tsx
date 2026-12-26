"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import BookProgressBadge from "@/components/ui/BookProgressBadge";
import BookRatingStars from "@/components/ui/BookRatingStars";

export interface CatalogBook {
  id: string | number;
  title: string;
  author: string | null;
  description: string | null;
}

export default function BooksCatalog({ books }: { books: CatalogBook[] }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"newest" | "title">("newest");
  const [view, setView] = useState<"grid" | "list">("grid");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? books.filter(
          (b) =>
            b.title.toLowerCase().includes(q) ||
            (b.author || "").toLowerCase().includes(q) ||
            (b.description || "").toLowerCase().includes(q)
        )
      : [...books];

    if (sort === "title") {
      list.sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [books, query, sort]);

  return (
    <div>
      {/* Qidiruv, saralash va Grid/List boshqaruvi */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="🔍 Kitob yoki muallif bo‘yicha qidirish..."
          className="flex-1 min-w-[220px] max-w-md px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-sm focus:outline-none focus:border-cyan-500"
        />

        <div className="flex items-center gap-2">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as "newest" | "title")}
            className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs focus:outline-none focus:border-cyan-500"
          >
            <option value="newest">Yangi qo‘shilgan</option>
            <option value="title">Alifbo (A–Z)</option>
          </select>

          <div className="flex rounded-xl border border-[var(--border-subtle)] overflow-hidden text-xs">
            <button
              type="button"
              onClick={() => setView("grid")}
              className={"px-3 py-2 cursor-pointer " + (view === "grid" ? "bg-cyan-600 text-white" : "bg-[var(--bg-card)]")}
              title="Kartochka ko‘rinishi"
            >
              ⊞
            </button>
            <button
              type="button"
              onClick={() => setView("list")}
              className={"px-3 py-2 cursor-pointer " + (view === "list" ? "bg-cyan-600 text-white" : "bg-[var(--bg-card)]")}
              title="Ro‘yxat ko‘rinishi"
            >
              ☰
            </button>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-center text-sm text-[var(--text-muted)]">
          Qidiruv bo‘yicha kitob topilmadi.{" "}
          <Link href="/farma/ai" className="text-cyan-400 font-semibold hover:underline">
            AI Yordamchidan so‘rash →
          </Link>{" "}
          yoki{" "}
          <Link href="/farma/dori" className="text-emerald-400 font-semibold hover:underline">
            Dorilar bazasini ko‘rish →
          </Link>
        </div>
      ) : view === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((book) => (
            <Link
              key={String(book.id)}
              href={`/books/${book.id}`}
              className="group p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-cyan-500/50 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="text-2xl">📖</div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-bold">YANGI</span>
                </div>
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
              <div>
                <BookRatingStars bookId={book.id} />
                <BookProgressBadge bookId={book.id} />
                <span className="text-xs font-semibold text-cyan-400 mt-3 inline-block">
                  O‘qish &rarr;
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((book) => (
            <Link
              key={String(book.id)}
              href={`/books/${book.id}`}
              className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-cyan-500/50 transition"
            >
              <div className="min-w-0 flex-1">
                <h2 className="font-bold text-sm truncate">{book.title}</h2>
                {book.author && <p className="text-xs text-cyan-400">{book.author}</p>}
              </div>
              <div className="w-40 shrink-0">
                <BookProgressBadge bookId={book.id} />
              </div>
              <span className="text-xs font-semibold text-cyan-400 shrink-0">O‘qish &rarr;</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
