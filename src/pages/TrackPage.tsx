import { useEffect, useMemo, useRef, type CSSProperties } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { LevelChip } from '../components/LevelChip';
import { PinnedNote } from '../components/PinnedNote';
import { TONES, TRACK_TONES, toneAt, type Tone } from '../components/tones';
import { topics } from '../lib/content';
import { outlineFor, pathFor, pathPosition, type PathStep } from '../lib/curriculum';
import { useActiveHeading, useMediaQuery, useReveal } from '../lib/hooks';
import { useReadingHistory, wasVisited } from '../lib/readingHistory';
import { track as trackEvent } from '../lib/analytics';
import { snakeCell, type SnakeCell } from '../lib/snake';
import { TRACKS, type Track } from '../lib/types';
import { PathMap } from './track/PathMap';

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * A collection's page, drawn as a learning path: a glass header with your
 * progress, a sticky module list to jump around, and inside each module
 * numbered steps laid out as a snake (left → right, down, right → left…). Written steps are cards you can open;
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
  // (The module list takes the left side on wide screens, so at most 3 columns.)
  const sm = useMediaQuery('(min-width: 640px)');
  const xl = useMediaQuery('(min-width: 1280px)');
  const cols = xl ? 3 : sm ? 2 : 1;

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
  const tone = TRACK_TONES[track];

  // Per module: its steps, how many are written and how many you've read.
  const modules = outline.groups.map((g, i) => {
    const steps = path.filter((s) => s.group === g.name);
    return {
      id: `module-${i + 1}`,
      name: g.name,
      tone: toneAt(i),
      steps,
      written: steps.filter((s) => s.href).length,
      read: steps.filter((s) => s.href && wasVisited(history, track, s.slug)).length,
    };
  });
  // Which module you're looking at right now, for the sticky navigation.
  const moduleIds = useMemo(() => modules.map((m) => m.id), [modules.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const activeModule = useActiveHeading(moduleIds, 180);

  // Phones: keep the current module's pill in view in the sideways-scrolling strip.
  // (We scroll only the strip, never the page.)
  // Which view: the step-by-step "path" (default) or the whole-collection "map".
  // It lives in the URL (?view=map), not in state, so a link can open the map
  // directly and the browser's Back button undoes a switch.
  const [params, setParams] = useSearchParams();
  const view = params.get('view') === 'map' ? 'map' : 'path';
  const setView = (v: 'path' | 'map') => setParams(v === 'map' ? { view: 'map' } : {});

  // Arriving with a #hash (e.g. /javascript#module-3 from the home page map):
  // scroll to that module. React Router doesn't do this by itself.
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  const stripRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const strip = stripRef.current;
    const pill = strip?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!strip || !pill) return;
    const target = pill.offsetLeft - (strip.clientWidth - pill.offsetWidth) / 2;
    strip.scrollTo({ left: target, behavior: 'smooth' });
  }, [activeModule]);

  return (
    // `isolate` starts a new stacking layer, so the -z-10 glows sit above the page background.
    <div className="relative isolate">
      {/* Soft colour glows behind the page, so the glass panels have something to frost. */}
      <div
        aria-hidden="true"
        className="glass-glows absolute -inset-x-5 -top-24 -z-10 h-[34rem] sm:-inset-x-8 lg:-inset-x-12"
        style={{ '--glow-1': `var(--note-${tone}-ink)` } as CSSProperties}
      />

      {/* ── Header: a glass panel with the title, the main action and your progress ── */}
      <header className="glass grid gap-8 rounded-bento p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-12">
        <div>
          <p className="mb-4 font-mono text-xs tracking-wider text-muted uppercase">
            #collection · learning path
          </p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">{info.name}</h1>
          <p className="mt-4 max-w-[38rem] text-lg text-muted">{info.tagline}</p>
          {readCount === 0 && (
            <p className="mt-2 max-w-[38rem] text-muted">
              Start at step 1 and go one step at a time; each builds on the last.
            </p>
          )}

          {target?.href && (
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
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

        {/* Progress at a glance: a ring with one number, and one plain sentence. */}
        <div className="flex items-center gap-5 rounded-note border border-border/60 bg-elevated/80 p-5 sm:min-w-[22rem] sm:gap-6 sm:p-6">
          <ProgressRing read={readCount} total={ready.length} />
          <div className="min-w-0">
            <p className="font-mono text-xs tracking-wider text-muted uppercase">Your progress</p>
            <p className="mt-1.5 text-xl leading-snug font-semibold tabular-nums">
              {readCount} of {ready.length} {ready.length === 1 ? 'step' : 'steps'} read
            </p>
            <p className="mt-1 text-sm text-muted">
              {outline.groups.length} modules ·{' '}
              {ready.length === path.length
                ? `all ${path.length} steps written`
                : `${ready.length} of ${path.length} steps written`}
            </p>
            {completed && (
              <p className="mt-3 inline-block rounded-full bg-success/15 px-2.5 py-0.5 font-mono text-xs text-success">
                ✓ Completed
              </p>
            )}
          </div>
        </div>
      </header>

      <ViewSwitch view={view} onChange={setView} />

      {view === 'map' ? (
        <section aria-label={`${info.name} map`} className="mt-10">
          <PathMap
            title={info.name}
            tone={tone}
            modules={modules}
            isRead={(slug) => wasVisited(history, track, slug)}
            upNextSlug={upNext?.slug}
          />
        </section>
      ) : (
        <>
          {/* Phones and tablets: modules as a sticky glass strip under the navbar. */}
          <nav
            ref={stripRef}
            aria-label="Modules"
            className="glass thin-scroll sticky top-[3.8rem] z-30 -mx-5 mt-8 flex gap-2 overflow-x-auto rounded-none border-x-0 px-5 py-2.5 sm:-mx-8 sm:px-8 lg:hidden"
          >
            {modules.map((m, i) => (
              <a
                key={m.id}
                href={`#${m.id}`}
                aria-current={activeModule === m.id ? 'location' : undefined}
                className={`flex shrink-0 items-center gap-2 rounded-full py-1 pr-3 pl-1 text-sm whitespace-nowrap transition-colors ${
                  activeModule === m.id ? 'bg-ink text-on-ink' : 'bg-elevated/80 text-text'
                }`}
              >
                <span
                  className={`grid size-6 place-items-center rounded-full font-mono text-[0.65rem] ${TONES[m.tone].panel} ${TONES[m.tone].ink}`}
                >
                  {pad(i + 1)}
                </span>
                {m.name}
              </a>
            ))}
          </nav>

          <div className="mt-8 grid gap-10 lg:mt-12 lg:grid-cols-[16rem_minmax(0,1fr)] xl:grid-cols-[17rem_minmax(0,1fr)]">
            {/* Wide screens: a sticky glass list of modules beside the path. The one
                you're reading is highlighted; each shows how many steps you've read. */}
            <nav aria-label="Modules" className="hidden lg:block">
              <div className="glass thin-scroll sticky top-24 max-h-[calc(100dvh-7.5rem)] overflow-y-auto rounded-note p-3">
                <p className="px-2 pt-1 pb-2 font-mono text-xs tracking-wider text-muted uppercase">
                  Modules
                </p>
                <ol className="space-y-1">
                  {modules.map((m, i) => {
                    const isActive = activeModule === m.id;
                    const done = m.written > 0 && m.read === m.written;
                    return (
                      <li key={m.id}>
                        <a
                          href={`#${m.id}`}
                          aria-current={isActive ? 'location' : undefined}
                          className={`flex items-center gap-3 rounded-btn px-2 py-2 text-[0.92rem] transition-colors ${
                            isActive ? 'bg-elevated shadow-paper' : 'hover:bg-elevated/70'
                          }`}
                        >
                          <span
                            className={`grid size-7 shrink-0 place-items-center rounded-full font-mono text-[0.7rem] ${TONES[m.tone].panel} ${TONES[m.tone].ink}`}
                          >
                            {done ? '✓' : pad(i + 1)}
                          </span>
                          <span className="min-w-0 flex-1 leading-snug">{m.name}</span>
                          <span
                            className={`font-mono text-[0.7rem] tabular-nums ${done ? 'text-success' : 'text-muted'}`}
                          >
                            {m.written === 0 ? 'soon' : `${m.read}/${m.written}`}
                            <span className="sr-only"> steps read</span>
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </nav>

            {/* ── The path ─────────────────────────────────────── */}
            <div ref={listRef} className="min-w-0 space-y-16">
              {modules.map((m, gi) => (
                <section
                  key={m.id}
                  id={m.id}
                  aria-labelledby={`${m.id}-title`}
                  className="scroll-mt-32 lg:scroll-mt-24"
                >
                  <div
                    data-reveal
                    className="mb-9 flex flex-wrap items-baseline gap-x-4 gap-y-2 border-b border-dashed border-border pb-4"
                  >
                    <span
                      className={`shrink-0 rounded-full px-3 py-1 font-mono text-xs whitespace-nowrap ${TONES[m.tone].panel} ${TONES[m.tone].ink}`}
                    >
                      Module {pad(gi + 1)}
                    </span>
                    <h2 id={`${m.id}-title`} className="text-2xl font-semibold sm:text-3xl">
                      {m.name}
                    </h2>
                    <span className="ml-auto font-mono text-xs text-muted">
                      {m.written === 0 ? 'coming soon' : `${m.read} of ${m.written} read`}
                    </span>
                  </div>

                  <SnakePath
                    steps={m.steps}
                    cols={cols}
                    tone={m.tone}
                    visited={(slug) => wasVisited(history, track, slug)}
                    upNextSlug={upNext?.slug}
                  />
                </section>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/**
 * Path / Map switch: two buttons, the pressed one filled. `aria-pressed` tells
 * screen readers which view is on.
 */
function ViewSwitch({
  view,
  onChange,
}: {
  view: 'path' | 'map';
  onChange: (v: 'path' | 'map') => void;
}) {
  const options = [
    { id: 'path', label: 'Path', hint: 'step by step' },
    { id: 'map', label: 'Map', hint: 'everything at once' },
  ] as const;
  return (
    <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
      <div role="group" aria-label="View" className="glass inline-flex rounded-full p-1">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={view === o.id}
            onClick={() => onChange(o.id)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              view === o.id ? 'bg-ink text-on-ink' : 'text-muted hover:text-text'
            }`}
          >
            {o.id === 'path' ? <PathIcon /> : <MapIcon />}
            {o.label}
          </button>
        ))}
      </div>
      <p className="text-sm text-muted">
        {view === 'map'
          ? 'The whole path at a glance. Click a note to open it.'
          : 'Module by module, with a summary of each step.'}
      </p>
    </div>
  );
}

function PathIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <path d="M2 4h9a2 2 0 010 4H5a2 2 0 000 4h9" strokeLinecap="round" />
    </svg>
  );
}

function MapIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <rect x="6" y="1.5" width="4" height="3" rx="1" />
      <rect x="1.5" y="11.5" width="4" height="3" rx="1" />
      <rect x="10.5" y="11.5" width="4" height="3" rx="1" />
      <path d="M8 4.5V8M3.5 11.5V8h9v3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Reading progress as a ring: a full circle track, and an arc for the share
 * you've read, with the percentage in the middle. The arc is one SVG circle
 * whose dash length is the percentage.
 */
function ProgressRing({ read, total }: { read: number; total: number }) {
  const r = 42;
  const circumference = 2 * Math.PI * r;
  const share = total > 0 ? read / total : 0;
  return (
    <div
      role="progressbar"
      aria-label="Steps read"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={read}
      // The sentence beside the ring says "7 of 14 steps read"; this gives the same to screen readers.
      aria-valuetext={`${read} of ${total} steps read`}
      className="relative size-24 shrink-0"
    >
      <svg viewBox="0 0 100 100" className="size-full -rotate-90">
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          strokeWidth="10"
          style={{ stroke: 'var(--border)' }}
        />
        {/* Only draw the arc once something is read: a zero-length arc with round
            ends would still show as a dot. */}
        {share > 0 && (
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={`${share * circumference} ${circumference}`}
            className="transition-[stroke-dasharray] duration-700"
            style={{ stroke: 'var(--success)' }}
          />
        )}
      </svg>
      {/* Just the percentage in the middle: one big, easy-to-read number. */}
      <span
        aria-hidden="true"
        className="absolute inset-0 grid place-items-center text-xl font-semibold tabular-nums"
      >
        {Math.round(share * 100)}%
      </span>
    </div>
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
