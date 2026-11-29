import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { TONES, type Tone } from './tones';

/**
 * A card that leads somewhere: a pastel panel with a title, a line or two and
 * some tag pills, inside a white frame whose footer is the link ("Explore →").
 */
export function ExploreCard({
  tone,
  title,
  children,
  tags = [],
  to,
  cta,
  kicker,
}: {
  tone: Tone;
  title: ReactNode;
  children?: ReactNode;
  tags?: string[];
  to: string;
  /** The footer link's text. */
  cta: ReactNode;
  /** A small label above the title. */
  kicker?: ReactNode;
}) {
  const t = TONES[tone];
  return (
    <Link
      to={to}
      className="group flex h-full flex-col rounded-note bg-elevated p-2.5 shadow-paper transition-[box-shadow,translate] duration-200 hover:-translate-y-1 hover:shadow-paper-lift"
    >
      <div className={`flex-1 rounded-[16px] p-5 sm:p-6 ${t.panel}`}>
        {kicker && <p className={`mb-2 font-mono text-xs ${t.ink}`}>{kicker}</p>}
        <h3 className="text-2xl leading-tight text-text">{title}</h3>
        {children && <div className="mt-2 leading-relaxed text-muted">{children}</div>}
        {tags.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <li key={tag} className={`rounded-full px-3 py-1 text-sm ${t.pill}`}>
                {tag}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex items-center justify-between gap-4 px-3 pt-3.5 pb-1.5">
        <span className="font-heading font-semibold">{cta}</span>
        <span
          aria-hidden="true"
          className="grid size-9 place-items-center rounded-btn bg-surface transition-colors group-hover:bg-accent group-hover:text-on-accent"
        >
          →
        </span>
      </div>
    </Link>
  );
}
