'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

type Mode = 'signin' | 'signup' | 'reset';

function safeNext(value: string | null) {
  return value && value.startsWith('/') && !value.startsWith('//') && !value.includes('\\')
    ? value
    : '/';
}

const inputCls =
  'w-full px-4 py-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm focus:outline-none focus:border-cyan-500';

export default function LoginPage() {
  const [mode, setMode] = useState<Mode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage('');
    const origin = window.location.origin;
    try {
      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setMessage('Kirib bo‘lmadi. Email, parol va emailingiz tasdiqlanganini tekshiring.');
        } else {
          window.location.assign(
            safeNext(new URLSearchParams(window.location.search).get('next'))
          );
        }
      } else if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: name.trim() },
            emailRedirectTo: `${origin}/auth/callback`,
          },
        });
        setMessage(
          error
            ? 'Ro‘yxatdan o‘tib bo‘lmadi. Birozdan keyin urinib ko‘ring.'
            : 'Emailingizga tasdiqlash havolasi yuborildi.'
        );
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${origin}/auth/callback?next=/reset-password`,
        });
        setMessage(
          error
            ? 'Xat yuborib bo‘lmadi.'
            : 'Agar bunday hisob bo‘lsa, tiklash havolasi yuborildi.'
        );
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-5 bg-[var(--bg-page)] text-[var(--text-main)]">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-7 space-y-4 shadow-xl">
        <div className="flex items-center gap-2.5 mb-1">
          <span className="w-8 h-8 rounded-lg bg-cyan-500/15 text-cyan-400 flex items-center justify-center font-bold">
            T
          </span>
          <span className="text-xs font-semibold text-[var(--text-muted)]">Tibbiyotbek AI</span>
        </div>

        <h1 className="text-2xl font-bold">
          {mode === 'signin'
            ? 'Kirish'
            : mode === 'signup'
              ? 'Ro‘yxatdan o‘tish'
              : 'Parolni tiklash'}
        </h1>

        <form onSubmit={submit} className="space-y-3">
          {mode === 'signup' && (
            <input
              className={inputCls}
              required
              minLength={2}
              maxLength={60}
              autoComplete="name"
              aria-label="Ism"
              placeholder="Ism (reytingda ko‘rinadi)"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}
          <input
            className={inputCls}
            type="email"
            required
            autoComplete="email"
            aria-label="Email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {mode !== 'reset' && (
            <input
              className={inputCls}
              type="password"
              required
              minLength={8}
              aria-label="Parol"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              placeholder="Parol (kamida 8 belgi)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          )}
          <button
            disabled={busy}
            className="w-full py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold disabled:opacity-50 cursor-pointer transition"
          >
            {busy
              ? 'Kuting...'
              : mode === 'signin'
                ? 'Kirish'
                : mode === 'signup'
                  ? 'Hisob yaratish'
                  : 'Havola yuborish'}
          </button>
        </form>

        {message && (
          <p role="status" className="text-xs text-[var(--text-muted)]">
            {message}
          </p>
        )}

        <div className="flex flex-wrap gap-4 pt-2 border-t border-[var(--border-subtle)] text-xs text-cyan-400">
          {mode !== 'signin' && (
            <button type="button" onClick={() => setMode('signin')} className="cursor-pointer hover:underline">
              Kirish
            </button>
          )}
          {mode !== 'signup' && (
            <button type="button" onClick={() => setMode('signup')} className="cursor-pointer hover:underline">
              Ro‘yxatdan o‘tish
            </button>
          )}
          {mode !== 'reset' && (
            <button type="button" onClick={() => setMode('reset')} className="cursor-pointer hover:underline">
              Parolni unutdim
            </button>
          )}
          <Link href="/" className="text-[var(--text-muted)] hover:underline ml-auto">
            Bosh sahifa
          </Link>
        </div>
      </div>
    </main>
  );
}
