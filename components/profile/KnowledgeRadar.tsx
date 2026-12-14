'use client';

type RadarPoint = { label: string; score: number };

export default function KnowledgeRadar({ items }: { items: RadarPoint[] }) {
  const padded: RadarPoint[] = [...items];
  while (padded.length < 5) {
    padded.push({ label: `Mavzu ${padded.length + 1}`, score: 0 });
  }
  const data = padded.slice(0, 8);
  const n = data.length;
  const cx = 140;
  const cy = 140;
  const maxR = 95;

  const pointAt = (idx: number, ratio: number) => {
    const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio,
    };
  };

  const polyPoints = data
    .map((d, i) => {
      const p = pointAt(i, Math.max(0.08, Math.min(1, d.score / 100)));
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 flex flex-col items-center">
      <h2 className="text-base font-bold text-cyan-400 self-start mb-3">
        🕸️ Bilim Xaritasi (Radar)
      </h2>
      <svg viewBox="0 0 280 280" className="w-full max-w-[300px]">
        {[0.25, 0.5, 0.75, 1].map((r) => {
          const ring = data
            .map((_, i) => {
              const p = pointAt(i, r);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            })
            .join(' ');
          return (
            <polygon
              key={r}
              points={ring}
              fill="none"
              stroke="currentColor"
              className="text-[var(--border-subtle)]"
              strokeWidth="1"
            />
          );
        })}

        {data.map((d, i) => {
          const outer = pointAt(i, 1);
          const lbl = pointAt(i, 1.2);
          return (
            <g key={i}>
              <line
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                stroke="currentColor"
                className="text-[var(--border-subtle)]"
                strokeWidth="1"
              />
              <text
                x={lbl.x}
                y={lbl.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-[var(--text-muted)] text-[9px] font-medium"
              >
                {d.label.length > 14 ? `${d.label.slice(0, 12)}…` : d.label}
              </text>
            </g>
          );
        })}

        <polygon
          points={polyPoints}
          fill="rgba(6, 182, 212, 0.25)"
          stroke="#06b6d4"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}
