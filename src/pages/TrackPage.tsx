import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { Bento } from '../components/Bento';
import { LevelChip } from '../components/LevelChip';
import { PinnedNote } from '../components/PinnedNote';
import { TONES, toneAt, type Tone } from '../components/tones';
import { topics } from '../lib/content';
import { outlineFor, pathFor, pathPosition, type PathStep } from '../lib/curriculum';
import { useMediaQuery, useReveal } from '../lib/hooks';
import { useReadingHistory, wasVisited } from '../lib/readingHistory';
import { track as trackEvent } from '../lib/analytics';
import { snakeCell, type SnakeCell } from '../lib/snake';
import { TRACKS, type Track } from '../lib/types';

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * A collection's page, drawn as a learning path: modules in order, and inside
 * each one numbered steps laid out as a snake (left → right, down, right → left…). Written steps are cards you can open;
 * planned ones are marked "coming soon". Steps you've read get a tick, and the
 * step to read next is highlighted.
 */
export function TrackPage({ track }: { track: Track }) {
  const info = TRACKS[track];
  const outline = outlineFor(topics, track);
  const path = pathFor(topics, track);
  const history = useReadingHistory();
  const listRef = useRef<HTMLDivElement>(null);
  useReveal(listRef);

  // How many steps fit side by side. The path snakes across that many columns
  // and wraps; on a phone it's a single column, i.e. a plain vertical list.
  const sm = useMediaQuery('(min-width: 640px)');
  const lg = useMediaQuery('(min-width: 1024px)');
  const xl = useMediaQuery('(min-width: 1280px)');
  const cols = xl ? 4 : lg ? 3 : sm ? 2 : 1;

  const ready = path.filter((s) => s.href);
  const readCount = ready.filter((s) => wasVisited(history, track, s.slug)).length;
  const firstWritten = ready[0];
  // Once per visit to this page: which collection, and how far along the reader is.
  useEffect(() => {
    trackEvent('track_viewed', { track, read: readCount, total: ready.length });
    // Only on arrival: reading progress doesn't change while you're on this page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track]);
  // "Up next": the written step after the last one you opened here, or step 1.
  // If you've already reached the newest written step, there is no "up next";
  // the button offers to read it again instead.
  const lastSlug = history.last[track];
  const lastStep = path.find((s) => s.slug === lastSlug && s.href);
  const nextAfterLast = lastStep ? pathPosition(topics, track, lastStep.slug).next : undefined;
  const resuming = Boolean(lastStep);
  const target = resuming ? (nextAfterLast ?? lastStep) : firstWritten;
  const upNext = resuming ? nextAfterLast : firstWritten;
  const buttonLabel = !resuming
    ? 'Start the path'
    : nextAfterLast
      ? `Continue: ${nextAfterLast.title}`
      : `Read again: ${lastStep!.title}`;

  const completed = readCount === path.length && ready.length === path.length;

  return (
    <div>
      {/* ── Header: title and call to action, beside a lime progress tile ── */}
      <header className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
        <div className="lg:col-span-7">
          <p className="mb-4 font-mono text-xs tracking-wider text-muted uppercase">
            #collection · learning path
          </p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">{info.name}</h1>
          <p className="mt-4 max-w-[38rem] text-lg text-muted">{info.tagline}</p>
          {readCount === 0 && (
            <p className="mt-3 max-w-[38rem] text-muted">
              Start at step 1 and go one step at a time; each builds on the last.
            </p>
          )}

          {target?.href && (
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link
                to={target.href}
                className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-medium text-on-ink transition-transform hover:-translate-y-0.5"
              >
                {buttonLabel}
                <span
                  className="transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                >
                  →
                </span>
              </Link>
              {resuming && firstWritten?.href && firstWritten.slug !== target.slug && (
                <Link to={firstWritten.href} className="font-medium text-muted hover:text-text">
                  Start from step 1
                </Link>
              )}
            </div>
          )}
        </div>

        <Bento tone="lime" className="lg:col-span-5">
          <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
            <p className="font-heading text-7xl leading-none font-semibold tracking-tight">
              {readCount > 0 ? readCount : ready.length}
            </p>
            <p className="pb-1 text-lg leading-snug font-semibold">
              {readCount > 0 ? (
                <>
                  of {ready.length} {ready.length === 1 ? 'step' : 'steps'} read
                  {completed && (
                    <span className="ml-2 inline-block rounded-full bg-on-lime px-2.5 py-0.5 align-middle font-mono text-xs text-lime">
                      ✓ Completed
                    </span>
                  )}
                </>
              ) : ready.length === 1 ? (
                'step ready to read'
              ) : (
                'steps ready to read'
              )}
            </p>
          </div>
          <div
            role="progressbar"
            aria-label="Steps read"
            aria-valuemin={0}
            aria-valuemax={ready.length}
            aria-valuenow={readCount}
            className="mt-5 h-2 overflow-hidden rounded-full bg-on-lime/15"
          >
            <div
              className="h-full rounded-full bg-on-lime transition-[width] duration-500"
              style={{ width: `${(readCount / Math.max(ready.length, 1)) * 100}%` }}
            />
          </div>
          <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-1 font-mono text-xs text-on-lime/75">
            <Stat label="modules" value={outline.groups.length} />
            <Stat label="steps" value={path.length} />
            <Stat label="written" value={ready.length} />
          </dl>
        </Bento>
      </header>

      {/* ── Module map: one pill per module, to jump around ── */}
      <nav aria-label="Modules" className="mt-10 mb-16 border-b border-border pb-10">
        <ol className="flex flex-wrap gap-2.5">
          {outline.groups.map((g, i) => {
            const steps = path.filter((s) => s.group === g.name);
            const written = steps.filter((s) => s.href).length;
            const t = TONES[toneAt(i)];
            return (
              <li key={g.name}>
                <a
                  href={`#module-${i + 1}`}
                  className={`flex items-center gap-2.5 rounded-full py-1.5 pr-3 pl-1.5 text-sm transition-transform hover:-translate-y-0.5 ${t.panel}`}
                >
                  <span
                    className={`grid size-6 place-items-center rounded-full bg-elevated font-mono text-[0.7rem] ${t.ink}`}
                  >
                    {pad(i + 1)}
                  </span>
                  <span className="text-text">{g.name}</span>
                  <StepPips
                    steps={steps}
                    tone={toneAt(i)}
                    isRead={(slug) => wasVisited(history, track, slug)}
                  />
                  <span className="sr-only">
                    , {written} of {steps.length} steps ready
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
        <div
          aria-hidden="true"
          className="mt-4 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[0.7rem] text-muted"
        >
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-3 rounded-full bg-success" /> read
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-3 rounded-full bg-muted" /> ready
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-3 rounded-full border border-dashed border-muted" /> coming
            soon
          </span>
        </div>
      </nav>

      {/* ── The path ─────────────────────────────────────── */}
      <div ref={listRef} className="space-y-20">
        {outline.groups.map((g, gi) => {
          const steps = path.filter((s) => s.group === g.name);
          const tone = toneAt(gi);
          return (
            <section
              key={g.name}
              id={`module-${gi + 1}`}
              aria-labelledby={`module-${gi + 1}-title`}
              className="scroll-mt-24"
            >
              <div data-reveal className="mb-10 flex flex-wrap items-baseline gap-x-4 gap-y-2">
                <span
                  className={`shrink-0 rounded-full px-3 py-1 font-mono text-xs whitespace-nowrap ${TONES[tone].panel} ${TONES[tone].ink}`}
                >
                  Module {pad(gi + 1)}
                </span>
                <h2 id={`module-${gi + 1}-title`} className="text-2xl font-semibold sm:text-3xl">
                  {g.name}
                </h2>
              </div>

              <SnakePath
                steps={steps}
                cols={cols}
                tone={tone}
                visited={(slug) => wasVisited(history, track, slug)}
                upNextSlug={upNext?.slug}
              />
            </section>
          );
        })}
      </div>
    </div>
  );
}

/** A number with a small label, for the lime tile's "at a glance" row. */
function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex gap-1.5">
      <dd className="font-semibold text-on-lime">{value}</dd>
      <dt>{label}</dt>
    </div>
  );
}

/** One small pill per step in a module: green = read, ink = ready, dashed = coming soon. */
function StepPips({
  steps,
  tone,
  isRead,
}: {
  steps: PathStep[];
  tone: Tone;
  isRead: (slug: string) => boolean;
}) {
  return (
    // currentColor inside is the module's ink, so "ready" pips match the pill.
    <span aria-hidden="true" className={`flex shrink-0 gap-1 ${TONES[tone].ink}`}>
      {steps.map((s) => (
        <span
          key={s.slug}
          className={`h-1.5 w-3 rounded-full ${
            !s.href
              ? 'border border-dashed border-current opacity-60'
              : isRead(s.slug)
                ? 'bg-success'
                : 'bg-current opacity-50'
          }`}
        />
      ))}
    </span>
  );
}

/**
 * One module's steps as boxes joined by lines, snaking across `cols` columns.
 *
 * The list stays in step order in the HTML (so Tab and screen readers go 1, 2,
 * 3…); only the CSS grid position changes. Each box draws the line *leaving*
 * it: sideways to its neighbour, or down at the end of a row.
 */
function SnakePath({
  steps,
  cols,
  tone,
  visited,
  upNextSlug,
}: {
  steps: PathStep[];
  cols: number;
  tone: Tone;
  visited: (slug: string) => boolean;
  upNextSlug?: string;
}) {
  return (
    <ol
      className="grid gap-x-10 gap-y-14"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
    >
      {steps.map((s, i) => {
        const cell = snakeCell(i, steps.length, cols);
        return (
          <li
            key={s.slug}
            data-reveal
            className="relative flex"
            // Grid lines are 1-based, the layout helper is 0-based.
            style={{ gridRow: cell.row + 1, gridColumn: cell.col + 1 }}
          >
            <Step
              step={s}
              tone={tone}
              tilt={TILTS[i % TILTS.length]}
              visited={visited(s.slug)}
              upNext={s.slug === upNextSlug}
            />
            {cell.exit !== 'end' && <Connector exit={cell.exit} done={visited(s.slug)} />}
          </li>
        );
      })}
    </ol>
  );
}

// Small alternating tilts, so a row of notes looks pinned up by hand.
const TILTS = [-1.2, 1, -0.6, 1.3];

/**
 * The dashed line out of a note, filling the gap (gap-x-10 = 2.5rem across,
 * gap-y-14 = 3.5rem down) to the next one, with a small arrowhead in the
 * middle showing which way to go. It turns green once you've read the step
 * it leaves from.
 */
function Connector({ exit, done }: { exit: Exclude<SnakeCell['exit'], 'end'>; done: boolean }) {
  const place = {
    right: 'top-1/2 left-full w-10 border-t-2',
    left: 'top-1/2 right-full w-10 border-t-2',
    down: 'top-full left-1/2 h-14 border-l-2',
  }[exit];
  const rotate = { right: 0, down: 90, left: 180 }[exit];

  return (
    <span
      aria-hidden="true"
      className={`absolute border-dashed ${place} ${done ? 'border-success/70 text-success' : 'border-muted/40 text-muted'}`}
    >
      <svg
        viewBox="0 0 10 10"
        className="absolute top-1/2 left-1/2 size-3.5 -translate-1/2 rounded-full bg-bg"
        style={{ rotate: `${rotate}deg` }}
      >
        <path d="M3.5 2L6.5 5 3.5 8" fill="none" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    </span>
  );
}

function Step({
  step,
  tone,
  tilt,
  visited,
  upNext,
}: {
  step: PathStep;
  tone: Tone;
  tilt: number;
  visited: boolean;
  upNext: boolean;
}) {
  // Status on the number's row: mint "up next", green tick "read", dashed "coming soon".
  const badge = upNext ? (
    <span className="rounded-full bg-accent-2 px-2.5 py-0.5 font-mono text-xs text-bg">
      up next
    </span>
  ) : visited ? (
    <span className="rounded-full bg-success/15 px-2.5 py-0.5 font-mono text-xs text-success">
      ✓ read
    </span>
  ) : !step.href ? (
    <span className="rounded-full border border-dashed border-muted/60 px-2.5 py-0.5 font-mono text-[0.7rem] text-muted">
      coming soon
    </span>
  ) : undefined;

  if (!step.href) {
    return (
      <PinnedNote
        planned
        tone={tone}
        tilt={0}
        number={pad(step.step)}
        badge={badge}
        title={step.title}
        className="w-full"
      >
        {step.blurb && <p className="text-sm">{step.blurb}</p>}
      </PinnedNote>
    );
  }

  return (
    <PinnedNote
      to={step.href}
      tone={tone}
      tilt={tilt}
      active={upNext}
      number={pad(step.step)}
      badge={badge}
      title={step.title}
      // The step to read next gets a mint outline as well as standing up straight.
      // (An outline, not a `ring`: rings are box-shadows, which the lift shadow would replace.)
      className={`w-full ${upNext ? 'outline-2 outline-offset-4 outline-accent-2' : ''}`}
      footer={
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-text group-hover:text-accent">
            {visited ? 'Read again' : 'Start'} <span aria-hidden="true">→</span>
          </span>
          <span className="ml-auto">{step.level && <LevelChip level={step.level} />}</span>
        </div>
      }
    >
      {step.summary && <p className="line-clamp-3 text-sm">{step.summary}</p>}
    </PinnedNote>
  );
}
