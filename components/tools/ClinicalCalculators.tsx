'use client';

import { useState } from 'react';

export default function ClinicalCalculators() {
  // 1. Cockcroft-Gault (CrCl)
  const [age, setAge] = useState(55);
  const [weight, setWeight] = useState(72);
  const [cr, setCr] = useState(110);
  const [crUnit, setCrUnit] = useState<'umol' | 'mgdl'>('umol');
  const [sex, setSex] = useState<'m' | 'f'>('m');

  const crMgDl = crUnit === 'umol' ? cr / 88.4 : cr;
  const rawCrCl = crMgDl > 0 ? ((140 - age) * weight) / (72 * crMgDl) : 0;
  const crCl = +(rawCrCl * (sex === 'f' ? 0.85 : 1)).toFixed(1);

  // 2. Pediatrik doza
  const [pedWeight, setPedWeight] = useState(18);
  const [mgPerKg, setMgPerKg] = useState(40);
  const [dosesPerDay, setDosesPerDay] = useState(2);
  const [concMgPer5ml, setConcMgPer5ml] = useState(250);

  const dailyMg = +(pedWeight * mgPerKg).toFixed(1);
  const singleMg = dosesPerDay > 0 ? +(dailyMg / dosesPerDay).toFixed(1) : 0;
  const singleMl = concMgPer5ml > 0 ? +((singleMg * 5) / concMgPer5ml).toFixed(1) : 0;

  // 3. Infuziya tezligi
  const [volMl, setVolMl] = useState(500);
  const [hours, setHours] = useState(4);
  const [dropFactor, setDropFactor] = useState(20);

  const mlPerHour = hours > 0 ? +(volMl / hours).toFixed(1) : 0;
  const dropsPerMin = hours > 0 ? Math.round((volMl * dropFactor) / (hours * 60)) : 0;

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {/* 1. Cockcroft-Gault */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3">
        <h3 className="font-bold text-sm text-cyan-400">🧪 Kreatinin klirensi (Cockcroft-Gault)</h3>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <label className="space-y-1">
            <span className="text-[var(--text-muted)]">Yosh</span>
            <input
              type="number"
              value={age}
              onChange={(e) => setAge(Number(e.target.value))}
              className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[var(--text-muted)]">Vazn (kg)</span>
            <input
              type="number"
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value))}
              className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[var(--text-muted)]">Kreatinin</span>
            <input
              type="number"
              step="0.1"
              value={cr}
              onChange={(e) => setCr(Number(e.target.value))}
              className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[var(--text-muted)]">Birlik</span>
            <select
              value={crUnit}
              onChange={(e) => setCrUnit(e.target.value as 'umol' | 'mgdl')}
              className="w-full px-2 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
            >
              <option value="umol">mkmol/L</option>
              <option value="mgdl">mg/dL</option>
            </select>
          </label>
        </div>
        <div className="flex gap-2 text-xs">
          <button
            type="button"
            onClick={() => setSex('m')}
            className={`flex-1 py-1.5 rounded-lg cursor-pointer ${sex === 'm' ? 'bg-cyan-600 text-white' : 'bg-[var(--bg-elevated)]'}`}
          >
            Erkak
          </button>
          <button
            type="button"
            onClick={() => setSex('f')}
            className={`flex-1 py-1.5 rounded-lg cursor-pointer ${sex === 'f' ? 'bg-cyan-600 text-white' : 'bg-[var(--bg-elevated)]'}`}
          >
            Ayol (×0.85)
          </button>
        </div>
        <div className="p-3 rounded-xl bg-[var(--bg-elevated)]/60 text-xs">
          <div className="text-lg font-extrabold text-cyan-400">{crCl} mL/min</div>
          <div className="text-[var(--text-muted)] mt-0.5">
            {crCl < 30
              ? '⚠️ Og‘ir buyrak yetishmovchiligi — dozani keskin kamaytirish talab etiladi.'
              : crCl < 60
                ? '⚠️ O‘rtacha pasayish — buyrak orqali chiqariluvchi dorilarda intervalni uzaytiring.'
                : '✅ Normal / yengil diapazon.'}
          </div>
        </div>
      </div>

      {/* 2. Pediatrik doza */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3">
        <h3 className="font-bold text-sm text-cyan-400">👶 Pediatrik doza va suspenziya</h3>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <label className="space-y-1">
            <span className="text-[var(--text-muted)]">Bola vazni (kg)</span>
            <input
              type="number"
              value={pedWeight}
              onChange={(e) => setPedWeight(Number(e.target.value))}
              className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[var(--text-muted)]">mg/kg/kun</span>
            <input
              type="number"
              value={mgPerKg}
              onChange={(e) => setMgPerKg(Number(e.target.value))}
              className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[var(--text-muted)]">Kunlik qabul soni</span>
            <input
              type="number"
              min={1}
              max={6}
              value={dosesPerDay}
              onChange={(e) => setDosesPerDay(Number(e.target.value))}
              className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[var(--text-muted)]">Suspenziya (mg / 5 mL)</span>
            <input
              type="number"
              value={concMgPer5ml}
              onChange={(e) => setConcMgPer5ml(Number(e.target.value))}
              className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
            />
          </label>
        </div>
        <div className="p-3 rounded-xl bg-[var(--bg-elevated)]/60 text-xs space-y-1">
          <div>Kunlik jami: <strong className="text-cyan-400">{dailyMg} mg</strong></div>
          <div>1 martalik doza: <strong className="text-cyan-400">{singleMg} mg ({singleMl} mL)</strong></div>
        </div>
      </div>

      {/* 3. Infuziya tezligi */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3">
        <h3 className="font-bold text-sm text-cyan-400">💧 Infuziya tezligi (Tomchi)</h3>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <label className="space-y-1">
            <span className="text-[var(--text-muted)]">Hajm (mL)</span>
            <input
              type="number"
              value={volMl}
              onChange={(e) => setVolMl(Number(e.target.value))}
              className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[var(--text-muted)]">Vaqt (soat)</span>
            <input
              type="number"
              step="0.5"
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
            />
          </label>
          <label className="col-span-2 space-y-1">
            <span className="text-[var(--text-muted)]">Sistema tomchi omili</span>
            <select
              value={dropFactor}
              onChange={(e) => setDropFactor(Number(e.target.value))}
              className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
            >
              <option value={20}>20 tomchi / mL (Standart)</option>
              <option value={15}>15 tomchi / mL (Qon/kolloid)</option>
              <option value={60}>60 tomchi / mL (Mikro-sistema)</option>
            </select>
          </label>
        </div>
        <div className="p-3 rounded-xl bg-[var(--bg-elevated)]/60 text-xs space-y-1">
          <div className="text-lg font-extrabold text-cyan-400">{dropsPerMin} tomchi/daq</div>
          <div className="text-[var(--text-muted)]">Infuzomat tezligi: {mlPerHour} mL/soat</div>
        </div>
      </div>
    </div>
  );
}
