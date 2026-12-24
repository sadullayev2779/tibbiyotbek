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
  const crClValid =
    age >= 18 &&
    age <= 120 &&
    weight >= 20 &&
    weight <= 300 &&
    cr > 0 &&
    (crUnit === 'umol' ? cr >= 10 && cr <= 2000 : cr >= 0.1 && cr <= 25);
  const rawCrCl = crClValid && crMgDl > 0 ? ((140 - age) * weight) / (72 * crMgDl) : 0;
  const crCl = +(rawCrCl * (sex === 'f' ? 0.85 : 1)).toFixed(1);

  // 2. Pediatrik doza
  const [pedWeight, setPedWeight] = useState(18);
  const [mgPerKg, setMgPerKg] = useState(40);
  const [dosesPerDay, setDosesPerDay] = useState(2);
  const [concMgPer5ml, setConcMgPer5ml] = useState(250);

  const pedValid =
    pedWeight >= 0.5 &&
    pedWeight <= 120 &&
    mgPerKg > 0 &&
    mgPerKg <= 500 &&
    dosesPerDay >= 1 &&
    dosesPerDay <= 6 &&
    concMgPer5ml > 0;
  const dailyMg = pedValid ? +(pedWeight * mgPerKg).toFixed(1) : 0;
  const singleMg = pedValid ? +(dailyMg / dosesPerDay).toFixed(1) : 0;
  const singleMl = pedValid ? +((singleMg * 5) / concMgPer5ml).toFixed(1) : 0;

  // 3. Infuziya tezligi
  const [volMl, setVolMl] = useState(500);
  const [hours, setHours] = useState(4);
  const [dropFactor, setDropFactor] = useState(20);

  const infValid = volMl >= 1 && volMl <= 10000 && hours >= 0.1 && hours <= 72;
  const mlPerHour = infValid ? +(volMl / hours).toFixed(1) : 0;
  const dropsPerMin = infValid ? Math.round((volMl * dropFactor) / (hours * 60)) : 0;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-300">
        <strong>O‘quv ogohlantirishi:</strong> Ushbu kalkulyatorlar faqat ta’lim va mashq maqsadida taqdim etilgan.
        Haqiqiy bemor uchun dozalashda rasmiy klinik protokollar, preparat yo‘riqnomasi va shifokor nazorati shart.
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* 1. Cockcroft-Gault */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3">
          <h3 className="font-bold text-sm text-cyan-400">🧪 Kreatinin klirensi (Cockcroft-Gault)</h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <label className="space-y-1">
              <span className="text-[var(--text-muted)]">Yosh (18–120)</span>
              <input
                type="number"
                min={18}
                max={120}
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[var(--text-muted)]">Vazn (20–300 kg)</span>
              <input
                type="number"
                min={20}
                max={300}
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
                min={0.1}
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
            {!crClValid ? (
              <div className="text-red-400">
                ⚠️ Qiymatlar ruxsat etilgan diapazondan tashqarida (yosh: 18–120, vazn: 20–300 kg, kreatinin: {crUnit === 'umol' ? '10–2000 mkmol/L' : '0.1–25 mg/dL'}).
              </div>
            ) : (
              <>
                <div className="text-lg font-extrabold text-cyan-400">{crCl} mL/min</div>
                <div className="text-[var(--text-muted)] mt-0.5">
                  {crCl < 30
                    ? '⚠️ Og‘ir buyrak yetishmovchiligi — dozani keskin kamaytirish talab etiladi.'
                    : crCl < 60
                      ? '⚠️ O‘rtacha pasayish — buyrak orqali chiqariluvchi dorilarda intervalni uzaytiring.'
                      : '✅ Normal / yengil diapazon.'}
                </div>
              </>
            )}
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
                min={0.5}
                max={120}
                step="0.5"
                value={pedWeight}
                onChange={(e) => setPedWeight(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[var(--text-muted)]">mg/kg/kun</span>
              <input
                type="number"
                min={0.1}
                max={500}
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
                min={1}
                value={concMgPer5ml}
                onChange={(e) => setConcMgPer5ml(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
              />
            </label>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-elevated)]/60 text-xs space-y-1">
            {!pedValid ? (
              <div className="text-red-400">
                ⚠️ To‘g‘ri qiymat kiriting (vazn: 0.5–120 kg, mg/kg: 0.1–500, qabul: 1–6).
              </div>
            ) : (
              <>
                <div>Kunlik jami: <strong className="text-cyan-400">{dailyMg} mg</strong></div>
                <div>1 martalik doza: <strong className="text-cyan-400">{singleMg} mg ({singleMl} mL)</strong></div>
                {(dailyMg > 2000 || singleMg > 1000) && (
                  <div className="text-amber-400 pt-1">
                    ⚠️ Yuqori doza! Kattalar uchun maksimal sutkalik dozadan oshmaganini tekshiring.
                  </div>
                )}
              </>
            )}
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
                min={1}
                max={10000}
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
                min={0.1}
                max={72}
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
            {!infValid ? (
              <div className="text-red-400">
                ⚠️ Hajm (1–10000 mL) va vaqt (0.1–72 soat) diapazonida kiriting.
              </div>
            ) : (
              <>
                <div className="text-lg font-extrabold text-cyan-400">{dropsPerMin} tomchi/daq</div>
                <div className="text-[var(--text-muted)]">Infuzomat tezligi: {mlPerHour} mL/soat</div>
                {(mlPerHour > 1000 || dropsPerMin > 120) && (
                  <div className="text-amber-400 pt-1">
                    ⚠️ Juda yuqori infuziya tezligi — yurak/buyrak yuklamasini qayta tekshiring.
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
