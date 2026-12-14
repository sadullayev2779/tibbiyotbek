'use client';

import { useState } from 'react';

const ANTIDOTES = [
  { poison: 'Paratsetamol', antidote: 'N-atsetilsistein' },
  { poison: 'Morfin / Fentanil', antidote: 'Nalokson' },
  { poison: 'Varfarin', antidote: 'Vitamin K (Fitomenadion)' },
  { poison: 'Geparin', antidote: 'Protamin sulfat' },
  { poison: 'Benzodiazepinlar', antidote: 'Flumazenil' },
];

const RECEPTOR_QUIZ = [
  { drug: 'Propranolol', target: 'Beta-1 va Beta-2 adrenoretseptorlar', options: ['Beta-1 va Beta-2 adrenoretseptorlar', 'H+/K+ ATPaza', 'COX-2 selektiv'] },
  { drug: 'Omeprazol', target: 'H+/K+ ATPaza (proton pompasi)', options: ['GABA-A retseptori', 'H+/K+ ATPaza (proton pompasi)', 'Angiotenzin II retseptori'] },
  { drug: 'Salbutamol', target: 'Beta-2 adrenoretseptorlar (agonist)', options: ['M-xolinoretseptorlar', 'Beta-2 adrenoretseptorlar (agonist)', 'H2 gistamin retseptori'] },
];

const RED_FLAG_CASES = [
  {
    prompt: 'Homiladorlikning 1-trimestri: qaysi dori teratogen (kontraindike)?',
    bad: 'Enalapril (AAF ingibitori)',
    options: ['Metildopa', 'Enalapril (AAF ingibitori)', 'Paratsetamol'],
  },
  {
    prompt: 'Bronxial astma bilan og‘rigan bemorga qaysi dori xavfli?',
    bad: 'Propranolol (noselektiv beta-bloker)',
    options: ['Salbutamol', 'Propranolol (noselektiv beta-bloker)', 'Montelukast'],
  },
];

export default function MiniGames() {
  const [selectedPoison, setSelectedPoison] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [rqIdx, setRqIdx] = useState(0);
  const [rqFeedback, setRqFeedback] = useState<string | null>(null);
  const [rfIdx, setRfIdx] = useState(0);
  const [rfFeedback, setRfFeedback] = useState<string | null>(null);

  const shuffledAntidotes = [...ANTIDOTES].reverse();

  const tryMatch = (antidote: string) => {
    if (!selectedPoison) return;
    const ok = ANTIDOTES.some((a) => a.poison === selectedPoison && a.antidote === antidote);
    if (ok) {
      setMatched((prev) => [...prev, selectedPoison]);
    }
    setSelectedPoison(null);
  };

  const rq = RECEPTOR_QUIZ[rqIdx];
  const rf = RED_FLAG_CASES[rfIdx];

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {/* 1. Antidot juftligi */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-cyan-400">🎯 1. Antidotni top</h3>
          <span className="text-xs text-emerald-400 font-semibold">
            {matched.length}/{ANTIDOTES.length}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="space-y-1.5">
            {ANTIDOTES.map((item) => {
              const done = matched.includes(item.poison);
              return (
                <button
                  key={item.poison}
                  type="button"
                  disabled={done}
                  onClick={() => setSelectedPoison(item.poison)}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg border cursor-pointer ${
                    done
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      : selectedPoison === item.poison
                        ? 'bg-cyan-600 text-white border-cyan-500'
                        : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)]'
                  }`}
                >
                  {item.poison}
                </button>
              );
            })}
          </div>
          <div className="space-y-1.5">
            {shuffledAntidotes.map((item) => {
              const done = matched.includes(item.poison);
              return (
                <button
                  key={item.antidote}
                  type="button"
                  disabled={done}
                  onClick={() => tryMatch(item.antidote)}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg border cursor-pointer ${
                    done
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] hover:border-cyan-500'
                  }`}
                >
                  {item.antidote}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Retseptor viktorinasi */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3">
        <h3 className="font-bold text-sm text-cyan-400">🧬 2. Retseptor sprinti</h3>
        <p className="text-xs">
          Dori: <strong className="text-sm text-[var(--text-main)]">{rq.drug}</strong>
        </p>
        <div className="space-y-1.5 text-xs">
          {rq.options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() =>
                setRqFeedback(opt === rq.target ? '✅ To‘g‘ri!' : `❌ To‘g‘ri javob: ${rq.target}`)
              }
              className="w-full text-left px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-cyan-500 cursor-pointer"
            >
              {opt}
            </button>
          ))}
        </div>
        {rqFeedback && <div className="text-xs font-semibold text-cyan-400">{rqFeedback}</div>}
        <button
          type="button"
          onClick={() => {
            setRqIdx((i) => (i + 1) % RECEPTOR_QUIZ.length);
            setRqFeedback(null);
          }}
          className="text-xs text-[var(--text-muted)] hover:text-cyan-400 underline cursor-pointer"
        >
          Keyingi dori &rarr;
        </button>
      </div>

      {/* 3. Qizil bayroq ovchisi */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3">
        <h3 className="font-bold text-sm text-cyan-400">🚩 3. Qizil bayroq ovchisi</h3>
        <p className="text-xs font-medium">{rf.prompt}</p>
        <div className="space-y-1.5 text-xs">
          {rf.options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() =>
                setRfFeedback(opt === rf.bad ? '✅ Xavfli dori topildi!' : `❌ Xavflisi: ${rf.bad}`)
              }
              className="w-full text-left px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-cyan-500 cursor-pointer"
            >
              {opt}
            </button>
          ))}
        </div>
        {rfFeedback && <div className="text-xs font-semibold text-cyan-400">{rfFeedback}</div>}
        <button
          type="button"
          onClick={() => {
            setRfIdx((i) => (i + 1) % RED_FLAG_CASES.length);
            setRfFeedback(null);
          }}
          className="text-xs text-[var(--text-muted)] hover:text-cyan-400 underline cursor-pointer"
        >
          Keyingi holat &rarr;
        </button>
      </div>
    </div>
  );
}
