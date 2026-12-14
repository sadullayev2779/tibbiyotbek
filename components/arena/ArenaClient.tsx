'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

type Question = { id: string; question_text: string; options_json: string[] };
type Participant = { user_id: string; display_name: string; score: number; answered_count: number };
type ChatMsg = { id: string; sender_name: string; message: string; created_at: string };

export default function ArenaClient() {
  const [roomId, setRoomId] = useState<string | null>(null);
  const [roomCode, setRoomCode] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [mode, setMode] = useState<'duel' | 'konsilium'>('duel');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [answered, setAnswered] = useState<Record<string, { chosen: number; ok: boolean }>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!roomId) return;
    let active = true;

    const fetchState = async () => {
      const [{ data: parts }, { data: msgs }] = await Promise.all([
        supabase
          .from('duel_participants')
          .select('user_id, display_name, score, answered_count')
          .eq('room_id', roomId)
          .order('score', { ascending: false }),
        supabase
          .from('konsilium_messages')
          .select('id, sender_name, message, created_at')
          .eq('room_id', roomId)
          .order('created_at', { ascending: true }),
      ]);
      if (active) {
        setParticipants((parts as Participant[]) ?? []);
        setMessages((msgs as ChatMsg[]) ?? []);
      }
    };

    fetchState();

    const channel = supabase
      .channel(`arena-${roomId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'duel_participants', filter: `room_id=eq.${roomId}` },
        () => fetchState()
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'konsilium_messages', filter: `room_id=eq.${roomId}` },
        () => fetchState()
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [roomId]);

  const createRoom = async (selectedMode: 'duel' | 'konsilium') => {
    setError(null);
    const { data, error: rpcErr } = await supabase.rpc('create_duel_room', { p_mode: selectedMode });
    if (rpcErr || data?.error) {
      setError(rpcErr?.message || data?.error || 'Xona ochib bo‘lmadi');
      return;
    }
    setMode(selectedMode);
    setRoomId(data.room_id);
    setRoomCode(data.room_code);
    setQuestions(data.questions || []);
    setAnswered({});
  };

  const joinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const { data, error: rpcErr } = await supabase.rpc('join_duel_room', { p_room_code: joinCode });
    if (rpcErr || data?.error) {
      setError(rpcErr?.message || data?.error || 'Xonaga kirib bo‘lmadi');
      return;
    }
    setMode(data.mode);
    setRoomId(data.room_id);
    setRoomCode(data.room_code);
    setQuestions(data.questions || []);
    setAnswered({});
  };

  const answerQuestion = async (qId: string, chosen: number) => {
    if (!roomId || answered[qId]) return;
    const { data } = await supabase.rpc('submit_duel_answer', {
      p_room_id: roomId,
      p_question_id: qId,
      p_chosen: chosen,
    });
    if (data) {
      setAnswered((prev) => ({ ...prev, [qId]: { chosen, ok: Boolean(data.is_correct) } }));
    }
  };

  const sendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomId || !chatInput.trim()) return;
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;
    const { data: prof } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', auth.user.id)
      .single();

    await supabase.from('konsilium_messages').insert({
      room_id: roomId,
      user_id: auth.user.id,
      sender_name: prof?.full_name || 'Talaba',
      message: chatInput.trim(),
    });
    setChatInput('');
  };

  if (!roomId) {
    return (
      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4">
          <h2 className="text-lg font-bold text-cyan-400">⚔️ Yangi xona ochish</h2>
          <p className="text-xs text-[var(--text-muted)]">
            Do‘stingiz bilan 1v1 duel o‘ynang yoki 2–4 kishilik Konsiliumda klinik holatlarni muhokama qiling.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => createRoom('duel')}
              className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold cursor-pointer"
            >
              ⚔️ 1v1 Duel ochish
            </button>
            <button
              type="button"
              onClick={() => createRoom('konsilium')}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
            >
              🩺 Konsilium (2–4 kishi)
            </button>
          </div>
        </div>

        <form
          onSubmit={joinRoom}
          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-cyan-400">🔑 Kod bilan qo‘shilish</h2>
          <input
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value)}
            placeholder="Masalan: TB-4821"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm uppercase"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold cursor-pointer"
          >
            Xonaga kirish
          </button>
          {error && <p className="text-xs text-red-400">{error}</p>}
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs text-[var(--text-muted)]">
            {mode === 'duel' ? '⚔️ 1v1 Duel xonasi' : '🩺 Konsilium xonasi'} • Kod:
          </span>{' '}
          <strong className="font-mono text-base text-cyan-400">{roomCode}</strong>
        </div>
        <button
          type="button"
          onClick={() => setRoomId(null)}
          className="px-3 py-1 rounded-lg bg-[var(--bg-card)] text-xs cursor-pointer"
        >
          Chiqish
        </button>
      </div>

      {/* Jonli hisob */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {participants.map((p) => (
          <div
            key={p.user_id}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 flex items-center justify-between"
          >
            <div>
              <div className="text-sm font-bold">{p.display_name}</div>
              <div className="text-[11px] text-[var(--text-muted)]">{p.answered_count} ta javob</div>
            </div>
            <div className="text-xl font-extrabold text-cyan-400">{p.score}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {questions.map((q, idx) => {
            const ans = answered[q.id];
            return (
              <div
                key={q.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3"
              >
                <div className="text-sm font-semibold">
                  {idx + 1}. {q.question_text}
                </div>
                <div className="space-y-2">
                  {q.options_json.map((opt, oi) => (
                    <button
                      key={oi}
                      type="button"
                      disabled={Boolean(ans)}
                      onClick={() => answerQuestion(q.id, oi)}
                      className={`w-full text-left px-3.5 py-2 rounded-xl border text-xs cursor-pointer ${
                        ans && ans.chosen === oi
                          ? ans.ok
                            ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                            : 'bg-red-500/20 border-red-500 text-red-300'
                          : 'bg-[var(--bg-elevated)]/40 border-[var(--border-subtle)] hover:border-cyan-500'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Konsilium jonli chat */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 flex flex-col h-[420px]">
          <h3 className="text-sm font-bold text-cyan-400 mb-3">💬 Jonli muhokama</h3>
          <div className="flex-1 overflow-y-auto space-y-2 text-xs mb-3">
            {messages.map((m) => (
              <div key={m.id} className="p-2 rounded-xl bg-[var(--bg-elevated)]/50">
                <strong className="text-cyan-400">{m.sender_name}: </strong>
                <span>{m.message}</span>
              </div>
            ))}
          </div>
          <form onSubmit={sendChat} className="flex gap-2">
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Fikr yozing..."
              className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-elevated)] text-xs outline-none"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-xl bg-cyan-600 text-white text-xs font-semibold cursor-pointer"
            >
              Yuborish
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
