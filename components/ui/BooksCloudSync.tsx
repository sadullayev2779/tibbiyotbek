'use client';

import { useRef, useState } from 'react';

const SYNC_PREFIXES = ['tb_bookmarks', 'tb_last_page_', 'tb_note_', 'tb_flags_', 'tb_rating_', 'tb_shelves'];

function collectBooksData(): Record<string, string> {
  const out: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key) continue;
    if (SYNC_PREFIXES.some((p) => key === p || key.startsWith(p))) {
      const val = localStorage.getItem(key);
      if (val !== null) out[key] = val;
    }
  }
  return out;
}

export default function BooksCloudSync() {
  const [status, setStatus] = useState<string>('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleExport = () => {
    try {
      const data = collectBooksData();
      const count = Object.keys(data).length;
      const blob = new Blob(
        [JSON.stringify({ app: 'tibbiyotbek-books', exportedAt: new Date().toISOString(), data }, null, 2)],
        { type: 'application/json' }
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tibbiyotbek-books-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setStatus(`${count} ta yozuv yuklab olindi.`);
    } catch {
      setStatus('Yuklab olishda xatolik yuz berdi.');
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { data?: Record<string, string> };
      const entries = Object.entries(parsed?.data ?? {});
      if (entries.length === 0) {
        setStatus('Faylda mos ma’lumot topilmadi.');
        return;
      }
      for (const [k, v] of entries) {
        if (typeof v === 'string') localStorage.setItem(k, v);
      }
      window.dispatchEvent(new Event('tb_bookmarks_updated'));
      setStatus(`${entries.length} ta yozuv tiklandi. Sahifani yangilang.`);
    } catch {
      setStatus('Fayl formati noto‘g‘ri.');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-900/50 px-3.5 py-2.5 text-xs">
      <div className="text-zinc-300">
        <span className="font-semibold text-zinc-100">Zaxira nusxa (Backup):</span>{' '}
        qistirma, izoh va o‘qish jarayonini saqlash/tiklash
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleExport}
          className="rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1 font-medium text-zinc-100 hover:border-emerald-500/60 transition"
        >
          ⬇️ Eksport (.json)
        </button>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1 font-medium text-zinc-100 hover:border-emerald-500/60 transition"
        >
          ⬆️ Import
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          onChange={handleImport}
          className="hidden"
        />
      </div>
      {status && <div className="w-full text-[11px] text-emerald-400">{status}</div>}
    </div>
  );
}
