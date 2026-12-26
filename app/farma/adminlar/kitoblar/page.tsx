'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/layout/AppShell';
import { supabase } from '@/lib/supabase';

type BookRow = {
  id: number;
  title: string;
  author: string;
  description: string | null;
  storage_path: string;
  semester_id: number | null;
  is_published: boolean;
  is_active: boolean;
  created_at: string;
};

type SemesterRow = { id: number; title: string };

export default function AdminBooksPage() {
  const [allowed, setAllowed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [books, setBooks] = useState<BookRow[]>([]);
  const [semesters, setSemesters] = useState<SemesterRow[]>([]);

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [description, setDescription] = useState('');
  const [semesterId, setSemesterId] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<{ text: string; type: 'ok' | 'error' } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadData = async () => {
    const [{ data: b }, { data: s }] = await Promise.all([
      supabase.from('books').select('*').order('created_at', { ascending: false }),
      supabase.from('semesters').select('id, title').order('id', { ascending: true }),
    ]);
    setBooks((b as BookRow[]) ?? []);
    setSemesters((s as SemesterRow[]) ?? []);
  };

  useEffect(() => {
    let active = true;
    (async () => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) {
        if (active) setLoading(false);
        return;
      }
      const { data: prof } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', auth.user.id)
        .single();
      if (active && prof && ['admin', 'teacher'].includes(prof.role)) {
        setAllowed(true);
        await loadData();
      }
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const pickFile = (candidate: File | null) => {
    setNotice(null);
    if (!candidate) {
      setFile(null);
      return;
    }
    const allowedExt = [".pdf",".epub",".mobi",".azw",".azw3",".fb2",".djvu",".cbz",".cbr",".doc",".docx",".odt",".rtf",".txt",".md",".ppt",".pptx",".odp",".xls",".xlsx",".csv"];
    const lowerName = candidate.name.toLowerCase();
    if (!allowedExt.some((ext) => lowerName.endsWith(ext))) {
      setNotice({ text: 'Bu fayl formati qo‘llab-quvvatlanmaydi.', type: 'error' });
      return;
    }
    if (candidate.size > 50 * 1024 * 1024) {
      setNotice({
        text: `Fayl hajmi ${(candidate.size / 1024 / 1024).toFixed(1)} MB — 50 MB dan kichik PDF tanlang.`,
        type: 'error',
      });
      return;
    }
    setFile(candidate);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setNotice({ text: 'Iltimos, PDF fayl tanlang.', type: 'error' });
      return;
    }

    setUploading(true);
    setNotice(null);

    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const storagePath = `uploads/${Date.now()}_${safeName}`;

      const { error: upErr } = await supabase.storage
        .from('books')
        .upload(storagePath, file, { contentType: file.type || 'application/octet-stream', upsert: false });

      if (upErr) {
        setNotice({ text: `Storage xatosi: ${upErr.message}`, type: 'error' });
        return;
      }

      const { error: dbErr } = await supabase.from('books').insert({
        title: title.trim(),
        author: author.trim(),
        description: description.trim() || null,
        semester_id: semesterId ? Number(semesterId) : null,
        storage_path: storagePath,
        file_path: storagePath,
        is_published: true,
        is_active: true,
      });

      if (dbErr) {
        setNotice({ text: `Bazaga saqlash xatosi: ${dbErr.message}`, type: 'error' });
        return;
      }

      setTitle('');
      setAuthor('');
      setDescription('');
      setSemesterId('');
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setNotice({ text: 'Kitob muvaffaqiyatli yuklandi va kutubxonaga qo‘shildi!', type: 'ok' });
      await loadData();
    } finally {
      setUploading(false);
    }
  };

  const togglePublish = async (book: BookRow) => {
    const { error } = await supabase
      .from('books')
      .update({ is_published: !book.is_published, is_active: !book.is_published })
      .eq('id', book.id);
    if (error) {
      setNotice({ text: `Xatolik: ${error.message}`, type: 'error' });
      return;
    }
    await loadData();
  };

  const deleteBook = async (book: BookRow) => {
    if (!confirm(`"${book.title}" kitobini o‘chirmoqchimisiz?`)) return;
    await supabase.storage.from('books').remove([book.storage_path]);
    const { error } = await supabase.from('books').delete().eq('id', book.id);
    if (error) {
      setNotice({ text: `O‘chirishda xatolik: ${error.message}`, type: 'error' });
      return;
    }
    setNotice({ text: 'Kitob o‘chirildi.', type: 'ok' });
    await loadData();
  };

  if (loading) {
    return (
      <AppShell>
        <div className="p-8 text-sm text-[var(--text-muted)]">Tekshirilmoqda...</div>
      </AppShell>
    );
  }

  if (!allowed) {
    return (
      <AppShell>
        <div className="p-8 rounded-2xl border border-red-500/30 bg-red-500/10 text-sm text-red-400">
          Bu sahifa faqat admin va o‘qituvchilar uchun.
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-cyan-400">
              Kitoblar boshqaruvi
            </h1>
            <p className="text-sm text-[var(--text-muted)] mt-1">
              Elektron kutubxona (/books) uchun PDF darsliklar yuklash va boshqarish.
            </p>
          </div>
          <Link
            href="/farma/adminlar"
            className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-medium hover:border-cyan-500/50 transition"
          >
            ← Admin panelga qaytish
          </Link>
        </div>

        {notice && (
          <div
            className={`rounded-xl px-4 py-3 text-xs font-medium border ${
              notice.type === 'ok'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
                : 'bg-red-500/10 border-red-500/30 text-red-400'
            }`}
          >
            {notice.text}
          </div>
        )}

        <form
          onSubmit={handleUpload}
          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-5 shadow-sm"
        >
          <div>
            <h2 className="text-base font-bold text-cyan-400">Yangi kitob yuklash</h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Faylni quyidagi maydonga tashlang yoki kompyuterdan tanlang (PDF, EPUB, MOBI, FB2, DJVU, DOCX, PPTX va b. • maks. 50 MB • 40 MB dan kattasini siqib yuklash tavsiya etiladi).
            </p>
          </div>

          {/* Drag & Drop zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              pickFile(e.dataTransfer.files?.[0] || null);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`rounded-2xl border-2 border-dashed p-6 text-center cursor-pointer transition ${
              dragActive
                ? 'border-cyan-500 bg-cyan-500/10'
                : file
                  ? 'border-emerald-500/60 bg-emerald-500/5'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 hover:border-cyan-500/50'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.epub,.mobi,.azw,.azw3,.fb2,.djvu,.cbz,.cbr,.doc,.docx,.odt,.rtf,.txt,.md,.ppt,.pptx,.odp,.xls,.xlsx,.csv"
              onChange={(e) => pickFile(e.target.files?.[0] || null)}
              className="hidden"
            />
            {file ? (
              <div className="space-y-1">
                <div className="text-2xl">📄</div>
                <div className="text-sm font-bold text-[var(--text-main)] break-all">
                  {file.name}
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  {(file.size / 1024 / 1024).toFixed(2)} MB • O‘zgartirish uchun bosing
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="text-3xl">📥</div>
                <div className="text-sm font-semibold text-[var(--text-main)]">
                  Kitob faylini shu yerga tashlang
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  yoki fayl tanlash uchun bosing
                </div>
              </div>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-1.5 text-xs">
              <span className="font-semibold text-[var(--text-muted)]">Kitob nomi *</span>
              <input
                type="text"
                placeholder="Masalan: Rang & Dale Pharmacology"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-main)]"
              />
            </label>
            <label className="space-y-1.5 text-xs">
              <span className="font-semibold text-[var(--text-muted)]">Muallif *</span>
              <input
                type="text"
                placeholder="Masalan: H.P. Rang, J.M. Ritter"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-main)]"
              />
            </label>
            <label className="space-y-1.5 text-xs">
              <span className="font-semibold text-[var(--text-muted)]">Semestr (ixtiyoriy)</span>
              <select
                value={semesterId}
                onChange={(e) => setSemesterId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-main)]"
              >
                <option value="">Barcha semestrlar uchun</option>
                {semesters.map((s) => (
                  <option key={s.id} value={String(s.id)}>
                    {s.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5 text-xs">
              <span className="font-semibold text-[var(--text-muted)]">Qisqa tavsif (ixtiyoriy)</span>
              <input
                type="text"
                placeholder="Masalan: Umumiy va klinik farmakologiya darsligi"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-main)]"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-[11px] text-[var(--text-muted)]">
              {uploading
                ? 'Katta fayllar internet tezligiga qarab 1–3 daqiqa yuklanadi. Sahifani yopmang...'
                : 'Yuklangach kitob darhol /books bo‘limida ko‘rinadi.'}
            </p>
            <button
              type="submit"
              disabled={uploading || !file}
              className="px-6 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold cursor-pointer disabled:opacity-50 transition"
            >
              {uploading ? 'Yuklanmoqda...' : 'Kutubxonaga yuklash'}
            </button>
          </div>
        </form>

        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4">
          <h2 className="text-base font-bold text-cyan-400">
            Mavjud kitoblar ({books.length})
          </h2>
          {books.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">Hozircha kitob yuklanmagan.</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {books.map((b) => (
                <div
                  key={b.id}
                  className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-lg bg-cyan-600/15 text-cyan-400 flex items-center justify-center text-lg shrink-0">
                      📕
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-[var(--text-main)] truncate">
                        {b.title}
                      </div>
                      <div className="text-xs text-[var(--text-muted)] truncate">{b.author}</div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <Link
                      href={`/books/${b.id}`}
                      className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] font-medium hover:border-cyan-500/50 transition"
                    >
                      Ochish →
                    </Link>
                    <button
                      type="button"
                      onClick={() => togglePublish(b)}
                      className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                        b.is_published
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-muted)]'
                      }`}
                    >
                      {b.is_published ? 'Nashr etilgan' : 'Yashirin'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteBook(b)}
                      className="ml-auto px-3 py-1.5 rounded-lg bg-red-600 text-white font-semibold cursor-pointer"
                    >
                      O‘chirish
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
