"use client";

import { useState } from "react";

interface NoteEntry {
  page: number;
  text: string;
}

export default function BookNotesExport({
  bookId,
  bookTitle,
  onJump,
}: {
  bookId: string | number;
  bookTitle: string;
  onJump: (page: number) => void;
}) {
  const [open, setOpen] = useState(false);

  const loadNotes = (): NoteEntry[] => {
    if (typeof window === "undefined") return [];
    const prefix = `tb_note_${bookId}_p`;
    const list: NoteEntry[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(prefix)) {
        const page = Number(k.slice(prefix.length));
        const text = window.localStorage.getItem(k) || "";
        if (page > 0 && text.trim()) {
          list.push({ page, text: text.trim() });
        }
      }
    }
    return list.sort((a, b) => a.page - b.page);
  };

  const notes = open ? loadNotes() : [];

  const exportNotes = () => {
    const all = loadNotes();
    const lines = [`# ${bookTitle} — Shaxsiy eslatmalar`, ""];
    all.forEach((n) => {
      lines.push(`## ${n.page}-sahifa`, n.text, "");
    });
    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${bookTitle.toLowerCase().replace(/\s+/g, "-")}-eslatmalar.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/30 px-4 py-2 text-xs">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="font-semibold text-cyan-400 hover:underline cursor-pointer"
        >
          {open ? "▼ Barcha eslatmalarni yashirish" : "📒 Barcha eslatmalarim"}
        </button>
        <button
          type="button"
          onClick={exportNotes}
          className="px-2.5 py-0.5 rounded-lg border border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/10 cursor-pointer"
        >
          ↓ Konspekt (.md)
        </button>
      </div>
      {open && (
        <div className="mt-2 space-y-2 max-h-40 overflow-auto">
          {notes.length === 0 ? (
            <p className="text-[var(--text-muted)]">Hali birorta sahifaga eslatma yozilmagan.</p>
          ) : (
            notes.map((n) => (
              <div
                key={n.page}
                className="p-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => onJump(n.page)}
                    className="font-bold text-amber-400 hover:underline cursor-pointer"
                  >
                    {n.page}-sahifa →
                  </button>
                  <p className="text-[var(--text-main)] mt-0.5 whitespace-pre-wrap">{n.text}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
