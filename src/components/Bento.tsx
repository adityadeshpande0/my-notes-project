import type { CSSProperties, ReactNode } from 'react';

const TILE = {
  accent: 'bg-accent text-on-accent',
  lime: 'bg-lime text-on-lime',
  ink: 'bg-ink text-on-ink',
  paper: 'bg-elevated text-text shadow-paper',
} as const;

/**
 * A bold "bento" tile: a big rounded block in purple, lime, ink or paper.
 * Used sparingly for highlights (the home hero, a closing call to action).
 * `swirl` adds a faint hand-drawn loop in the corner, as decoration.
 */
export function Bento({
  tone,
  children,
  swirl = false,
  className = '',
  style,
  compact = false,
  as: Tag = 'div',
}: {
  tone: keyof typeof TILE;
  children: ReactNode;
  swirl?: boolean;
  className?: string;
  style?: CSSProperties;
  /** Less padding, for small tiles that sit side by side. */
  compact?: boolean;
  as?: 'div' | 'section' | 'article';
}) {
  return (
    <Tag
      style={style}
      className={`relative overflow-hidden rounded-bento ${compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8'} ${TILE[tone]} ${className}`}
    >
      {swirl && (
        <svg
          aria-hidden="true"
          viewBox="0 0 200 200"
          className="pointer-events-none absolute -top-10 -left-10 size-56 opacity-15"
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          strokeLinecap="round"
        >
          <path d="M40 150c-30-40-10-110 50-115s85 55 50 85-80 10-70-30 60-40 75-10" />
        </svg>
      )}
      <div className="relative h-full">{children}</div>
    </Tag>
  );
}
