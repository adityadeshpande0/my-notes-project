import type { ReactNode } from 'react';
import { TONES, type Tone } from './tones';

// Each kind is a sticky note in its own pastel colour.
const KINDS: Record<'tip' | 'note' | 'warning', { label: string; tone: Tone }> = {
  tip: { label: 'Tip', tone: 'mint' },
  note: { label: 'Note', tone: 'blue' },
  warning: { label: 'Watch out', tone: 'sun' },
};

/**
 * Used inside MDX notes: <Callout kind="tip">...</Callout>
 * Drawn as a sticky note taped to the page: a pastel panel in a white frame.
 * It stays straight (no tilt) so long text is easy to read.
 */
export function Callout({
  kind = 'note',
  title,
  children,
}: {
  kind?: keyof typeof KINDS;
  /** Replaces the default label, e.g. <Callout kind="tip" title="Key idea"> */
  title?: string;
  children: ReactNode;
}) {
  const k = KINDS[kind];
  const t = TONES[k.tone];
  return (
    <aside className="not-prose relative my-9 rounded-note bg-elevated p-2 shadow-paper">
      <span aria-hidden="true" className={`paper-tape ${t.ink}`} style={{ left: '3.5rem' }} />
      <div className={`rounded-[16px] px-5 py-4 ${t.panel}`}>
        <p className={`mb-1.5 font-mono text-xs tracking-wide uppercase ${t.ink}`}>
          {title ?? k.label}
        </p>
        <div className="text-[0.95em] leading-relaxed text-text/85 [&_code]:font-mono [&_code]:text-text">
          {children}
        </div>
      </div>
    </aside>
  );
}
