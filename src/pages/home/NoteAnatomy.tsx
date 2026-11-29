import { useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { PinnedNote } from '../../components/PinnedNote';
import type { Tone } from '../../components/tones';

// One tape colour per step, like the notes on a board in the references.
const STEP_TONES: Tone[] = ['peach', 'mint', 'sun', 'blue'];
// Tilts alternate so the notes look pinned up by hand.
const STEP_TILTS = [-1.5, 1.2, -1, 1.5];

/**
 * "How a note works": four taped notes, all visible at once, and a preview of
 * the chosen one beside them. It's a set of tabs: click a note (or use the
 * arrow keys) to see that part of a note. Nothing changes unless you ask, so
 * the reader stays in control.
 */

const PARTS: { title: string; short: string; text: string; preview: () => ReactNode }[] = [
  {
    title: 'Start with a picture in your head',
    short: 'A plain-language image before any jargon.',
    text: 'Every note opens with an everyday picture: a stack of plates, a waiter and a kitchen, a relay race. Hard words get a dotted underline. Hover or tap one for a one-line definition.',
    preview: IntuitionPreview,
  },
  {
    title: 'Watch it run',
    short: 'A visual you play, pause and step through.',
    text: 'Then comes a visual you control. Play it, pause it, step backwards, drag to any moment. Colours mean the same thing on every page, so you only learn them once.',
    preview: VisualPreview,
  },
  {
    title: 'Read the code beside it',
    short: 'The running line lights up as it happens.',
    text: 'The line that is running lights up as the visual moves, so you can see exactly which line caused which change. The code stops being a wall of text.',
    preview: CodePreview,
  },
  {
    title: 'Check yourself',
    short: 'A few questions, each answer explained.',
    text: 'A few questions close every note. Each answer explains why, so a wrong guess still teaches you something.',
    preview: QuizPreview,
  },
];

export function NoteAnatomy() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLDivElement | null)[]>([]);
  const Preview = PARTS[active].preview;

  // Arrow keys move between the notes, like any set of tabs (WAI-ARIA tabs pattern).
  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const dir =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? -1
          : 0;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setActive(i);
      return;
    }
    if (!dir) return;
    e.preventDefault();
    const next = (i + dir + PARTS.length) % PARTS.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:gap-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,32rem)]">
      <div
        role="tablist"
        aria-label="Parts of a note"
        className="grid grid-cols-2 gap-x-3 gap-y-8 pt-3 sm:gap-x-5"
      >
        {PARTS.map((part, i) => (
          // A div with role="tab" (not a <button>) because the note inside is
          // made of block elements, which a <button> may not contain.
          <div
            key={part.title}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            role="tab"
            id={`anatomy-tab-${i}`}
            aria-selected={active === i}
            aria-controls="anatomy-panel"
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKeyDown(e, i)}
            data-reveal
            className="cursor-pointer rounded-note"
          >
            <PinnedNote
              tone={STEP_TONES[i]}
              fastener="tape"
              tilt={STEP_TILTS[i]}
              active={active === i}
              number={String(i + 1).padStart(2, '0')}
              title={part.title}
              // The chosen note stands up straight and says so. The others stay
              // fully readable (no fading), so every option can be scanned.
              badge={
                active === i ? (
                  <span className="rounded-full bg-accent px-2.5 py-0.5 font-mono text-[0.7rem] whitespace-nowrap text-on-accent">
                    <span className="hidden sm:inline">showing </span>→
                  </span>
                ) : undefined
              }
              className="h-full"
            >
              {/* Phones show just the number and title, so the preview stays close. */}
              <span className="hidden sm:inline">{part.short}</span>
            </PinnedNote>
          </div>
        ))}
      </div>

      {/* The chosen part: a preview of it inside a note, and what it means. */}
      <div
        id="anatomy-panel"
        role="tabpanel"
        aria-labelledby={`anatomy-tab-${active}`}
        className="lg:sticky lg:top-24"
      >
        <div aria-hidden="true">
          <Frame step={active}>
            {/* `key` remounts the preview, which replays its entrance animation. */}
            <div key={active} className="anatomy-swap">
              <Preview />
            </div>
          </Frame>
        </div>
        <p key={active} className="anatomy-swap mt-4 leading-relaxed text-muted">
          <span className="font-medium text-text">{PARTS[active].title}.</span> {PARTS[active].text}
        </p>
      </div>
    </div>
  );
}

function Frame({ step, children }: { step: number; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-note border border-border/60 bg-elevated shadow-paper">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5 font-mono text-xs text-muted">
        <span>
          <span className="text-text">a-note</span>.mdx
        </span>
        <span className="flex gap-1.5">
          {PARTS.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 w-5 rounded-full transition-colors duration-300 ${
                i <= step ? 'bg-accent-2' : 'bg-border'
              }`}
            />
          ))}
        </span>
      </div>
      <div className="min-h-[13rem] p-5 sm:p-6">{children}</div>
    </div>
  );
}

// ─── The four little previews: plain HTML and CSS, no libraries ─────────────

function IntuitionPreview() {
  return (
    <div className="space-y-4">
      <p className="leading-relaxed">
        JavaScript has one{' '}
        <span className="underline decoration-accent decoration-dotted decoration-[1.5px] underline-offset-4">
          call stack
        </span>
        . Think of a pile of plates: a new call goes on top, and it always works on the top plate.
      </p>
      <div className="anatomy-pop max-w-[19rem] rounded-btn border border-border bg-bg p-3.5 text-sm">
        <p className="font-mono text-xs text-accent">Call stack</p>
        <p className="mt-1 leading-snug text-muted">
          The list of functions running right now. The newest is on top.
        </p>
      </div>
      <div className="flex flex-col-reverse items-start gap-1.5">
        {['main()', 'greet()', 'console.log()'].map((f, i) => (
          <span
            key={f}
            style={{ '--i': i } as CSSProperties}
            className={`anatomy-plate rounded-full border px-4 py-1 font-mono text-xs ${
              i === 2 ? 'border-accent-2 bg-accent-2/10 text-text' : 'border-border text-muted'
            }`}
          >
            {f}
          </span>
        ))}
      </div>
    </div>
  );
}

function VisualPreview() {
  const bars = [4, 7, 2, 9, 5];
  return (
    <div>
      <div className="flex h-36 items-end gap-2.5">
        {bars.map((v, i) => (
          <div
            key={i}
            className={`flex-1 rounded-t-md ${
              i === 1
                ? 'anatomy-swap-a bg-warn'
                : i === 2
                  ? 'anatomy-swap-b bg-warn'
                  : 'bg-accent/35'
            }`}
            style={{ height: `${v * 10}%` }}
          />
        ))}
      </div>
      <p className="mt-4 border-l-2 border-accent-2 pl-3 text-sm">
        Compare 7 and 2: 7 &gt; 2, so swap.
      </p>
      <div className="mt-4 flex items-center gap-2 font-mono text-xs text-muted">
        <span className="grid size-7 place-items-center rounded-btn border border-border">‹</span>
        <span className="grid h-7 place-items-center rounded-btn bg-accent px-3 font-sans font-semibold text-bg">
          Pause
        </span>
        <span className="grid size-7 place-items-center rounded-btn border border-border">›</span>
        <span className="relative ml-2 h-1 flex-1 rounded-full bg-surface">
          <span className="anatomy-progress absolute inset-y-0 left-0 rounded-full bg-accent-2" />
        </span>
      </div>
    </div>
  );
}

function CodePreview() {
  const lines = [
    'for each pass i',
    '  for j from 0 to n − i − 2',
    '    if a[j] > a[j + 1]',
    '      swap a[j] and a[j + 1]',
    '  if nothing swapped, stop',
  ];
  return (
    <ol className="relative rounded-btn bg-surface py-2 font-mono text-[0.8rem] leading-7">
      {/* One highlight bar that hops from line to line (CSS steps() animation). */}
      <span
        aria-hidden="true"
        className="anatomy-line absolute inset-x-0 top-2 h-7 border-l-2 border-accent-2 bg-accent-2/12"
      />
      {lines.map((line, i) => (
        <li key={i} className="relative flex gap-3 px-3">
          <span className="w-4 text-right text-muted">{i + 1}</span>
          <span className="whitespace-pre">{line}</span>
        </li>
      ))}
    </ol>
  );
}

function QuizPreview() {
  return (
    <div>
      <p className="font-semibold">What does "5" + 3 give?</p>
      <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
        <span className="rounded-btn border border-success bg-success/10 px-3 py-2 text-success">
          ✓ "53"
        </span>
        <span className="rounded-btn border border-border px-3 py-2 text-muted">8</span>
        <span className="rounded-btn border border-border px-3 py-2 text-muted">NaN</span>
        <span className="rounded-btn border border-border px-3 py-2 text-muted">An error</span>
      </div>
      <p className="anatomy-pop mt-4 text-sm text-muted">
        <strong className="text-success">Correct.</strong> + with a string joins text, so 3 becomes
        "3".
      </p>
    </div>
  );
}
