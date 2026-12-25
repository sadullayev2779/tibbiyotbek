'use client';

import { useEffect, useState } from 'react';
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
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<{ text: string; type: 'ok' | 'error' } | null>(null);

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

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setNotice({ text: 'Iltimos, PDF fayl tanlang.', type: 'error' });
      return;
    }
    if (file.type !== 'application/pdf') {
      setNotice({ text: 'Faqat PDF formatidagi fayl yuklash mumkin.', type: 'error' });
      return;
    }

    setUploading(true);
    setNotice(null);

    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const storagePath = `uploads/${Date.now()}_${safeName}`;

      const { error: upErr } = await supabase.storage
        .from('books')
        .upload(storagePath, file, { contentType: 'application/pdf', upsert: false });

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
            className={`rounded-xl px-4 py-3 text-xs border ${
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
          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-4"
        >
          <h2 className="text-base font-bold text-cyan-400">📥 Yangi PDF kitob yuklash</h2>
          <div className="grid gap-3 md:grid-cols-2">
            <input
              type="text"
              placeholder="Kitob nomi *"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-main)]"
            />
            <input
              type="text"
              placeholder="Muallif *"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              required
              className="px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-main)]"
            />
            <select
              value={semesterId}
              onChange={(e) => setSemesterId(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-main)]"
            >
              <option value="">Semestr (ixtiyoriy)</option>
              {semesters.map((s) => (
                <option key={s.id} value={String(s.id)}>
                  {s.title}
                </option>
              ))}
            </select>
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              required
              className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs text-[var(--text-main)]"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Qisqa tavsif (ixtiyoriy)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-main)]"
          />
          <button
            type="submit"
            disabled={uploading}
            className="px-6 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold cursor-pointer disabled:opacity-60 transition"
          >
            {uploading ? 'Yuklanmoqda...' : 'Kutubxonaga yuklash'}
          </button>
        </form>

        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3">
          <h2 className="text-base font-bold text-cyan-400">
            📚 Mavjud kitoblar ({books.length})
          </h2>
          {books.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">Hozircha kitob yuklanmagan.</p>
          ) : (
            <div className="space-y-2.5">
              {books.map((b) => (
                <div
                  key={b.id}
                  className="p-3.5 rounded-xl bg-[var(--bg-elevated)]/60 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-[var(--text-main)]">{b.title}</div>
                    <div className="text-[var(--text-muted)]">{b.author}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => togglePublish(b)}
                      className={`px-3 py-1 rounded-lg font-semibold cursor-pointer ${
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
                      className="px-3 py-1 rounded-lg bg-red-600 text-white font-semibold cursor-pointer"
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
