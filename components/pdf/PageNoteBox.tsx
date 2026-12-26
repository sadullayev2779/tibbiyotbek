"use client";

import { useState } from "react";

export default function PageNoteBox({
  bookId,
  pageNum,
}: {
  bookId: string | number;
  pageNum: number;
}) {
  const storageKey = `tb_note_${bookId}_p${pageNum}`;
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(() => {
    if (typeof window === "undefined") return "";
    try {
      return window.localStorage.getItem(storageKey) || "";
    } catch {
      return "";
    }
  });
  const [saved, setSaved] = useState(false);

  const handleOpen = () => {
    if (!open) {
      try {
        setText(window.localStorage.getItem(storageKey) || "");
      } catch {
        setText("");
      }
    }
    setOpen((v) => !v);
  };

  const handleSave = () => {
    try {
      window.localStorage.setItem(storageKey, text);
      setSaved(true);
      setTimeout(() => setSaved(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/40 px-4 py-2">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleOpen}
          className="text-xs font-semibold text-amber-400 hover:underline cursor-pointer"
        >
          {open ? "▼ Eslatmani yashirish" : `📝 ${pageNum}-sahifa uchun shaxsiy eslatma`}
        </button>
        {saved && <span className="text-[11px] text-emerald-400 font-medium">✓ Saqlandi</span>}
      </div>
      {open && (
        <div className="mt-2 flex flex-col sm:flex-row gap-2">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={2}
            placeholder="Shu sahifa bo‘yicha muhim qayd, doza yoki imtihon eslatmasini yozing..."
            className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs focus:outline-none focus:border-amber-400"
          />
          <button
            type="button"
            onClick={handleSave}
            className="self-end sm:self-auto px-3.5 py-2 rounded-xl bg-amber-500 text-black text-xs font-bold hover:bg-amber-400 transition cursor-pointer"
          >
            Saqlash
          </button>
        </div>
      )}
    </div>
  );
}
