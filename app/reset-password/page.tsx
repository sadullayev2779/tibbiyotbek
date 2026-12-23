'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage('');
    const { error } = await supabase.auth.updateUser({ password });
    setMessage(
      error
        ? 'Parol o‘zgartirilmadi. Havolani qaytadan so‘rang.'
        : 'Parol yangilandi. Endi tizimga kirishingiz mumkin.'
    );
    setBusy(false);
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-5 bg-[var(--bg-page)] text-[var(--text-main)]">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-7 space-y-4">
        <h1 className="text-2xl font-bold">Yangi parol</h1>
        <form onSubmit={submit} className="space-y-3">
          <input
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            aria-label="Yangi parol"
            placeholder="Yangi parol (kamida 8 belgi)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm"
          />
          <button
            disabled={busy}
            className="w-full py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
          >
            {busy ? 'Saqlanmoqda...' : 'Saqlash'}
          </button>
        </form>
        {message && <p role="status" className="text-xs text-[var(--text-muted)]">{message}</p>}
        <Link href="/login" className="text-xs text-cyan-400 hover:underline inline-block">
          Kirish sahifasiga qaytish
        </Link>
      </div>
    </main>
  );
}
