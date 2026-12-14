'use client';

import { useMemo, useState } from 'react';

export type ClueItem = {
  number: number;
  direction: 'across' | 'down';
  row: number;
  col: number;
  clue: string;
  answer: string;
};

export default function CrosswordPlayer({
  title,
  gridSize,
  clues,
}: {
  title: string;
  gridSize: number;
  clues: ClueItem[];
}) {
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);

  const cellMap = useMemo(() => {
    const map = new Map<string, { expected: string; numbers: number[] }>();
    for (const c of clues) {
      const ans = c.answer.toUpperCase();
      for (let i = 0; i < ans.length; i++) {
        const r = c.direction === 'across' ? c.row : c.row + i;
        const col = c.direction === 'across' ? c.col + i : c.col;
        const key = `${r}-${col}`;
        const prev = map.get(key);
        map.set(key, {
          expected: ans[i],
          numbers: i === 0 ? [...(prev?.numbers ?? []), c.number] : prev?.numbers ?? [],
        });
      }
    }
    return map;
  }, [clues]);

  const totalCells = cellMap.size;
  const correctCount = Array.from(cellMap.entries()).filter(
    ([k, v]) => (inputs[k] || '').toUpperCase() === v.expected
  ).length;

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 md:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-cyan-400">🧩 {title}</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setChecked(true)}
            className="px-4 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold cursor-pointer"
          >
            Tekshirish
          </button>
          <button
            type="button"
            onClick={() => {
              setInputs({});
              setChecked(false);
            }}
            className="px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] text-xs cursor-pointer"
          >
            Tozalash
          </button>
        </div>
      </div>

      {checked && (
        <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-xs text-cyan-300">
          Natija: <strong>{correctCount}</strong> / {totalCells} ta katak to‘g‘ri.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[auto_1fr] items-start">
        <div
          className="grid gap-1 bg-[var(--bg-elevated)] p-2 rounded-xl overflow-x-auto"
          style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(28px, 34px))` }}
        >
          {Array.from({ length: gridSize * gridSize }).map((_, idx) => {
            const r = Math.floor(idx / gridSize);
            const c = idx % gridSize;
            const key = `${r}-${c}`;
            const cell = cellMap.get(key);

            if (!cell) {
              return <div key={key} className="w-8 h-8 rounded bg-slate-950/60" />;
            }

            const val = (inputs[key] || '').toUpperCase();
            const isOk = val === cell.expected;

            return (
              <div key={key} className="relative w-8 h-8">
                {cell.numbers.length > 0 && (
                  <span className="pointer-events-none absolute top-0.5 left-0.5 text-[9px] font-bold text-cyan-400 leading-none">
                    {cell.numbers[0]}
                  </span>
                )}
                <input
                  maxLength={1}
                  value={val}
                  onChange={(e) => {
                    setChecked(false);
                    setInputs((prev) => ({
                      ...prev,
                      [key]: e.target.value.toUpperCase(),
                    }));
                  }}
                  className={`w-full h-full text-center font-bold text-xs uppercase rounded border outline-none ${
                    checked
                      ? isOk
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                        : 'bg-red-500/20 border-red-500 text-red-300'
                      : 'bg-[var(--bg-card)] border-[var(--border-subtle)] focus:border-cyan-500'
                  }`}
                />
              </div>
            );
          })}
        </div>

        <div className="space-y-4 text-xs">
          <div>
            <h3 className="font-bold text-cyan-400 mb-1.5">Gorizontal (→)</h3>
            <ul className="space-y-1.5 text-[var(--text-muted)]">
              {clues
                .filter((c) => c.direction === 'across')
                .map((c) => (
                  <li key={`${c.number}-a`}>
                    <strong className="text-[var(--text-main)]">{c.number}.</strong> {c.clue}
                  </li>
                ))}
            </ul>
          </div>
          <div>
            <h3 className="font-bold text-cyan-400 mb-1.5">Vertikal (↓)</h3>
            <ul className="space-y-1.5 text-[var(--text-muted)]">
              {clues
                .filter((c) => c.direction === 'down')
                .map((c) => (
                  <li key={`${c.number}-d`}>
                    <strong className="text-[var(--text-main)]">{c.number}.</strong> {c.clue}
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
