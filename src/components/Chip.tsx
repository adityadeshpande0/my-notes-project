import type { ReactNode } from 'react';

// Filled pills, tinted with their colour (like tags on the pastel cards).
const TONES = {
  neutral: 'bg-surface text-muted',
  accent: 'bg-accent/12 text-accent',
  mint: 'bg-accent-2/12 text-accent-2',
  amber: 'bg-warn/12 text-warn',
} as const;

export function Chip({
  children,
  tone = 'neutral',
}: {
  children: ReactNode;
  tone?: keyof typeof TONES;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-xs ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}
