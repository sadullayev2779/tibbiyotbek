'use client';
import FocusAmbience from '@/components/pdf/FocusAmbience';
import SessionTimerBadge from '@/components/pdf/SessionTimerBadge';
import PrintPageButton from '@/components/pdf/PrintPageButton';
import ShareBookButton from '@/components/pdf/ShareBookButton';
import EyeComfortTip from '@/components/pdf/EyeComfortTip';

import { useCallback, useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { createClient } from '@/lib/supabase/client';
import MarkdownView from '@/components/ui/MarkdownView';
import StudyToolsBar from '@/components/pdf/StudyToolsBar';
import QuickPharmaDock from '@/components/pdf/QuickPharmaDock';
import PageNoteBox from '@/components/pdf/PageNoteBox';
import PageStatusBar from '@/components/pdf/PageStatusBar';
import SearchInBook from '@/components/pdf/SearchInBook';
import OutlinePanel from '@/components/pdf/OutlinePanel';
import BookFlagsPanel from '@/components/pdf/BookFlagsPanel';
import BookNotesExport from '@/components/pdf/BookNotesExport';
import PageExtrasBox from '@/components/pdf/PageExtrasBox';
import StudyHubPanel from '@/components/pdf/StudyHubPanel';

pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

type ReadPreset = 'day' | 'sepia' | 'night' | 'contrast';

const PRESET_FILTER: Record<ReadPreset, string> = {
  day: 'none',
  sepia: 'sepia(0.32) contrast(0.97) brightness(0.96)',
  night: 'invert(0.88) hue-rotate(180deg) contrast(0.95)',
  contrast: 'contrast(1.22) saturate(1.1)',
};

const PRESET_LABELS: Record<ReadPreset, string> = {
  day: '☀️ Kun',
  sepia: '📜 Kitob',
  night: '🌙 Tun',
  contrast: '◐ Kontrast',
};

export default function PdfViewer({
  bookId,
  bookTitle: title,
  initialPage = 1,
}: {
  bookId: string | number;
  bookTitle: string;
  initialPage?: number;
}) {
  const supabase = createClient();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawCanvasRef = useRef<HTMLCanvasElement>(null);
  const renderTaskRef = useRef<{ cancel: () => void } | null>(null);

  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [pageNum, setPageNum] = useState(initialPage);
  const [pageInput, setPageInput] = useState(String(initialPage));
  const [numPages, setNumPages] = useState(0);
  const [scale, setScale] = useState(1.25);
  const [rotation, setRotation] = useState(0);
  const [preset, setPreset] = useState<ReadPreset>(() => {
    if (typeof window === 'undefined') return 'day';
    const saved = window.localStorage.getItem('tb_pdf_preset') as ReadPreset | null;
    return saved && saved in PRESET_FILTER ? saved : 'day';
  });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [watermark, setWatermark] = useState('Tibbiyotbek AI');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [aiPanelOpen, setAiPanelOpen] = useState(false);
  const [aiLang, setAiLang] = useState<"uz" | "ru" | "en">("uz");
  const [aiMode, setAiMode] = useState<"translate" | "explain" | "quiz" | "summary" | "simple" | "mnemonic" | "side_effects" | "terms" | "mechanism" | "case" | "flashcards" | "professor" | "interactions" | "trilingual" | "cheatsheet">("translate");
  const [aiFont, setAiFont] = useState<"sans" | "serif" | "mono">(() => {
    if (typeof window === "undefined") return "sans";
    const f = window.localStorage.getItem("tb_ai_font") as "sans" | "serif" | "mono" | null;
    return f && ["sans", "serif", "mono"].includes(f) ? f : "sans";
  });
  const [aiFontSize, setAiFontSize] = useState<number>(() => {
    if (typeof window === "undefined") return 14;
    const n = Number(window.localStorage.getItem("tb_ai_font_size"));
    return n >= 12 && n <= 22 ? n : 14;
  });
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [pageHistory, setPageHistory] = useState<number[]>([]);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [brightness, setBrightness] = useState(100);
  const [aiRating, setAiRating] = useState<"" | "up" | "down">("");
  const [shareCopied, setShareCopied] = useState(false);
  const [rulerOn, setRulerOn] = useState(false);
  const [rulerY, setRulerY] = useState(200);
  const [dataSaver, setDataSaver] = useState(false);
  const [autoScroll, setAutoScroll] = useState(false);
  const [outlineOpen, setOutlineOpen] = useState(false);
  const [flagsOpen, setFlagsOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [bionicOn, setBionicOn] = useState(false);
  const [aiLineHeight, setAiLineHeight] = useState<1.5 | 1.8 | 2.1>(1.8);
  const [gridJumpOpen, setGridJumpOpen] = useState(false);
  const [loupeOn, setLoupeOn] = useState(false);
  const [drawMode, setDrawMode] = useState(false);
  const [drawColor, setDrawColor] = useState("rgba(250, 204, 21, 0.45)");
  const isDrawingRef = useRef(false);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const onOffline = () => setIsOffline(true);
    const onOnline = () => setIsOffline(false);
    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);
    return () => {
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", onOnline);
    };
  }, []);

  // Ikki tabni sinxronlash
  useEffect(() => {
    const key = `tb_last_page_${bookId}`;
    const onStorage = (e: StorageEvent) => {
      if (e.key === key && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as { page?: number };
          if (parsed.page && parsed.page >= 1 && parsed.page <= (numPages || 99999)) {
            setPageNum(parsed.page);
            setPageInput(String(parsed.page));
          }
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [bookId, numPages]);
  const [sessionGoal, setSessionGoal] = useState(() => {
    if (typeof window === "undefined") return "";
    try {
      return window.localStorage.getItem(`tb_session_goal_${bookId}`) || "";
    } catch {
      return "";
    }
  });
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!autoScroll) return;
    const id = window.setInterval(() => {
      scrollAreaRef.current?.scrollBy({ top: 1, behavior: "auto" });
    }, 45);
    return () => window.clearInterval(id);
  }, [autoScroll]);
  const touchStartX = useRef<number | null>(null);

  const stopAloud = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const readAloud = useCallback(async (rate = 1) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || !pdfDoc) return;
    stopAloud();
    try {
      const page = await pdfDoc.getPage(pageNum);
      const content = await page.getTextContent();
      const text = content.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      if (!text) return;
      const utter = new SpeechSynthesisUtterance(text.slice(0, 4000));
      utter.rate = rate;
      utter.onend = () => setIsSpeaking(false);
      utter.onerror = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utter);
    } catch {
      setIsSpeaking(false);
    }
  }, [pageNum, pdfDoc, stopAloud]);

  const changeAiFont = (f: "sans" | "serif" | "mono") => {
    setAiFont(f);
    try { window.localStorage.setItem("tb_ai_font", f); } catch {}
  };
  const changeAiFontSize = (delta: number) => {
    setAiFontSize((prev) => {
      const next = Math.min(22, Math.max(12, prev + delta));
      try { window.localStorage.setItem("tb_ai_font_size", String(next)); } catch {}
      return next;
    });
  };
  const [aiLoading, setAiLoading] = useState(false);
  const [aiText, setAiText] = useState("");
  const [aiError, setAiError] = useState<string | null>(null);

  const runAiOnPage = useCallback(
    async (mode: "translate" | "explain" | "quiz" | "summary" | "simple" | "mnemonic" | "side_effects" | "terms" | "mechanism" | "case" | "flashcards" | "professor" | "interactions" | "trilingual" | "cheatsheet", lang: "uz" | "ru" | "en" = aiLang) => {
      if (!pdfDoc) return;
      setAiMode(mode);
      setAiLang(lang);
      setAiPanelOpen(true);
      setAiLoading(true);
      setAiError(null);
      setAiText("");
      try {
        const page = await pdfDoc.getPage(pageNum);
        const content = await page.getTextContent();
        const rawText = content.items
          .map((item) => ("str" in item ? item.str : ""))
          .join(" ")
          .replace(/\s+/g, " ")
          .trim();

        const res = await fetch("/api/books/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: rawText, lang, mode, bookId, pageNum }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Xatolik yuz berdi");
        setAiText(json.result || "");
      } catch (err) {
        setAiError(err instanceof Error ? err.message : "AI bilan bog‘lanishda xato");
      } finally {
        setAiLoading(false);
      }
    },
    [aiLang, bookId, pageNum, pdfDoc]
  );

  // Sahifa o‘zgarganda input va oxirgi o‘qilgan joyni yangilash
  useEffect(() => {
    if (numPages > 0) {
      try {
        window.localStorage.setItem(
          `tb_last_page_${bookId}`,
          JSON.stringify({ page: pageNum, total: numPages, title, updatedAt: Date.now() })
        );
      } catch {
        // ignore
      }
    }
  }, [pageNum, numPages, bookId, title]);

  // Presetni saqlash
  const changePreset = (next: ReadPreset) => {
    setPreset(next);
    try {
      window.localStorage.setItem('tb_pdf_preset', next);
    } catch {
      // ignore
    }
  };

  // PDF ni yuklash
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`/api/books/${bookId}/signed-url`);
        const json = await res.json();
        if (!active) return;
        if (!res.ok || !json.url) throw new Error(json.error || 'Xavfsiz havola olinmadi');
        if (json.watermark) setWatermark(json.watermark);

        const loadingTask = pdfjsLib.getDocument({ url: json.url, withCredentials: false });
        const doc = await loadingTask.promise;
        if (!active) return;
        setPdfDoc(doc);
        setNumPages(doc.numPages);

        // URL ?page= > oxirgi o‘qilgan sahifa > initialPage
        let target = initialPage;
        try {
          const params = new URLSearchParams(window.location.search);
          const qp = Number(params.get('page'));
          if (qp >= 1 && qp <= doc.numPages) {
            target = qp;
          } else {
            const rawLast = window.localStorage.getItem(`tb_last_page_${bookId}`);
            if (rawLast) {
              const parsed = JSON.parse(rawLast) as { page?: number };
              if (parsed.page && parsed.page >= 1 && parsed.page <= doc.numPages) {
                target = parsed.page;
              }
            }
          }
        } catch {
          // ignore
        }
        setPageNum(target);
        setPageInput(String(target));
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
  }, [bookId, initialPage]);

  // Sahifani canvasga chizish
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;
    let active = true;
    (async () => {
      try {
        renderTaskRef.current?.cancel();
        const page = await pdfDoc.getPage(pageNum);
        if (!active || !canvasRef.current) return;
        const viewport = page.getViewport({ scale, rotation });
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        if (drawCanvasRef.current) {
          drawCanvasRef.current.width = viewport.width;
          drawCanvasRef.current.height = viewport.height;
        }
        const task = page.render({ canvasContext: ctx, viewport, canvas });
        renderTaskRef.current = task;
        await task.promise;
        // Prefetch next & prev pages
        if (active) {
          if (pageNum + 1 <= pdfDoc.numPages) pdfDoc.getPage(pageNum + 1).catch(() => {});
          if (pageNum - 1 >= 1) pdfDoc.getPage(pageNum - 1).catch(() => {});
        }
      } catch {
        // Render bekor qilinganda e'tiborsiz qoldiramiz
      }
    })();
    return () => {
      active = false;
      renderTaskRef.current?.cancel();
    };
  }, [pdfDoc, pageNum, scale, rotation]);

  const goToPage = useCallback(
    (p: number) => {
      if (numPages <= 0) return;
      const clamped = Math.min(numPages, Math.max(1, Math.round(p)));
      if (clamped !== pageNum) {
        setPageHistory((h) => [pageNum, ...h].slice(0, 15));
      }
      setPageNum(clamped);
      setPageInput(String(clamped));
    },
    [numPages, pageNum]
  );

  const saveBookmark = useCallback(async () => {
    try {
      const key = `book-${bookId}-p${pageNum}`;
      const raw = window.localStorage.getItem('tb_bookmarks') || '[]';
      const list = JSON.parse(raw);
      const next = [
        {
          key,
          title: `${title} — ${pageNum}-sahifa`,
          href: `/books/${bookId}?page=${pageNum}`,
        },
        ...(Array.isArray(list) ? list.filter((b: { key: string }) => b.key !== key) : []),
      ];
      window.localStorage.setItem('tb_bookmarks', JSON.stringify(next));
      window.dispatchEvent(new Event('tb_bookmarks_updated'));
    } catch {
      // ignore storage errors
    }
    setSavedNotice(`${pageNum}-sahifa xatcho‘pga saqlandi`);
    setTimeout(() => setSavedNotice(null), 2500);

    try {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) return;
      await supabase.from('book_bookmarks').upsert(
        { user_id: auth.user.id, book_id: bookId, page_number: pageNum },
        { onConflict: 'user_id,book_id' }
      );
    } catch {
      // ignore backend errors
    }
  }, [bookId, pageNum, supabase, title]);

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // Klaviatura boshqaruvi (←/→, +/-, F, B)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') goToPage(pageNum + 1);
      else if (e.key === 'ArrowLeft') goToPage(pageNum - 1);
      else if (e.key === '+' || e.key === '=') setScale((s) => Math.min(2.25, +(s + 0.15).toFixed(2)));
      else if (e.key === '-') setScale((s) => Math.max(0.6, +(s - 0.15).toFixed(2)));
      else if (e.key.toLowerCase() === 'f') toggleFullscreen();
      else if (e.key.toLowerCase() === 'b') saveBookmark();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goToPage, pageNum, saveBookmark, toggleFullscreen]);

  const progress = numPages > 0 ? Math.round((pageNum / numPages) * 100) : 0;

  if (loading) {
    return (
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-12 text-center">
        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
        <p className="text-sm text-[var(--text-muted)]">Kitob xavfsiz yuklanmoqda…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center">
        <p className="text-sm text-red-400 font-semibold mb-2">🤖 AI Yordamchi: Kitobni ochishda muammo</p>
        <p className="text-xs text-[var(--text-muted)] mb-3">{error}</p>
        <div className="text-left max-w-md mx-auto text-xs bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-3 space-y-1 text-[var(--text-muted)]">
          <p>1. Internet ulanishingizni tekshiring va sahifani yangilang.</p>
          <p>2. Brauzerda xavfsiz havola muddati tugagan bo‘lishi mumkin — qayta urinish yangi havola oladi.</p>
          <p>3. Muammo davom etsa, fayl hajmi katta bo‘lgani uchun bir oz kuting.</p>
        </div>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 rounded-xl bg-cyan-600 text-white text-xs font-semibold hover:bg-cyan-500 transition cursor-pointer"
        >
          Qayta urinish
        </button>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="pdf-reader-shell rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden shadow-lg print:hidden"
    >
      {/* Yuqori progress bar */}
      <div className="h-1 w-full bg-black/10">
        <div
          className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Zamonaviy asboblar paneli */}
      <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-card)]/90 backdrop-blur-md">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-bold text-sm truncate max-w-[180px] sm:max-w-[260px]" title={title}>
            {title}
          </span>
          <span className="hidden sm:inline-block text-[11px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 font-semibold">
            {progress}%
          </span>
        </div>

        {/* Sahifa navigatsiyasi */}
        <div className="flex items-center gap-1.5">
          {pageHistory.length > 0 && (
            <button
              type="button"
              onClick={() => {
                const [prev, ...rest] = pageHistory;
                setPageHistory(rest);
                setPageNum(prev);
                setPageInput(String(prev));
              }}
              className="px-2 py-1 rounded-lg bg-[var(--bg-surface)] border border-amber-500/40 text-amber-400 text-xs hover:bg-amber-500/10 transition cursor-pointer"
              title="Avvalgi ko‘rilgan sahifaga qaytish"
            >
              ↩
            </button>
          )}
          <button
            type="button"
            onClick={() => setOutlineOpen((v) => !v)}
            className={"px-2.5 py-1 rounded-lg border text-xs transition cursor-pointer " + (outlineOpen ? "border-cyan-500 bg-cyan-500/15 text-cyan-400" : "bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-cyan-500/50")}
            title="Mundarija"
          >
            📑
          </button>
          <button
            type="button"
            onClick={() => setFlagsOpen((v) => !v)}
            className={"px-2.5 py-1 rounded-lg border text-xs transition cursor-pointer " + (flagsOpen ? "border-amber-500 bg-amber-500/15 text-amber-400" : "bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-cyan-500/50")}
            title="Belgilangan sahifalar"
          >
            🏷
          </button>
          <button
            type="button"
            onClick={() => setGridJumpOpen((v) => !v)}
            className={"px-2.5 py-1 rounded-lg border text-xs transition cursor-pointer " + (gridJumpOpen ? "border-cyan-500 bg-cyan-500/15 text-cyan-400" : "bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-cyan-500/50")}
            title="Tez sahifa tanlash (Grid)"
          >
            ▦
          </button>
          <button
            type="button"
            disabled={pageNum <= 1}
            onClick={() => goToPage(pageNum - 1)}
            className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs hover:border-cyan-500/50 disabled:opacity-40 transition cursor-pointer"
            title="Oldingi sahifa (←)"
          >
            &larr;
          </button>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const n = Number(pageInput);
              if (Number.isFinite(n)) goToPage(n);
            }}
            className="flex items-center gap-1"
          >
            <input
              type="number"
              min={1}
              max={numPages || 1}
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              onBlur={() => {
                const n = Number(pageInput);
                if (Number.isFinite(n)) goToPage(n);
                else setPageInput(String(pageNum));
              }}
              className="w-14 px-2 py-1 text-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-mono focus:outline-none focus:border-cyan-500"
              aria-label="Sahifa raqami"
            />
            <span className="text-xs font-mono text-[var(--text-muted)]">/ {numPages}</span>
          </form>
          <button
            type="button"
            disabled={pageNum >= numPages}
            onClick={() => goToPage(pageNum + 1)}
            className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs hover:border-cyan-500/50 disabled:opacity-40 transition cursor-pointer"
            title="Keyingi sahifa (→)"
          >
            &rarr;
          </button>
        </div>

        {/* Masshtab, O‘qish rejimi, Fullscreen va Saqlash */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="hidden md:flex items-center rounded-lg border border-[var(--border-subtle)] p-0.5 bg-[var(--bg-surface)]">
            {(['day', 'sepia', 'night', 'contrast'] as ReadPreset[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => changePreset(p)}
                className={
                  'px-2 py-1 rounded-md text-[11px] font-medium transition cursor-pointer ' +
                  (preset === p
                    ? 'bg-cyan-600 text-white shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]')
                }
              >
                {PRESET_LABELS[p]}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setScale((s) => Math.max(0.6, +(s - 0.15).toFixed(2)))}
              className="px-2 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs cursor-pointer"
              title="Kichraytirish (-)"
            >
              −
            </button>
            <button type="button" onClick={() => setScale(1.0)} className="text-[11px] font-mono w-11 text-center hover:text-cyan-400 cursor-pointer" title="Fit 100%">{Math.round(scale * 100)}%</button>
            <button
              type="button"
              onClick={() => setScale((s) => Math.min(2.25, +(s + 0.15).toFixed(2)))}
              className="px-2 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs cursor-pointer"
              title="Kattalashtirish (+)"
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={() => setRotation((r) => (r + 90) % 360)}
            className="px-2 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs hover:border-cyan-500/50 transition cursor-pointer"
            title="Sahifani 90° burish"
          >
            ↻
          </button>
          <button
            type="button"
            onClick={() => setShowShortcuts((v) => !v)}
            className="hidden sm:inline-block px-2 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-bold hover:border-cyan-500/50 transition cursor-pointer"
            title="Klaviatura tugmalari (?)"
          >
            ?
          </button>
          <button
            type="button"
            onClick={() => {
              const c = canvasRef.current;
              if (!c) return;
              const a = document.createElement("a");
              a.href = c.toDataURL("image/png");
              a.download = `${title.toLowerCase().replace(/\s+/g, "-")}-p${pageNum}.png`;
              a.click();
            }}
            className="px-2 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs hover:border-cyan-500/50 transition cursor-pointer"
            title="Sahifani rasm (PNG) sifatida saqlash"
          >
            📸
          </button>
          <button
            type="button"
            onClick={() => setDrawMode((v) => !v)}
            className={"px-2 py-1 rounded-lg border text-xs transition cursor-pointer " + (drawMode ? "border-yellow-400 bg-yellow-400/20 text-yellow-300" : "bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-cyan-500/50")}
            title="Chizish / Marker (Draw)"
          >
            🖍
          </button>
          {drawMode && (
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => setDrawColor("rgba(250, 204, 21, 0.45)")} className="w-4 h-4 rounded-full bg-yellow-400 border border-white/40 cursor-pointer" title="Sariq marker" />
              <button type="button" onClick={() => setDrawColor("rgba(52, 211, 153, 0.45)")} className="w-4 h-4 rounded-full bg-emerald-400 border border-white/40 cursor-pointer" title="Yashil marker" />
              <button type="button" onClick={() => setDrawColor("rgba(248, 113, 113, 0.45)")} className="w-4 h-4 rounded-full bg-rose-400 border border-white/40 cursor-pointer" title="Qizil marker" />
              <button
                type="button"
                onClick={() => {
                  const dc = drawCanvasRef.current;
                  const ctx = dc?.getContext("2d");
                  if (dc && ctx) ctx.clearRect(0, 0, dc.width, dc.height);
                }}
                className="px-1.5 py-0.5 rounded border border-red-500/30 text-red-400 text-[10px] cursor-pointer"
                title="Tozalash"
              >
                Toza
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              setLoupeOn((v) => {
                const next = !v;
                setScale(next ? 1.8 : 1.25);
                return next;
              });
            }}
            className={"px-2 py-1 rounded-lg border text-xs transition cursor-pointer " + (loupeOn ? "border-cyan-500 bg-cyan-500/15 text-cyan-400" : "bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-cyan-500/50")}
            title="Lupa (Zoom 180%)"
          >
            🔎
          </button>
          <button
            type="button"
            onClick={() => setRulerOn((v) => !v)}
            className={"px-2 py-1 rounded-lg border text-xs transition cursor-pointer " + (rulerOn ? "border-amber-500 bg-amber-500/15 text-amber-400" : "bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-cyan-500/50")}
            title="Fokus chizig‘i (Reading Ruler)"
          >
            📏
          </button>
          <button
            type="button"
            onClick={() => {
              setDataSaver((v) => {
                const next = !v;
                if (next) setScale(0.95);
                else setScale(1.25);
                return next;
              });
            }}
            className={"px-2 py-1 rounded-lg border text-xs transition cursor-pointer " + (dataSaver ? "border-emerald-500 bg-emerald-500/15 text-emerald-400" : "bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-cyan-500/50")}
            title="Kam internet rejimi (Data Saver)"
          >
            ⚡
          </button>
          <button
            type="button"
            onClick={() => setAutoScroll((v) => !v)}
            className={"px-2 py-1 rounded-lg border text-xs transition cursor-pointer " + (autoScroll ? "border-cyan-500 bg-cyan-500/15 text-cyan-400" : "bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-cyan-500/50")}
            title="Avtomatik pastga aylantirish (Auto-scroll)"
          >
            {autoScroll ? "⏸" : "⏬"}
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs hover:border-cyan-500/50 transition cursor-pointer"
            title="To‘liq ekran (F)"
          >
            {isFullscreen ? '⤢ Chiqish' : '⛶'}
          </button>

          <button
            type="button"
            onClick={() => runAiOnPage("translate")}
            className="px-2.5 py-1 rounded-lg bg-emerald-600/90 text-white text-xs font-semibold hover:bg-emerald-500 active:scale-95 transition cursor-pointer"
            title="Ochiq sahifani tarjima qilish"
          >
            🌐 Tarjima
          </button>
          <button
            type="button"
            onClick={() => runAiOnPage("explain")}
            className="px-2.5 py-1 rounded-lg bg-violet-600/90 text-white text-xs font-semibold hover:bg-violet-500 active:scale-95 transition cursor-pointer"
            title="Ochiq sahifani AI bilan tushuntirish"
          >
            ✨ Izoh
          </button>
          <button
            type="button"
            onClick={() => runAiOnPage("quiz")}
            className="px-2.5 py-1 rounded-lg bg-amber-600/90 text-white text-xs font-semibold hover:bg-amber-500 active:scale-95 transition cursor-pointer"
            title="Ochiq sahifadan 5 ta AI test savoli"
          >
            🧠 Test
          </button>
          <button
            type="button"
            onClick={() => {
              const url = `${window.location.origin}/books/${bookId}?page=${pageNum}`;
              navigator.clipboard?.writeText(url).catch(() => {});
              setShareCopied(true);
              setTimeout(() => setShareCopied(false), 1800);
            }}
            className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs hover:border-cyan-500/50 transition cursor-pointer"
            title="Shu sahifa havolasini nusxalash"
          >
            {shareCopied ? "✓ Nusxa" : "🔗"}
          </button>
          <button
            type="button"
            onClick={() => setQrOpen((v) => !v)}
            className={"px-2.5 py-1 rounded-lg border text-xs transition cursor-pointer " + (qrOpen ? "border-cyan-500 bg-cyan-500/15 text-cyan-400" : "bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-cyan-500/50")}
            title="Telefon orqali ochish (QR kod)"
          >
            QR
          </button>
          <button
            type="button"
            onClick={() => setInfoOpen((v) => !v)}
            className={"px-2.5 py-1 rounded-lg border text-xs font-bold transition cursor-pointer " + (infoOpen ? "border-cyan-500 bg-cyan-500/15 text-cyan-400" : "bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-cyan-500/50")}
            title="Kitob haqida va sessiya maqsadi"
          >
            i
          </button>
          <button
            type="button"
            onClick={saveBookmark}
            className="px-3 py-1 rounded-lg bg-cyan-600 text-white text-xs font-semibold hover:bg-cyan-500 active:scale-95 transition cursor-pointer"
            title="Xatcho‘pga saqlash (B)"
          >
            🔖 Saqlash
          </button>
        </div>
      </div>

      <QuickPharmaDock />
      <FocusAmbience />
      <SessionTimerBadge />
      <PrintPageButton />
      <ShareBookButton />
      <EyeComfortTip />
      <StudyToolsBar onReadAloud={readAloud} onStopAloud={stopAloud} isSpeaking={isSpeaking} />
      <PageStatusBar key={`status-${bookId}-${pageNum}`} bookId={bookId} pageNum={pageNum} />
      <SearchInBook pdfDoc={pdfDoc} bookId={bookId} onJump={goToPage} />

      {gridJumpOpen && numPages > 0 && (
        <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 flex flex-wrap items-center gap-1.5 text-xs max-h-28 overflow-auto">
          {Array.from({ length: Math.min(25, numPages) }, (_, i) => {
            const start = Math.max(1, pageNum - 12);
            const pNum = start + i;
            if (pNum > numPages) return null;
            return (
              <button
                key={pNum}
                type="button"
                onClick={() => {
                  goToPage(pNum);
                  setGridJumpOpen(false);
                }}
                className={
                  "px-2.5 py-1 rounded-lg border font-mono cursor-pointer " +
                  (pNum === pageNum
                    ? "border-cyan-500 bg-cyan-600 text-white font-bold"
                    : "border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-cyan-500/50")
                }
              >
                {pNum}
              </button>
            );
          })}
        </div>
      )}

      {infoOpen && (
        <div className="px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="space-y-0.5">
            <p className="font-bold text-[var(--text-main)]">📘 {title}</p>
            <p className="text-[var(--text-muted)]">
              Jami: <span className="font-mono">{numPages}</span> sahifa • Progress: <span className="font-mono text-cyan-400">{progress}%</span> • Taxminiy qolgan vaqt: <span className="font-mono">~{Math.max(1, Math.round((numPages - pageNum) * 1.5))} daq</span>
            </p>
          </div>
          <div className="flex items-center gap-2 flex-1 max-w-md">
            <input
              type="text"
              value={sessionGoal}
              onChange={(e) => {
                setSessionGoal(e.target.value);
                try {
                  window.localStorage.setItem(`tb_session_goal_${bookId}`, e.target.value);
                } catch {}
              }}
              placeholder="🎯 Bugungi maqsad (masalan: 3 ta mexanizmni o‘rganish)"
              className="flex-1 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>
      )}

      {qrOpen && (
        <div className="px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 flex flex-wrap items-center justify-center gap-4 text-xs">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(
              typeof window !== "undefined" ? `${window.location.origin}/books/${bookId}?page=${pageNum}` : `/books/${bookId}?page=${pageNum}`
            )}`}
            alt="QR kod"
            width={120}
            height={120}
            className="rounded-lg bg-white p-1.5 border border-[var(--border-subtle)]"
          />
          <div className="max-w-xs text-[var(--text-muted)]">
            <p className="font-bold text-[var(--text-main)] mb-1">📱 Telefondan tez ochish</p>
            <p>Ushbu QR kodni skanerlang — to‘g‘ridan-to‘g‘ri {pageNum}-sahifa ochiladi.</p>
          </div>
        </div>
      )}

      {showShortcuts && (
        <div className="px-4 py-2 text-[11px] bg-cyan-500/10 border-b border-cyan-500/20 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[var(--text-muted)]">
          <span><kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-subtle)] font-mono">← / →</kbd> Varaqlash</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-subtle)] font-mono">+ / −</kbd> Masshtab</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-subtle)] font-mono">F</kbd> To‘liq ekran</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-subtle)] font-mono">B</kbd> Saqlash</span>
        </div>
      )}

      {isOffline && (
        <div className="px-4 py-1.5 text-xs bg-amber-500/20 text-amber-300 text-center font-semibold">
          ⚠️ Internet aloqasi uzildi. Ulanish tiklangach avtomatik davom etadi.
        </div>
      )}

      {savedNotice && (
        <div className="px-4 py-1.5 text-xs bg-emerald-500/15 text-emerald-400 text-center font-medium transition-all">
          {savedNotice}
        </div>
      )}

      {/* Canvas + Yonma-yon AI Tarjima paneli */}
      <div className="flex flex-col lg:flex-row">
      {outlineOpen && (
        <OutlinePanel pdfDoc={pdfDoc} onJump={goToPage} onClose={() => setOutlineOpen(false)} />
      )}
      {flagsOpen && (
        <BookFlagsPanel bookId={bookId} onJump={goToPage} onClose={() => setFlagsOpen(false)} />
      )}
      <div className={aiPanelOpen ? "flex-1 min-w-0 grid grid-cols-1 lg:grid-cols-2" : "flex-1 min-w-0 block"}>
      <div
        ref={scrollAreaRef}
        onWheel={(e) => {
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            setScale((sc) =>
              Math.min(2.25, Math.max(0.6, +(sc + (e.deltaY < 0 ? 0.1 : -0.1)).toFixed(2)))
            );
          }
        }}
        className={
          'relative overflow-auto flex justify-center p-4 transition-colors duration-300 ' +
          (isFullscreen ? 'max-h-[calc(100vh-110px)]' : 'max-h-[76vh]') +
          ' ' +
          (preset === 'night'
            ? 'bg-zinc-950'
            : preset === 'sepia'
              ? 'bg-[#efe6d5]'
              : 'bg-slate-900/20')
        }
      >
        <div
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
            const diff = endX - touchStartX.current;
            touchStartX.current = null;
            if (Math.abs(diff) > 60) {
              if (diff < 0) goToPage(pageNum + 1);
              else goToPage(pageNum - 1);
            }
          }}
          onMouseMove={(e) => {
            if (!rulerOn) return;
            const rect = e.currentTarget.getBoundingClientRect();
            setRulerY(e.clientY - rect.top);
          }}
          className="relative shadow-2xl rounded-sm overflow-hidden transition-transform duration-200"
        >
          <canvas
            ref={canvasRef}
            style={{ filter: `${PRESET_FILTER[preset] === 'none' ? '' : PRESET_FILTER[preset] + ' '}brightness(${brightness}%)` }}
            className="block max-w-full h-auto transition-[filter] duration-300"
          />
          <canvas
            ref={drawCanvasRef}
            onPointerDown={(e) => {
              if (!drawMode || !drawCanvasRef.current) return;
              const rect = drawCanvasRef.current.getBoundingClientRect();
              const sx = drawCanvasRef.current.width / rect.width;
              const sy = drawCanvasRef.current.height / rect.height;
              const ctx = drawCanvasRef.current.getContext("2d");
              if (!ctx) return;
              isDrawingRef.current = true;
              ctx.strokeStyle = drawColor;
              ctx.lineWidth = 14;
              ctx.lineCap = "round";
              ctx.beginPath();
              ctx.moveTo((e.clientX - rect.left) * sx, (e.clientY - rect.top) * sy);
            }}
            onPointerMove={(e) => {
              if (!drawMode || !isDrawingRef.current || !drawCanvasRef.current) return;
              const rect = drawCanvasRef.current.getBoundingClientRect();
              const sx = drawCanvasRef.current.width / rect.width;
              const sy = drawCanvasRef.current.height / rect.height;
              const ctx = drawCanvasRef.current.getContext("2d");
              if (!ctx) return;
              ctx.lineTo((e.clientX - rect.left) * sx, (e.clientY - rect.top) * sy);
              ctx.stroke();
            }}
            onPointerUp={() => { isDrawingRef.current = false; }}
            onPointerLeave={() => { isDrawingRef.current = false; }}
            className={"absolute inset-0 w-full h-full " + (drawMode ? "cursor-crosshair pointer-events-auto" : "pointer-events-none")}
          />
          {rulerOn && (
            <div
              className="pointer-events-none absolute left-0 right-0 h-8 bg-amber-300/20 border-y border-amber-400/50 transition-all duration-75"
              style={{ top: `${Math.max(0, rulerY - 16)}px` }}
            />
          )}
          <div className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden opacity-15">
            <span className="-rotate-24 text-2xl sm:text-4xl font-black tracking-widest text-cyan-600 whitespace-nowrap">
              {watermark}
            </span>
          </div>
        </div>
      </div>

      {aiPanelOpen && (
        <aside className="border-t lg:border-t-0 lg:border-l border-[var(--border-subtle)] bg-[var(--bg-card)] flex flex-col max-h-[76vh]">
          <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-2 text-xs font-bold">
              <span>{aiMode === "translate" ? "🌐 Sahifa tarjimasi" : aiMode === "quiz" ? "🧠 AI Test (5 savol)" : aiMode === "summary" ? "📋 Konspekt" : aiMode === "simple" ? "🧒 Sodda izoh" : aiMode === "mnemonic" ? "💡 Mnemonika" : aiMode === "side_effects" ? "⚠️ Yon ta’sir" : aiMode === "terms" ? "🔑 Terminlar" : aiMode === "mechanism" ? "🔄 Mexanizm" : aiMode === "case" ? "🏥 Klinik holat" : aiMode === "flashcards" ? "🃏 Kartochkalar" : aiMode === "professor" ? "🎓 Professor tahlili" : aiMode === "interactions" ? "⚡ Dori ta’sirlashuvlari" : aiMode === "trilingual" ? "🌍 3 tilli jadval" : aiMode === "cheatsheet" ? "📄 Cheatsheet" : "✨ AI Izoh"}</span>
              <span className="text-[var(--text-muted)]">({pageNum}-sahifa)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => runAiOnPage(aiMode, "uz")}
                className={"px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer " + (aiLang === "uz" ? "bg-cyan-600 text-white" : "border border-[var(--border-subtle)]")}
              >
                UZ
              </button>
              <button
                type="button"
                onClick={() => runAiOnPage(aiMode, "ru")}
                className={"px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer " + (aiLang === "ru" ? "bg-cyan-600 text-white" : "border border-[var(--border-subtle)]")}
              >
                RU
              </button>
              <button
                type="button"
                onClick={() => setAiPanelOpen(false)}
                className="ml-1 px-2 py-0.5 rounded border border-[var(--border-subtle)] text-xs hover:bg-white/10 cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-1.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/60 text-[11px]">
            <div className="flex flex-wrap items-center gap-1 w-full pb-1 mb-1 border-b border-[var(--border-subtle)]">
              <button type="button" onClick={() => runAiOnPage("summary")} className="px-2 py-0.5 rounded border border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/10 cursor-pointer">📋 Konspekt</button>
              <button type="button" onClick={() => runAiOnPage("simple")} className="px-2 py-0.5 rounded border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10 cursor-pointer">🧒 Sodda</button>
              <button type="button" onClick={() => runAiOnPage("mnemonic")} className="px-2 py-0.5 rounded border border-amber-500/40 text-amber-400 hover:bg-amber-500/10 cursor-pointer">💡 Mnemonika</button>
              <button type="button" onClick={() => runAiOnPage("side_effects")} className="px-2 py-0.5 rounded border border-rose-500/40 text-rose-400 hover:bg-rose-500/10 cursor-pointer">⚠️ Yon ta’sir</button>
              <button type="button" onClick={() => runAiOnPage("terms")} className="px-2 py-0.5 rounded border border-violet-500/40 text-violet-400 hover:bg-violet-500/10 cursor-pointer">🔑 Terminlar</button>
              <button type="button" onClick={() => runAiOnPage("mechanism")} className="px-2 py-0.5 rounded border border-sky-500/40 text-sky-400 hover:bg-sky-500/10 cursor-pointer">🔄 Mexanizm</button>
              <button type="button" onClick={() => runAiOnPage("case")} className="px-2 py-0.5 rounded border border-teal-500/40 text-teal-400 hover:bg-teal-500/10 cursor-pointer">🏥 Case</button>
              <button type="button" onClick={() => runAiOnPage("flashcards")} className="px-2 py-0.5 rounded border border-pink-500/40 text-pink-400 hover:bg-pink-500/10 cursor-pointer">🃏 Kartochka</button>
              <button type="button" onClick={() => runAiOnPage("professor")} className="px-2 py-0.5 rounded border border-indigo-500/40 text-indigo-400 hover:bg-indigo-500/10 cursor-pointer">🎓 Prof</button>
              <button type="button" onClick={() => runAiOnPage("interactions")} className="px-2 py-0.5 rounded border border-orange-500/40 text-orange-400 hover:bg-orange-500/10 cursor-pointer">⚡ Ta’sir</button>
              <button type="button" onClick={() => runAiOnPage("trilingual")} className="px-2 py-0.5 rounded border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10 cursor-pointer">🌍 3 til</button>
              <button type="button" onClick={() => runAiOnPage("cheatsheet")} className="px-2 py-0.5 rounded border border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/10 cursor-pointer">📄 Varaq</button>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-[var(--text-muted)] mr-1">Shrift:</span>
              {(["sans", "serif", "mono"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => changeAiFont(f)}
                  className={"px-2 py-0.5 rounded capitalize cursor-pointer " + (aiFont === f ? "bg-cyan-600 text-white font-semibold" : "border border-[var(--border-subtle)]")}
                >
                  {f}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1">
              <select value={aiLineHeight} onChange={(e) => setAiLineHeight(Number(e.target.value) as 1.5 | 1.8 | 2.1)} className="px-1.5 py-0.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-card)]" aria-label="Qator oralig‘i"><option value={1.5}>1.5×</option><option value={1.8}>1.8×</option><option value={2.1}>2.1×</option></select>
              <button type="button" onClick={() => setBionicOn((v) => !v)} className={"px-2 py-0.5 rounded border cursor-pointer " + (bionicOn ? "border-cyan-500 bg-cyan-600 text-white font-semibold" : "border-[var(--border-subtle)]")} title="Tez o‘qish rejimi">Bionic</button>
              <button type="button" onClick={() => changeAiFontSize(-1)} className="px-1.5 py-0.5 rounded border border-[var(--border-subtle)] cursor-pointer">A−</button>
              <span className="w-8 text-center font-mono">{aiFontSize}</span>
              <button type="button" onClick={() => changeAiFontSize(1)} className="px-1.5 py-0.5 rounded border border-[var(--border-subtle)] cursor-pointer">A+</button>
              <button
                type="button"
                disabled={!aiText}
                onClick={() => {
                  navigator.clipboard?.writeText(aiText).catch(() => {});
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
                className="ml-1 px-2 py-0.5 rounded border border-[var(--border-subtle)] hover:bg-white/10 disabled:opacity-40 cursor-pointer"
              >
                {copied ? "✓ Nusxalandi" : "📋 Nusxa"}
              </button>
            </div>
          </div>
          <div
            className={"p-4 overflow-auto leading-relaxed flex-1 " + (aiFont === "serif" ? "font-serif" : aiFont === "mono" ? "font-mono" : "font-sans")}
            style={{ fontSize: `${aiFontSize}px`, letterSpacing: bionicOn ? "0.02em" : undefined, fontWeight: bionicOn ? 500 : undefined, lineHeight: aiLineHeight }}
          >
            {aiLoading && <p className="text-[var(--text-muted)] animate-pulse">AI ishlamoqda…</p>}
            {aiError && <p className="text-red-400">{aiError}</p>}
            {!aiLoading && !aiError && aiText && (
              <>
                <MarkdownView content={aiText} />
                <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-end gap-2 text-xs">
                  <span className="text-[var(--text-muted)]">Foydali bo‘ldimi?</span>
                  <button
                    type="button"
                    onClick={() => setAiRating("up")}
                    className={"px-2 py-0.5 rounded border cursor-pointer " + (aiRating === "up" ? "border-emerald-500 bg-emerald-500/15 text-emerald-400" : "border-[var(--border-subtle)]")}
                  >
                    👍
                  </button>
                  <button
                    type="button"
                    onClick={() => setAiRating("down")}
                    className={"px-2 py-0.5 rounded border cursor-pointer " + (aiRating === "down" ? "border-rose-500 bg-rose-500/15 text-rose-400" : "border-[var(--border-subtle)]")}
                  >
                    👎
                  </button>
                </div>
              </>
            )}
          </div>
        </aside>
      )}
      </div>

      </div>
      <PageNoteBox key={`${bookId}-${pageNum}`} bookId={bookId} pageNum={pageNum} />
      <BookNotesExport bookId={bookId} bookTitle={title} onJump={goToPage} />
      <PageExtrasBox key={`extras-${bookId}-${pageNum}`} bookId={bookId} bookTitle={title} pageNum={pageNum} totalPages={numPages} />
      <StudyHubPanel key={`hub-${bookId}-${pageNum}`} bookId={bookId} pageNum={pageNum} />

      {/* Pastki Scrubber slayderi (1 ———●——— N) */}
      <div className="flex items-center gap-3 px-4 py-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-card)]/90 backdrop-blur-md">
        <span className="text-[11px] font-mono text-[var(--text-muted)] w-8 text-right">1</span>
        <input
          type="range"
          min={1}
          max={numPages || 1}
          value={pageNum}
          onChange={(e) => goToPage(Number(e.target.value))}
          className="flex-1 accent-cyan-500 cursor-pointer"
          aria-label="Sahifa slayderi"
        />
        <span className="text-[11px] font-mono text-[var(--text-muted)] w-10">{numPages}</span>
        <div className="hidden md:flex items-center gap-1.5 pl-3 border-l border-[var(--border-subtle)]">
          <span className="text-[11px]" title="Yorqinlik">☀️</span>
          <input
            type="range"
            min={70}
            max={130}
            value={brightness}
            onChange={(e) => setBrightness(Number(e.target.value))}
            className="w-20 accent-amber-400 cursor-pointer"
            aria-label="Yorqinlik"
          />
        </div>
      </div>
    </div>
  );
}
