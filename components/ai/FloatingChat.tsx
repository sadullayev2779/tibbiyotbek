'use client';

import { useState } from 'react';
import MarkdownView from '@/components/ui/MarkdownView';

type Msg = { role: 'user' | 'assistant'; text: string };

async function compressImage(file: File): Promise<{ mimeType: string; data: string }> {
  const img = document.createElement('img');
  const url = URL.createObjectURL(file);
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Rasmni o‘qib bo‘lmadi'));
    img.src = url;
  });
  URL.revokeObjectURL(url);

  const maxSide = 1200;
  const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext('2d');
  ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);

  const dataUrl = canvas.toDataURL('image/jpeg', 0.75);
  return {
    mimeType: 'image/jpeg',
    data: dataUrl.split(',')[1] || '',
  };
}

export default function FloatingChat({ contextLabel }: { contextLabel?: string }) {
  const [open, setOpen] = useState(false);
  const [feynman, setFeynman] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imagePayload, setImagePayload] = useState<{ mimeType: string; data: string } | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImage(file);
    setImagePayload(compressed);
    setImagePreview(`data:${compressed.mimeType};base64,${compressed.data}`);
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && !imagePayload) || loading) return;

    const userText = input.trim() || 'Yuklangan rasmni tahlil qilib bering.';
    const prefix = feynman
      ? '[FEYNMAN REJIMI: Talabaning tushuntirishini tekshir, xatolarini yumshoq to‘g‘rila va bitta nazorat savoli ber] '
      : '';
    const ctxPrefix = contextLabel ? `[Mavzu konteksti: ${contextLabel}] ` : '';

    const nextMessages: Msg[] = [...messages, { role: 'user', text: userText }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const apiMessages = nextMessages.map((m, idx) => ({
        role: m.role,
        content:
          idx === nextMessages.length - 1
            ? `${ctxPrefix}${prefix}${m.text}`
            : m.text,
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          image: imagePayload,
        }),
      });
      const json = await res.json();
      const reply = json.answer || json.reply || json.text || json.error || 'Javob olinmadi.';
      setMessages([...nextMessages, { role: 'assistant', text: reply }]);
      setImagePayload(null);
      setImagePreview(null);
    } catch {
      setMessages([
        ...nextMessages,
        { role: 'assistant', text: 'Aloqa xatosi yuz berdi. Qayta urinib ko‘ring.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-40 w-13 h-13 rounded-full bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg flex items-center justify-center text-xl cursor-pointer transition"
        title="AI Yordamchi"
      >
        {open ? '✕' : '✨'}
      </button>

      {open && (
        <div className="fixed bottom-36 right-4 md:bottom-22 md:right-6 z-40 w-[calc(100vw-2rem)] max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-2xl flex flex-col overflow-hidden max-h-[70vh]">
          <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between bg-[var(--bg-elevated)]/60">
            <div>
              <div className="text-sm font-bold text-cyan-400">Tibbiyotbek AI</div>
              {contextLabel && (
                <div className="text-[11px] text-[var(--text-muted)] truncate max-w-[200px]">
                  {contextLabel}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setFeynman((f) => !f)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                feynman
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-[var(--bg-card)] text-[var(--text-muted)] border border-[var(--border-subtle)]'
              }`}
            >
              🧠 Feynman {feynman ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 && (
              <p className="text-xs text-[var(--text-muted)]">
                Farmakologiya bo‘yicha savol bering, retsept/jadval rasmini yuklang yoki Feynman rejimida mavzuni tushuntirib ko‘ring.
              </p>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                className={`p-3 rounded-xl text-xs ${
                  m.role === 'user'
                    ? 'bg-cyan-600/20 border border-cyan-500/30 ml-8'
                    : 'bg-[var(--bg-elevated)]/60 mr-4'
                }`}
              >
                {m.role === 'assistant' ? (
                  <MarkdownView content={m.text} />
                ) : (
                  <span className="whitespace-pre-wrap">{m.text}</span>
                )}
              </div>
            ))}
            {loading && (
              <div className="text-xs text-[var(--text-muted)] animate-pulse">
                Ilmiy manbalar tekshirilmoqda...
              </div>
            )}
          </div>

          {imagePreview && (
            <div className="px-4 py-2 border-t border-[var(--border-subtle)] flex items-center justify-between bg-[var(--bg-elevated)]/40">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imagePreview} alt="Yuklangan rasm" className="h-10 rounded" />
              <button
                type="button"
                onClick={() => {
                  setImagePreview(null);
                  setImagePayload(null);
                }}
                className="text-xs text-red-400 cursor-pointer"
              >
                O‘chirish
              </button>
            </div>
          )}

          <form
            onSubmit={send}
            className="p-3 border-t border-[var(--border-subtle)] flex items-center gap-2"
          >
            <label className="px-2.5 py-2 rounded-xl bg-[var(--bg-elevated)] text-xs cursor-pointer hover:text-cyan-400">
              📷
              <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
            </label>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={feynman ? 'Mavzuni o‘z so‘zingiz bilan tushuntiring...' : 'Savol yozing...'}
              className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-elevated)] text-xs outline-none focus:ring-1 focus:ring-cyan-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-3.5 py-2 rounded-xl bg-cyan-600 text-white text-xs font-semibold hover:bg-cyan-500 disabled:opacity-50 cursor-pointer"
            >
              Yuborish
            </button>
          </form>
        </div>
      )}
    </>
  );
}
