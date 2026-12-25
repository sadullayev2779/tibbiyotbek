'use client';

import { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { supabase } from '@/lib/supabase';

pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

export default function PdfViewer({
  bookId,
  bookTitle,
  initialPage = 1,
}: {
  bookId: string;
  bookTitle: string;
  initialPage?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderTaskRef = useRef<{ cancel: () => void } | null>(null);

  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [pageNum, setPageNum] = useState(initialPage);
  const [numPages, setNumPages] = useState(0);
  const [scale, setScale] = useState(1.25);
  const [watermark, setWatermark] = useState('Tibbiyotbek AI');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    const blockKeys = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && ['s', 'p', 'u'].includes(e.key.toLowerCase())) {
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', blockKeys);
    return () => window.removeEventListener('keydown', blockKeys);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/books/${bookId}/signed-url`);
        const json = await res.json();
        if (!res.ok) {
          if (active) {
            setError(json.error || 'Kitobni yuklashda xatolik');
            setLoading(false);
          }
          return;
        }
        if (active && json.watermark) setWatermark(json.watermark);

        if (!res.ok || !json.url) throw new Error(json.error || "Xavfsiz havola olinmadi");
        const loadingTask = pdfjsLib.getDocument({ url: json.url, withCredentials: false });
        const doc = await loadingTask.promise;
        if (!active) return;
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        try {
          const params = new URLSearchParams(window.location.search);
          const qp = Number(params.get("page"));
          if (qp >= 1 && qp <= doc.numPages) {
            setPageNum(qp);
          } else {
            const raw = window.localStorage.getItem("tb_bookmarks") || "[]";
            const list = JSON.parse(raw) as { key: string; href?: string }[];
            const found = Array.isArray(list) ? list.find((b) => b.key === `book-${bookId}`) : undefined;
            const m = found?.href?.match(/page=(\d+)/);
            const saved = m ? Number(m[1]) : 0;
            if (saved >= 1 && saved <= doc.numPages) setPageNum(saved);
          }
        } catch {
          // ignore
        }
        setLoading(false);
      } catch (err) {
        if (active) {
          const msg = err instanceof Error ? err.message : '';
          setError(`PDF faylni ochib bo‘lmadi. Internet tezligi past yoki ulanish uzildi. ${msg}`.trim());
          setLoading(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [bookId]);

  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;
    let active = true;

    (async () => {
      try {
        renderTaskRef.current?.cancel();
        const page = await pdfDoc.getPage(pageNum);
        if (!active || !canvasRef.current) return;

        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.height = viewport.height;
        canvas.width = viewport.width;

        const task = page.render({ canvasContext: ctx, viewport, canvas });
        renderTaskRef.current = task;
        await task.promise;
      } catch {
        // Render bekor qilinganda e'tiborsiz qoldiramiz
      }
    })();

    return () => {
      active = false;
      renderTaskRef.current?.cancel();
    };
  }, [pdfDoc, pageNum, scale]);

  const saveBookmark = async () => {
    try {
      const key = `book-${bookId}-p${pageNum}`;
      const raw = window.localStorage.getItem("tb_bookmarks") || "[]";
      const list = JSON.parse(raw);
      const next = [
        { key, title: `Kitob #${bookId} — ${pageNum}-sahifa`, href: `/books/${bookId}?page=${pageNum}` },
        ...(Array.isArray(list) ? list.filter((b: { key: string }) => b.key !== key) : []),
      ];
      window.localStorage.setItem("tb_bookmarks", JSON.stringify(next));
      window.dispatchEvent(new Event("tb_bookmarks_updated"));
    } catch {
      // ignore storage errors
    }
    setSavedNotice(`${pageNum}-sahifa xatcho‘pga saqlandi`);
    setTimeout(() => setSavedNotice(null), 2500);

    try {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) return;
      await supabase.from("book_bookmarks").upsert(
        { user_id: auth.user.id, book_id: bookId, page_number: pageNum },
        { onConflict: "user_id,book_id" }
      );
    } catch {
      // ignore backend errors
    }
  };

  if (loading) {
    return (
      <div className="p-10 text-center text-sm text-[var(--text-muted)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
        Kitob xavfsiz kanal orqali yuklanmoqda...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center text-sm text-red-400 rounded-2xl border border-red-500/30 bg-red-500/10">
        {error}
      </div>
    );
  }

  return (
    <div
      onContextMenu={(e) => e.preventDefault()}
      className="select-none rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden"
    >
      {/* Boshqaruv paneli */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60">
        <div className="text-sm font-semibold truncate max-w-xs">{bookTitle}</div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={pageNum <= 1}
            onClick={() => setPageNum((p) => Math.max(1, p - 1))}
            className="px-3 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] text-xs disabled:opacity-40 cursor-pointer"
          >
            &larr; Oldingi
          </button>
          <span className="text-xs font-mono text-[var(--text-muted)]">
            {pageNum} / {numPages}
          </span>
          <button
            type="button"
            disabled={pageNum >= numPages}
            onClick={() => setPageNum((p) => Math.min(numPages, p + 1))}
            className="px-3 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] text-xs disabled:opacity-40 cursor-pointer"
          >
            Keyingi &rarr;
          </button>

          <div className="flex items-center gap-1 ml-2">
            <button
              type="button"
              onClick={() => setScale((s) => Math.max(0.75, +(s - 0.25).toFixed(2)))}
              className="px-2 py-1 rounded bg-[var(--bg-card)] border border-[var(--border-subtle)] text-xs cursor-pointer"
            >
              -
            </button>
            <span className="text-xs w-11 text-center">{Math.round(scale * 100)}%</span>
            <button
              type="button"
              onClick={() => setScale((s) => Math.min(2.25, +(s + 0.25).toFixed(2)))}
              className="px-2 py-1 rounded bg-[var(--bg-card)] border border-[var(--border-subtle)] text-xs cursor-pointer"
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={saveBookmark}
            className="px-3 py-1 rounded-lg bg-cyan-600 text-white text-xs font-medium hover:bg-cyan-500 cursor-pointer"
          >
            🔖 Saqlash
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="px-4 py-1.5 text-xs bg-cyan-500/15 text-cyan-400 text-center">
          {savedNotice}
        </div>
      )}

      {/* Canvas + Dinamik Watermark */}
      <div className="relative overflow-auto max-h-[78vh] flex justify-center p-4 bg-slate-950/40">
        <div className="relative inline-block shadow-2xl">
          <canvas ref={canvasRef} className="block rounded" />
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-around overflow-hidden opacity-20">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="-rotate-24 text-sm md:text-lg font-bold tracking-widest text-cyan-300 whitespace-nowrap"
              >
                {watermark}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
