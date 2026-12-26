"use client";

import { useEffect, useState } from "react";

interface ReminderItem {
  id: string;
  book: string;
  time: string;
  days: string[];
  enabled: boolean;
}

const ALL_DAYS = ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"];

export default function ReadingReminder() {
  const [open, setOpen] = useState(false);
  const [book, setBook] = useState("");
  const [time, setTime] = useState("20:00");
  const [days, setDays] = useState<string[]>(["Du", "Se", "Ch", "Pa", "Ju"]);
  const [items, setItems] = useState<ReminderItem[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = JSON.parse(window.localStorage.getItem("tb_reading_reminders") || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem("tb_reading_reminders", JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  const toggleDay = (d: string) => {
    setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  };

  const addReminder = async () => {
    if (!book.trim() || days.length === 0) return;
    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      try {
        await Notification.requestPermission();
      } catch {
        // ignore
      }
    }
    const next: ReminderItem = {
      id: String(Date.now()),
      book: book.trim(),
      time,
      days,
      enabled: true,
    };
    setItems((prev) => [next, ...prev]);
    setBook("");
    setOpen(false);
  };

  const toggleItem = (id: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, enabled: !it.enabled } : it)));
  };

  const exportIcs = (it: ReminderItem) => {
    const [hh, mm] = it.time.split(":");
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    const dayStr = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
    const dtStart = `${dayStr}T${hh || "20"}${mm || "00"}00`;
    const dtEnd = `${dayStr}T${pad((Number(hh || 20) + 1) % 24)}${mm || "00"}00`;
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Tibbiyotbek AI//Reading Reminder//UZ",
      "BEGIN:VEVENT",
      `SUMMARY:${it.book} — O\u02bbqish vaqti`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      "RRULE:FREQ=DAILY",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${it.book.toLowerCase().replace(/\s+/g, "-")}-eslatma.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  return (
    <section className="mt-10 pt-8 border-t border-[var(--border-subtle)]">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-lg font-bold">⏰ O‘qish eslatmalari</h2>
          <p className="text-xs text-[var(--text-muted)]">
            Vaqti, hafta kunlari va kitobni o‘zingiz belgilang.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="px-3.5 py-2 rounded-xl bg-cyan-600 text-white text-xs font-semibold hover:bg-cyan-500 transition cursor-pointer"
        >
          {open ? "Yopish" : "+ Yangi eslatma"}
        </button>
      </div>

      {open && (
        <div className="mb-5 p-4 rounded-2xl border border-cyan-500/30 bg-[var(--bg-card)] space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">Kitob yoki mavzu</label>
              <input
                type="text"
                value={book}
                onChange={(e) => setBook(e.target.value)}
                placeholder="Masalan: Pharmacology"
                className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm focus:outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">Soat</label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1.5">Hafta kunlari</label>
            <div className="flex flex-wrap gap-1.5">
              {ALL_DAYS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => toggleDay(d)}
                  className={
                    "px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer " +
                    (days.includes(d)
                      ? "border-cyan-500 bg-cyan-600 text-white"
                      : "border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-cyan-500/50")
                  }
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={addReminder}
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 transition cursor-pointer"
          >
            Eslatmani saqlash
          </button>
        </div>
      )}

      {items.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">
          Hozircha eslatmalar yo‘q. &ldquo;+ Yangi eslatma&rdquo; tugmasi orqali qo‘shishingiz mumkin.
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((it) => (
            <div
              key={it.id}
              className="flex items-center justify-between gap-3 p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]"
            >
              <div className="min-w-0">
                <div className={"font-semibold text-sm truncate " + (it.enabled ? "" : "opacity-50 line-through")}>
                  {it.book}
                </div>
                <div className="text-xs text-cyan-400 mt-0.5 font-mono">
                  {it.time} • {it.days.join(", ")}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleItem(it.id)}
                  className={
                    "px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer " +
                    (it.enabled
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                      : "border-[var(--border-subtle)] text-[var(--text-muted)]")
                  }
                >
                  {it.enabled ? "Yoqilgan" : "O‘chiq"}
                </button>
                <button
                  type="button"
                  onClick={() => exportIcs(it)}
                  className="px-2 py-1 rounded-lg text-[11px] border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10 cursor-pointer"
                  title="Kalendarga qo‘shish (.ics)"
                >
                  📅
                </button>
                <button
                  type="button"
                  onClick={() => removeItem(it.id)}
                  className="px-2 py-1 rounded-lg text-[11px] border border-red-500/30 text-red-400 hover:bg-red-500/10 cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
