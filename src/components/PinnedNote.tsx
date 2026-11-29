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
  className?: string;
}) {
  const t = TONES[tone];
  // A CSS variable carries the tilt, so CSS can reset it on hover / when active.
  const style = { '--tilt': `${tilt}deg` } as CSSProperties;

  const body = (
    <>
      {fastener === 'pin' && <span aria-hidden="true" className={`paper-pin ${t.ink}`} />}
      {fastener === 'tape' && <span aria-hidden="true" className={`paper-tape ${t.ink}`} />}
      <div className={`h-full rounded-[16px] p-5 sm:p-6 ${t.panel}`}>
        {number && (
          <p className={`font-heading text-3xl leading-none font-medium tracking-tight ${t.ink}`}>
            {number}
          </p>
        )}
        {title && (
          <h3 className={`text-xl leading-snug text-text ${number ? 'mt-4' : ''}`}>{title}</h3>
        )}
        {children && <div className="mt-2 leading-relaxed text-muted">{children}</div>}
      </div>
    </>
  );

  const classes = `paper-note relative block rounded-note bg-elevated p-2.5 shadow-paper ${
    active ? 'is-active' : ''
  } ${to ? 'group' : ''} ${className}`;

  return to ? (
    <Link to={to} style={style} className={classes}>
      {body}
    </Link>
  ) : (
    <div style={style} className={classes}>
      {body}
    </div>
  );
}
