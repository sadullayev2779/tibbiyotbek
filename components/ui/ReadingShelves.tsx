"use client";

import { useState } from "react";

interface Shelf {
  id: string;
  name: string;
}

export default function ReadingShelves() {
  const [shelves, setShelves] = useState<Shelf[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = JSON.parse(window.localStorage.getItem("tb_shelves") || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  });
  const [name, setName] = useState("");

  const save = (next: Shelf[]) => {
    setShelves(next);
    try {
      window.localStorage.setItem("tb_shelves", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const addShelf = () => {
    const clean = name.trim();
    if (!clean) return;
    save([{ id: String(Date.now()), name: clean }, ...shelves]);
    setName("");
  };

  return (
    <section className="mt-10 pt-8 border-t border-[var(--border-subtle)]">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-lg font-bold">🗂 Shaxsiy javonlar</h2>
          <p className="text-xs text-[var(--text-muted)]">
            Kitob va mavzularni guruhlash uchun o‘z javonlaringizni yarating.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Masalan: Oraliq imtihon"
            className="px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs focus:outline-none focus:border-cyan-500"
          />
          <button
            type="button"
            onClick={addShelf}
            className="px-3 py-1.5 rounded-xl bg-cyan-600 text-white text-xs font-semibold hover:bg-cyan-500 cursor-pointer"
          >
            + Qo‘shish
          </button>
        </div>
      </div>

      {shelves.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">Hozircha shaxsiy javonlar yo‘q.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {shelves.map((sh) => (
            <div
              key={sh.id}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-semibold"
            >
              <span>📁 {sh.name}</span>
              <button
                type="button"
                onClick={() => save(shelves.filter((x) => x.id !== sh.id))}
                className="text-red-400 hover:underline cursor-pointer"
                title="O‘chirish"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
