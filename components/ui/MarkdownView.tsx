import React from 'react';

function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[P\d+\]|\[B\]|\[U\])/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-[var(--text-main)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] font-mono text-xs text-cyan-400"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (/^\[(P\d+|B|U)\]$/.test(part)) {
      return (
        <span
          key={idx}
          className="inline-block mx-0.5 px-1.5 py-0.2 rounded bg-cyan-500/15 text-cyan-400 text-[11px] font-semibold align-baseline"
        >
          {part}
        </span>
      );
    }
    return part;
  });
}

export default function MarkdownView({ content }: { content: string }) {
  const lines = content.split('\n');
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (key: string) => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={key} className="list-disc pl-5 space-y-1.5 text-sm md:text-[15px] leading-relaxed text-[var(--text-muted)]">
        {listItems.map((item, i) => (
          <li key={i}>{renderInline(item)}</li>
        ))}
      </ul>
    );
    listItems = [];
  };

  lines.forEach((raw, idx) => {
    const line = raw.trim();
    if (!line) {
      flushList(`list-${idx}`);
      return;
    }
    if (line.startsWith('### ')) {
      flushList(`list-${idx}`);
      blocks.push(
        <h3 key={idx} className="text-base md:text-lg font-bold text-[var(--text-main)] pt-3">
          {renderInline(line.slice(4))}
        </h3>
      );
    } else if (line.startsWith('## ')) {
      flushList(`list-${idx}`);
      blocks.push(
        <h2
          key={idx}
          className="text-lg md:text-xl font-bold text-cyan-400 pt-4 pb-1 border-b border-[var(--border-subtle)]"
        >
          {renderInline(line.slice(3))}
        </h2>
      );
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      listItems.push(line.slice(2));
    } else {
      flushList(`list-${idx}`);
      blocks.push(
        <p key={idx} className="text-sm md:text-[15px] leading-relaxed text-[var(--text-muted)]">
          {renderInline(line)}
        </p>
      );
    }
  });

  flushList('list-end');

  return <div className="space-y-3">{blocks}</div>;
}
