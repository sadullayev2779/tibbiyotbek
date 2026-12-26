"use client";

import { useRef, useState } from "react";

interface ChatMsg {
  id: string;
  text: string;
  time: string;
}

export default function StudyHubPanel({
  bookId,
  pageNum,
}: {
  bookId: string | number;
  pageNum: number;
}) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"voice" | "sticky" | "teacher" | "room">("sticky");

  // Sticky Note (#112)
  const stickyKey = `tb_sticky_${bookId}_p${pageNum}`;
  const [sticky, setSticky] = useState(() => {
    if (typeof window === "undefined") return "";
    try { return window.localStorage.getItem(stickyKey) || ""; } catch { return ""; }
  });
  const [stickyColor, setStickyColor] = useState("bg-amber-300/20 border-amber-400/50");

  // Teacher Annotation & Homework (#51, #53)
  const teacherKey = `tb_teacher_${bookId}_p${pageNum}`;
  const [teacherNote, setTeacherNote] = useState(() => {
    if (typeof window === "undefined") return "";
    try { return window.localStorage.getItem(teacherKey) || ""; } catch { return ""; }
  });

  // Study Room (#93)
  const roomKey = `tb_room_${bookId}`;
  const [roomMsgs, setRoomMsgs] = useState<ChatMsg[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const r = JSON.parse(window.localStorage.getItem(roomKey) || "[]");
      return Array.isArray(r) ? r : [];
    } catch { return []; }
  });
  const [roomInput, setRoomInput] = useState("");

  // Voice Note (#79)
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRec = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      mediaRef.current = mr;
      mr.start();
      setRecording(true);
    } catch {
      setRecording(false);
    }
  };

  const stopRec = () => {
    mediaRef.current?.stop();
    setRecording(false);
  };

  return (
    <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/30 px-4 py-2 text-xs">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="font-semibold text-violet-400 hover:underline cursor-pointer"
      >
        {open ? "▼ Study Hub yashirish" : "🚀 Study Hub (Sticky, Ovozli izoh, Ustoz izohi, O‘qish xonasi)"}
      </button>

      {open && (
        <div className="mt-2.5 space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "sticky", label: "🗒 Sticky Note" },
                { id: "voice", label: "🎤 Ovozli izoh" },
                { id: "teacher", label: "👨‍🏫 Ustoz izohi" },
                { id: "room", label: "👥 O‘qish xonasi" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={"px-2.5 py-1 rounded-lg border cursor-pointer " + (tab === t.id ? "border-violet-500 bg-violet-500/15 text-violet-300 font-semibold" : "border-[var(--border-subtle)]")}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === "sticky" && (
            <div className={"p-3 rounded-xl border " + stickyColor}>
              <div className="flex items-center gap-1.5 mb-2">
                <button type="button" onClick={() => setStickyColor("bg-amber-300/20 border-amber-400/50")} className="w-4 h-4 rounded-full bg-amber-400 cursor-pointer" />
                <button type="button" onClick={() => setStickyColor("bg-emerald-300/20 border-emerald-400/50")} className="w-4 h-4 rounded-full bg-emerald-400 cursor-pointer" />
                <button type="button" onClick={() => setStickyColor("bg-sky-300/20 border-sky-400/50")} className="w-4 h-4 rounded-full bg-sky-400 cursor-pointer" />
              </div>
              <textarea
                rows={2}
                value={sticky}
                onChange={(e) => {
                  setSticky(e.target.value);
                  try { window.localStorage.setItem(stickyKey, e.target.value); } catch {}
                }}
                placeholder="Rangli yopishqoq eslatma..."
                className="w-full bg-transparent outline-none"
              />
            </div>
          )}

          {tab === "voice" && (
            <div className="flex flex-wrap items-center gap-2">
              {!recording ? (
                <button type="button" onClick={startRec} className="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-semibold cursor-pointer">
                  ● Yozishni boshlash
                </button>
              ) : (
                <button type="button" onClick={stopRec} className="px-3 py-1.5 rounded-xl bg-zinc-700 text-white font-semibold cursor-pointer">
                  ■ To‘xtatish
                </button>
              )}
              {audioUrl && <audio controls src={audioUrl} className="h-8" />}
            </div>
          )}

          {tab === "teacher" && (
            <textarea
              rows={2}
              value={teacherNote}
              onChange={(e) => {
                setTeacherNote(e.target.value);
                try { window.localStorage.setItem(teacherKey, e.target.value); } catch {}
              }}
              placeholder="O‘qituvchi izohi yoki uyga vazifa topshirig‘i (masalan: 120–145-sahifalar, muddat: Juma)..."
              className="w-full rounded-xl border border-cyan-500/40 bg-[var(--bg-card)] p-2.5 focus:outline-none focus:border-cyan-400"
            />
          )}

          {tab === "room" && (
            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={roomInput}
                  onChange={(e) => setRoomInput(e.target.value)}
                  placeholder={`${pageNum}-sahifa bo‘yicha guruhga xabar...`}
                  className="flex-1 px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const clean = roomInput.trim();
                    if (!clean) return;
                    const next = [{ id: String(Date.now()), text: `[${pageNum}-sahifa] ${clean}`, time: new Date().toLocaleTimeString().slice(0, 5) }, ...roomMsgs].slice(0, 20);
                    setRoomMsgs(next);
                    setRoomInput("");
                    try { window.localStorage.setItem(roomKey, JSON.stringify(next)); } catch {}
                  }}
                  className="px-3 py-1.5 rounded-xl bg-violet-600 text-white font-semibold cursor-pointer"
                >
                  Yuborish
                </button>
              </div>
              <div className="max-h-28 overflow-auto space-y-1">
                {roomMsgs.map((m) => (
                  <div key={m.id} className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] flex justify-between gap-2">
                    <span>{m.text}</span>
                    <span className="text-[10px] text-[var(--text-muted)] shrink-0">{m.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
