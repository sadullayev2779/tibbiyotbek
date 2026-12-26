"use client";

import { useState } from "react";

interface QaItem {
  id: string;
  text: string;
  createdAt: string;
}

export default function PageExtrasBox({
  bookId,
  bookTitle,
  pageNum,
  totalPages,
}: {
  bookId: string | number;
  bookTitle: string;
  pageNum: number;
  totalPages: number;
}) {
  const [tab, setTab] = useState<"none" | "qa" | "rx" | "report">("none");

  // Q&A izohlari
  const qaKey = `tb_qa_${bookId}_p${pageNum}`;
  const [qaList, setQaList] = useState<QaItem[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = JSON.parse(window.localStorage.getItem(qaKey) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  });
  const [qaInput, setQaInput] = useState("");

  // Retsept mashqi
  const [rxText, setRxText] = useState("Rp.: Tab. Amoxicillini 0,5\nD.t.d. N. 20\nS.: 1 tabletkadan kuniga 3 mahal, ovqatdan keyin.");
  const [rxSaved, setRxSaved] = useState(false);

  // Xato sahifa haqida xabar
  const [reportText, setReportText] = useState("");
  const [reportSent, setReportSent] = useState(false);
  const [progressShared, setProgressShared] = useState(false);

  const addQa = () => {
    const clean = qaInput.trim();
    if (!clean) return;
    const next = [
      { id: String(Date.now()), text: clean, createdAt: new Date().toLocaleDateString() },
      ...qaList,
    ];
    setQaList(next);
    setQaInput("");
    try {
      window.localStorage.setItem(qaKey, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const shareProgress = () => {
    const pct = totalPages > 0 ? Math.round((pageNum / totalPages) * 100) : 0;
    const msg = `Men "${bookTitle}" kitobining ${pageNum}/${totalPages}-sahifasidaman (${pct}%) — Tibbiyotbek AI`;
    navigator.clipboard?.writeText(msg).catch(() => {});
    setProgressShared(true);
    setTimeout(() => setProgressShared(false), 2000);
  };

  return (
    <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/30 px-4 py-2 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setTab(tab === "qa" ? "none" : "qa")}
          className={"px-2.5 py-1 rounded-lg border cursor-pointer " + (tab === "qa" ? "border-cyan-500 bg-cyan-500/15 text-cyan-400" : "border-[var(--border-subtle)]")}
        >
          💬 Savol-javob ({qaList.length})
        </button>
        <button
          type="button"
          onClick={() => setTab(tab === "rx" ? "none" : "rx")}
          className={"px-2.5 py-1 rounded-lg border cursor-pointer " + (tab === "rx" ? "border-emerald-500 bg-emerald-500/15 text-emerald-400" : "border-[var(--border-subtle)]")}
        >
          💊 Retsept mashqi
        </button>
        <button
          type="button"
          onClick={() => setTab(tab === "report" ? "none" : "report")}
          className={"px-2.5 py-1 rounded-lg border cursor-pointer " + (tab === "report" ? "border-rose-500 bg-rose-500/15 text-rose-400" : "border-[var(--border-subtle)]")}
        >
          🚩 Xato sahifa
        </button>
        <button
          type="button"
          onClick={shareProgress}
          className="ml-auto px-2.5 py-1 rounded-lg border border-amber-500/40 text-amber-400 hover:bg-amber-500/10 cursor-pointer"
        >
          {progressShared ? "✓ Nusxalandi" : "📤 Progressni ulashish"}
        </button>
      </div>

      {tab === "qa" && (
        <div className="mt-2.5 space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={qaInput}
              onChange={(e) => setQaInput(e.target.value)}
              placeholder="Shu sahifa bo‘yicha savol yoki izoh yozing..."
              className="flex-1 px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] focus:outline-none focus:border-cyan-500"
            />
            <button
              type="button"
              onClick={addQa}
              className="px-3 py-1.5 rounded-xl bg-cyan-600 text-white font-semibold cursor-pointer"
            >
              Yuborish
            </button>
          </div>
          {qaList.map((q) => (
            <div key={q.id} className="p-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
              <p>{q.text}</p>
              <span className="text-[10px] text-[var(--text-muted)]">{q.createdAt}</span>
            </div>
          ))}
        </div>
      )}

      {tab === "rx" && (
        <div className="mt-2.5 space-y-2">
          <textarea
            value={rxText}
            onChange={(e) => setRxText(e.target.value)}
            rows={4}
            className="w-full font-mono rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3 focus:outline-none focus:border-emerald-500"
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                try {
                  window.localStorage.setItem(`tb_rx_${bookId}_p${pageNum}`, rxText);
                } catch {}
                setRxSaved(true);
                setTimeout(() => setRxSaved(false), 1800);
              }}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-semibold cursor-pointer"
            >
              Retseptni saqlash
            </button>
            {rxSaved && <span className="text-emerald-400">✓ Saqlandi</span>}
          </div>
        </div>
      )}

      {tab === "report" && (
        <div className="mt-2.5 space-y-2">
          <input
            type="text"
            value={reportText}
            onChange={(e) => setReportText(e.target.value)}
            placeholder="Muammoni yozing (masalan: xira, kesilgan, noto‘g‘ri sahifa)..."
            className="w-full px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] focus:outline-none focus:border-rose-500"
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setReportSent(true);
                setReportText("");
                setTimeout(() => setReportSent(false), 2500);
              }}
              className="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-semibold cursor-pointer"
            >
              Xabar berish
            </button>
            {reportSent && <span className="text-emerald-400">✓ Qabul qilindi, rahmat!</span>}
          </div>
        </div>
      )}
    </div>
  );
}
