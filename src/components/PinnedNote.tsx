import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router';
import { TONES, type Tone } from './tones';

/**
 * A "pinned note": a white paper frame holding a pastel panel, fixed to the
 * page with a pin or a strip of tape and tilted a little, like a note on a
 * board. Give it `to` and the whole note becomes a link that straightens up
 * and lifts on hover.
 *
 * Used for anything read in order: steps, modules, "what's next".
 */
export function PinnedNote({
  tone,
  number,
  title,
  children,
  fastener = 'pin',
  tilt = 0,
  to,
  active = false,
  planned = false,
  badge,
  footer,
  onClick,
  size = 'md',
  className = '',
}: {
  tone: Tone;
  /** Big handwritten-feeling number at the top, e.g. "01". */
  number?: string;
  title?: ReactNode;
  children?: ReactNode;
  fastener?: 'pin' | 'tape' | 'none';
  /** Rotation in degrees. Keep it small: -3 to 3. */
  tilt?: number;
  to?: string;
  /** Draw it straight and lifted, e.g. the step you're on. */
  active?: boolean;
  /** Not written yet: a dashed grey panel instead of the pastel one, no pin. */
  planned?: boolean;
  /** Small status shown on the number's row, e.g. "up next". */
  badge?: ReactNode;
  /** A row pinned to the bottom of the panel, so notes in a row line up. */
  footer?: ReactNode;
  onClick?: () => void;
  /** 'sm' is a compact note (smaller number, title and padding) for maps and trees. */
  size?: 'md' | 'sm';
  className?: string;
}) {
  const sm = size === 'sm';
  const t = TONES[tone];
  const panel = planned ? 'border-2 border-dashed border-border bg-surface' : t.panel;
  const ink = planned ? 'text-muted' : t.ink;
  // A CSS variable carries the tilt, so CSS can reset it on hover / when active.
  const style = { '--tilt': `${tilt}deg` } as CSSProperties;

  const body = (
    <>
      {!planned && fastener === 'pin' && (
        <span aria-hidden="true" className={`paper-pin ${sm ? 'paper-pin--sm' : ''} ${t.ink}`} />
      )}
      {!planned && fastener === 'tape' && (
        <span aria-hidden="true" className={`paper-tape ${sm ? 'paper-tape--sm' : ''} ${t.ink}`} />
      )}
      <div
        className={`flex h-full flex-col ${sm ? 'rounded-[12px] p-3' : 'rounded-[16px] p-5 sm:p-6'} ${panel}`}
      >
        {(number || badge) && (
          <div className={`flex items-start justify-between ${sm ? 'gap-2' : 'gap-3'}`}>
            {number && (
              <p
                className={`font-heading leading-none font-medium tracking-tight ${sm ? 'text-lg' : 'text-3xl'} ${ink}`}
              >
                {number}
              </p>
            )}
            {badge}
          </div>
        )}
        {title && (
          <h3
            className={`leading-snug ${sm ? 'text-[0.85rem]' : 'text-xl'} ${planned ? 'text-muted' : 'text-text'} ${number || badge ? (sm ? 'mt-1.5' : 'mt-4') : ''}`}
          >
            {title}
          </h3>
        )}
        {children && <div className="mt-2 leading-relaxed text-muted">{children}</div>}
        {footer && <div className="mt-auto pt-5">{footer}</div>}
      </div>
    </>
  );

  const classes = `paper-note relative block ${sm ? 'rounded-[16px] p-1.5' : 'rounded-note p-2.5'} ${
    planned ? 'bg-elevated/60' : 'bg-elevated shadow-paper'
  } ${active ? 'is-active' : ''} ${to ? 'group' : ''} ${className}`;

  return to ? (
    <Link to={to} onClick={onClick} style={style} className={classes}>
      {body}
    </Link>
  ) : (
    <div style={style} className={classes}>
      {body}
    </div>
  );
}
