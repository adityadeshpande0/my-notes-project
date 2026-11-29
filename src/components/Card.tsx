import type { ReactNode } from 'react';

/** A plain paper panel with a soft shadow. Add `className` for spacing or layout tweaks. */
export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-card border border-border/60 bg-elevated p-6 shadow-paper ${className}`}
    >
      {children}
    </div>
  );
}
