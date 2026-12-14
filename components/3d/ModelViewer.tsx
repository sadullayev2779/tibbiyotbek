'use client';

export default function ModelViewer({
  pubchemCid,
  modelUrl,
  title,
}: {
  pubchemCid: number | null;
  modelUrl: string | null;
  title: string;
}) {
  if (!pubchemCid && !modelUrl) return null;

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden">
      <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
        <span className="text-sm font-semibold text-cyan-400">
          🧬 3D Molekula tuzilishi — {title}
        </span>
        {pubchemCid && (
          <a
            href={`https://pubchem.ncbi.nlm.nih.gov/compound/${pubchemCid}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-[var(--text-muted)] hover:text-cyan-400 underline"
          >
            PubChem CID {pubchemCid}
          </a>
        )}
      </div>

      {pubchemCid ? (
        <iframe
          title={`${title} 3D tuzilishi`}
          src={`https://pubchem.ncbi.nlm.nih.gov/compound/${pubchemCid}#section=3D-Conformer&embed=true`}
          className="w-full h-80 border-0 bg-white"
          loading="lazy"
        />
      ) : (
        <div className="p-6 text-center text-sm text-[var(--text-muted)]">
          3D fayl manzili: <code className="text-cyan-400">{modelUrl}</code>
        </div>
      )}
    </div>
  );
}
