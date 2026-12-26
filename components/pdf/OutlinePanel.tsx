"use client";

import { useEffect, useState } from "react";
import type * as pdfjsLib from "pdfjs-dist";

interface OutlineEntry {
  title: string;
  page: number;
  level: number;
}

export default function OutlinePanel({
  pdfDoc,
  onJump,
  onClose,
}: {
  pdfDoc: pdfjsLib.PDFDocumentProxy | null;
  onJump: (page: number) => void;
  onClose: () => void;
}) {
  const [entries, setEntries] = useState<OutlineEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!pdfDoc) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const raw = await pdfDoc.getOutline();
        if (!active || !raw || raw.length === 0) {
          if (active) {
            setEntries([]);
            setLoading(false);
          }
          return;
        }

        const out: OutlineEntry[] = [];
        const walk = async (items: typeof raw, level: number) => {
          for (const item of items) {
            if (out.length >= 150) break;
            let page = 1;
            try {
              if (typeof item.dest === "string") {
                const dest = await pdfDoc.getDestination(item.dest);
                if (dest && dest[0]) {
                  page = (await pdfDoc.getPageIndex(dest[0])) + 1;
                }
              } else if (Array.isArray(item.dest) && item.dest[0]) {
                page = (await pdfDoc.getPageIndex(item.dest[0])) + 1;
              }
            } catch {
              // fallback page 1
            }
            out.push({ title: item.title || "Bo‘lim", page, level });
            if (item.items && item.items.length > 0 && level < 2) {
              await walk(item.items, level + 1);
            }
          }
        };

        await walk(raw, 0);
        if (active) {
          setEntries(out);
          setLoading(false);
        }
      } catch {
        if (active) {
          setEntries([]);
          setLoading(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [pdfDoc]);

  return (
    <aside className="border-b lg:border-b-0 lg:border-r border-[var(--border-subtle)] bg-[var(--bg-card)] flex flex-col max-h-[76vh] w-full lg:w-72 shrink-0">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--border-subtle)]">
        <span className="text-xs font-bold">📑 Mundarija</span>
        <button
          type="button"
          onClick={onClose}
          className="px-2 py-0.5 rounded border border-[var(--border-subtle)] text-xs hover:bg-white/10 cursor-pointer"
        >
          ✕
        </button>
      </div>
      <div className="flex-1 overflow-auto p-2 space-y-0.5 text-xs">
        {loading && <p className="p-3 text-[var(--text-muted)]">Mundarija yuklanmoqda…</p>}
        {!loading && entries.length === 0 && (
          <p className="p-3 text-[var(--text-muted)]">
            Bu PDF faylda ichki mundarija mavjud emas. Yuqoridagi qidiruvdan foydalanishingiz mumkin.
          </p>
        )}
        {!loading &&
          entries.map((it, idx) => (
            <button
              key={`${it.title}-${idx}`}
              type="button"
              onClick={() => onJump(it.page)}
              className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-cyan-500/10 hover:text-cyan-400 transition flex items-center justify-between gap-2 cursor-pointer"
              style={{ paddingLeft: `${10 + it.level * 12}px` }}
            >
              <span className="truncate">{it.title}</span>
              <span className="text-[10px] font-mono text-[var(--text-muted)] shrink-0">{it.page}</span>
            </button>
          ))}
      </div>
    </aside>
  );
}
