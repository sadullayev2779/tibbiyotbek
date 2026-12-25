'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

function safeNext(raw: string | null) {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return '/';
  return raw;
}

function translateAuthError(msg: string) {
  const lower = msg.toLowerCase();
  if (lower.includes('invalid login credentials')) return 'Email yoki parol noto‘g‘ri.';
  if (lower.includes('email not confirmed')) return 'Email tasdiqlanmagan. Ro‘yxatdan o‘tish orqali yangi kod oling.';
  if (lower.includes('after') && lower.includes('seconds')) return 'Xavfsizlik uchun biroz kutib, qayta urinib ko‘ring.';
  if (lower.includes('token has expired') || lower.includes('invalid')) return 'Kod noto‘g‘ri yoki muddati tugagan.';
  if (lower.includes('signups not allowed')) return 'Hozircha yangi ro‘yxatdan o‘tish vaqtincha yopiq.';
  if (lower.includes('password should be at least')) return 'Parol kamida 6 ta belgidan iborat bo‘lishi kerak.';
  return msg;
}

export default function LoginPage() {
  const [mode, setMode] = useState<'signin' | 'signup' | 'verify' | 'reset'>('signin');
  const [name, setName] = useState('');
  const [institution, setInstitution] = useState('');
  const [faculty, setFaculty] = useState('1-davolash');
  const [groupName, setGroupName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [message, setMessage] = useState<{ text: string; type: 'info' | 'error' | 'ok' } | null>(null);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  const switchMode = (nextMode: typeof mode, msg?: string) => {
    setMode(nextMode);
    setMessage(msg ? { text: msg, type: 'info' } : null);
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setMessage(null);
    const nextPath = safeNext(new URLSearchParams(window.location.search).get('next'));
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
      },
    });
    if (error) {
      setMessage({ text: translateAuthError(error.message), type: 'error' });
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim() || resendTimer > 0) return;
    setLoading(true);
    setMessage(null);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email.trim(),
      });
      if (error) {
        setMessage({ text: translateAuthError(error.message), type: 'error' });
      } else {
        setResendTimer(60);
        setMessage({ text: 'Yangi 6 xonali kod emailingizga yuborildi.', type: 'ok' });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const origin = window.location.origin;

    try {
      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setMessage({ text: translateAuthError(error.message), type: 'error' });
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
            data: { full_name: name.trim(), institution: institution.trim(), faculty, group_name: groupName.trim() },
            emailRedirectTo: `${origin}/auth/callback`,
          },
        });
        if (error) {
          setMessage({ text: translateAuthError(error.message), type: 'error' });
        } else {
          setMode('verify');
          setResendTimer(60);
          setMessage({
            text: 'Emailingizga 6 xonali tasdiqlash kodi yuborildi. Spam papkasini ham tekshiring.',
            type: 'ok',
          });
        }
      } else if (mode === 'verify') {
        const { error } = await supabase.auth.verifyOtp({
          email: email.trim(),
          token: otp.trim(),
          type: 'signup',
        });
        if (error) {
          setMessage({ text: translateAuthError(error.message), type: 'error' });
        } else {
          window.location.assign(
            safeNext(new URLSearchParams(window.location.search).get('next'))
          );
        }
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${origin}/auth/callback?next=/reset-password`,
        });
        setMessage(
          error
            ? { text: translateAuthError(error.message), type: 'error' }
            : { text: 'Parolni tiklash havolasi emailingizga yuborildi.', type: 'ok' }
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-5 bg-[var(--bg-page)]">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-5 shadow-lg">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-600/20 text-cyan-400 font-bold">
              T
            </span>
            <span className="text-sm font-semibold text-[var(--text-muted)]">Tibbiyotbek AI</span>
          </div>
          <h1 className="text-2xl font-bold text-[var(--text-main)]">
            {mode === 'signin'
              ? 'Kirish'
              : mode === 'signup'
                ? 'Ro‘yxatdan o‘tish'
                : mode === 'verify'
                  ? 'Emailni tasdiqlash'
                  : 'Parolni tiklash'}
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            {mode === 'signin'
              ? 'Hisobingizga kirib, dars va testlarni davom ettiring.'
              : mode === 'signup'
                ? 'Emailingizga 6 xonali tasdiqlash kodi yuboriladi.'
                : mode === 'verify'
                  ? 'Emailga kelgan 6 xonali kodni kiriting.'
                  : 'Parolni tiklash uchun emailingizni kiriting.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'signup' && (
            <input
              type="text"
              placeholder="Ismingiz"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="name"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-main)]"
            />
          )}
          {mode === 'signup' && (
            <>
              <input
                type="text"
                placeholder="O‘quv muassasa (masalan, TTA)"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-main)]"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={faculty}
                  onChange={(e) => setFaculty(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-main)]"
                >
                  <option value="1-davolash">1-davolash</option>
                  <option value="2-davolash">2-davolash</option>
                  <option value="3-davolash">3-davolash</option>
                  <option value="Pediatriya">Pediatriya</option>
                  <option value="Stomatologiya">Stomatologiya</option>
                  <option value="Farmatsiya">Farmatsiya</option>
                  <option value="Tibbiy-pedagogika">Tibbiy-pedagogika</option>
                  <option value="Boshqa">Boshqa</option>
                </select>
                <input
                  type="text"
                  placeholder="Guruh (masalan, 201)"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-main)]"
                />
              </div>
            </>
          )}

          <input
            type="email"
            placeholder="Email manzil"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-main)]"
          />

          {(mode === 'signin' || mode === 'signup') && (
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Parol (kamida 6 ta belgi)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                className="w-full px-3.5 py-2.5 pr-16 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-main)]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-medium text-[var(--text-muted)] hover:text-cyan-400 cursor-pointer"
              >
                {showPassword ? 'Yashir' : 'Ko‘rsat'}
              </button>
            </div>
          )}

          {mode === 'verify' && (
            <div className="space-y-2">
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="000000"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                required
                className="w-full px-3.5 py-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-center text-xl font-bold tracking-[0.5em] text-[var(--text-main)]"
              />
              <button
                type="button"
                disabled={loading || resendTimer > 0 || !email.trim()}
                onClick={handleResend}
                className="w-full py-1.5 text-xs font-medium text-cyan-400 hover:underline disabled:text-[var(--text-muted)] disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
              >
                {resendTimer > 0
                  ? `Kodni qayta yuborish (${resendTimer}s)`
                  : 'Kodni qayta yuborish'}
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm cursor-pointer disabled:opacity-60 transition"
          >
            {loading
              ? 'Kutilmoqda...'
              : mode === 'signin'
                ? 'Kirish'
                : mode === 'signup'
                  ? 'Hisob yaratish'
                  : mode === 'verify'
                    ? 'Tasdiqlash va kirish'
                    : 'Havola yuborish'}
          </button>
        </form>

        {(mode === 'signin' || mode === 'signup') && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
              <div className="h-px flex-1 bg-[var(--border-subtle)]" />
              <span>yoki</span>
              <div className="h-px flex-1 bg-[var(--border-subtle)]" />
            </div>
            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleSignIn}
              className="w-full py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-cyan-500/60 text-sm font-semibold text-[var(--text-main)] flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-60"
            >
              <span>G</span>
              <span>Google bilan kirish</span>
            </button>
          </div>
        )}

        {message && (
          <div
            role="status"
            className={`rounded-xl px-3.5 py-2.5 text-xs ${
              message.type === 'error'
                ? 'bg-red-500/10 border border-red-500/30 text-red-400'
                : message.type === 'ok'
                  ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)] text-xs">
          <div className="flex flex-wrap gap-3">
            {mode !== 'signin' && (
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="text-cyan-400 hover:underline cursor-pointer"
              >
                Kirish
              </button>
            )}
            {mode !== 'signup' && (
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className="text-cyan-400 hover:underline cursor-pointer"
              >
                Ro‘yxatdan o‘tish
              </button>
            )}
            {mode === 'signin' && (
              <button
                type="button"
                onClick={() => switchMode('reset')}
                className="text-cyan-400 hover:underline cursor-pointer"
              >
                Parolni unutdim
              </button>
            )}
          </div>
          <Link href="/" className="text-[var(--text-muted)] hover:underline">
            Bosh sahifa
          </Link>
        </div>
      </div>
    </main>
  );
}
