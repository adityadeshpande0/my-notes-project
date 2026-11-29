import type { Track } from '../lib/types';

/**
 * The six pastel note colours. Each tone gives a panel background, an "ink"
 * (a darker shade for numbers, pins and tape) and a pill style for tags.
 *
 * Written out as full class names on purpose: Tailwind only generates classes
 * it can find spelled out in the source, so `bg-note-${tone}` would not work.
 */
export type Tone = 'peach' | 'blue' | 'lilac' | 'mint' | 'sun' | 'rose';

export const TONES: Record<Tone, { panel: string; ink: string; pill: string }> = {
  peach: {
    panel: 'bg-note-peach',
    ink: 'text-note-peach-ink',
    pill: 'bg-note-peach-ink/12 text-note-peach-ink',
  },
  blue: {
    panel: 'bg-note-blue',
    ink: 'text-note-blue-ink',
    pill: 'bg-note-blue-ink/12 text-note-blue-ink',
  },
  lilac: {
    panel: 'bg-note-lilac',
    ink: 'text-note-lilac-ink',
    pill: 'bg-note-lilac-ink/12 text-note-lilac-ink',
  },
  mint: {
    panel: 'bg-note-mint',
    ink: 'text-note-mint-ink',
    pill: 'bg-note-mint-ink/12 text-note-mint-ink',
  },
  sun: {
    panel: 'bg-note-sun',
    ink: 'text-note-sun-ink',
    pill: 'bg-note-sun-ink/12 text-note-sun-ink',
  },
  rose: {
    panel: 'bg-note-rose',
    ink: 'text-note-rose-ink',
    pill: 'bg-note-rose-ink/12 text-note-rose-ink',
  },
};

/** A pleasant order to cycle through when a list of cards needs colours. */
export const TONE_CYCLE: Tone[] = ['peach', 'blue', 'lilac', 'mint', 'sun', 'rose'];
export const toneAt = (i: number): Tone => TONE_CYCLE[i % TONE_CYCLE.length];

/** Each collection keeps one colour everywhere it appears. */
export const TRACK_TONES: Record<Track, Tone> = {
  fundamentals: 'blue',
  javascript: 'sun',
  dsa: 'lilac',
  react: 'mint',
};
