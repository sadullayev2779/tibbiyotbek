'use client';

import { useEffect, useRef, useState } from 'react';

export default function FocusAmbience() {
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.15);
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    if (gainRef.current) {
      gainRef.current.gain.value = volume;
    }
  }, [volume]);

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, []);

  const toggle = () => {
    if (playing) {
      ctxRef.current?.close().catch(() => {});
      ctxRef.current = null;
      gainRef.current = null;
      setPlaying(false);
      return;
    }

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const bufferSize = 2 * ctx.sampleRate;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = buffer.getChannelData(0);

      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 2.5;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 600;

      const gain = ctx.createGain();
      gain.gain.value = volume;

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(0);

      ctxRef.current = ctx;
      gainRef.current = gain;
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  return (
    <div className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/60 px-2.5 py-1.5 text-[11px] text-zinc-200 print:hidden">
      <button
        type="button"
        onClick={toggle}
        className={
          'rounded-lg px-2 py-0.5 font-medium transition ' +
          (playing
            ? 'bg-emerald-600 text-white hover:bg-emerald-500'
            : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700')
        }
      >
        {playing ? '🔇 Fokus to‘xtat' : '🎧 Fokus ovoz'}
      </button>
      {playing && (
        <input
          type="range"
          min={0.02}
          max={0.4}
          step={0.02}
          value={volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          className="h-1 w-16 accent-emerald-500"
          aria-label="Ovoz balandligi"
        />
      )}
    </div>
  );
}
