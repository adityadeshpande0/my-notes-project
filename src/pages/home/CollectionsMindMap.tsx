import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router';
import { TONES, TRACK_TONES, toneAt } from '../../components/tones';
import { topics } from '../../lib/content';
import { allOutlines } from '../../lib/curriculum';
import { useInView, useMediaQuery, usePageVisible, useReducedMotion } from '../../lib/hooks';
import { TRACKS, type Track } from '../../lib/types';

const OUTLINES = allOutlines(topics);
const WRITTEN = OUTLINES.reduce((n, o) => n + o.written, 0);
const TOTAL = OUTLINES.reduce((n, o) => n + o.total, 0);
const MOST_MODULES = Math.max(...OUTLINES.map((o) => o.groups.length));
const pad = (n: number) => String(n).padStart(2, '0');
/** A tone's ink colour as a CSS value, for SVG strokes. */
const inkOf = (tone: string) => `var(--note-${tone}-ink)`;

// The tour's timing. Each module (and its line) appears STAGGER ms after the
// one before; a collection stays open long enough to watch that and read it.
const STAGGER = 110; // ms between one module and the next
const FIRST_DELAY = 900; // ms before the tour opens the first collection
const stayFor = (modules: number) => 2400 + modules * 300; // ms a collection stays open

interface Edge {
  key: string;
  d: string;
  color: string;
  /** How long to wait before drawing this line in, so lines appear one by one. */
  delay: number;
}

/**
 * The home page's collections as a mind map, with curved lines in each one's
 * colour. It plays a small tour by itself: once the map is on screen, each
 * collection opens in turn and its modules appear one by one, each line
 * drawing in after the last. A bar on the open collection shows when the tour
 * moves on.
 *
 * The reader stays in control: "Pause tour" stops it, and clicking a
 * collection (or Enter on it) stops the tour and opens that one. The tour
 * also waits while the map is off screen or the tab is hidden. With reduced
 * motion there's no tour; the first collection is simply shown open.
 *
 * How the curves are drawn: the notes are laid out with normal CSS (flex
 * columns), then a layout effect measures where each note ended up and draws
 * one SVG path per connection. A ResizeObserver redraws them when the size
 * changes.
 *
 * Wide screens: left to right (site → collections → modules).
 * Phones: an accordion, the open collection's modules curving down under it.
 */
export function CollectionsMindMap() {
  const [open, setOpen] = useState<Track | null>(null);
  const [touring, setTouring] = useState(true); // false once you pause or pick one
  const wide = useMediaQuery('(min-width: 768px)');
  const reducedMotion = useReducedMotion();

  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef);
  const pageVisible = usePageVisible();
  // The tour only moves while it's on, allowed, and someone can see it.
  const running = touring && !reducedMotion && inView && pageVisible;
  // What's actually shown open. With reduced motion and nothing chosen yet,
  // show the first collection rather than an empty map.
  const shown = open ?? (reducedMotion ? OUTLINES[0].track : null);

  // The tour: after a pause, open the next collection (wrapping round to the
  // first). Each time `open` changes the effect runs again and sets the next
  // timer; the cleanup cancels a pending timer if the tour stops meanwhile.
  useEffect(() => {
    if (!running) return;
    const i = OUTLINES.findIndex((o) => o.track === open); // -1 before the first
    const next = OUTLINES[(i + 1) % OUTLINES.length].track;
    const wait = i === -1 ? FIRST_DELAY : stayFor(OUTLINES[i].groups.length);
    const timer = setTimeout(() => setOpen(next), wait);
    return () => clearTimeout(timer);
  }, [running, open]);

  // Every note carries a data-mind="…" label ("root", "c:javascript",
  // "m:javascript:2"), so the effect below can find it and measure it.
  const [edges, setEdges] = useState<Edge[]>([]);

  // useLayoutEffect runs after React has put the notes on the page but before
  // the browser paints, so the lines appear in the same frame as the notes.
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const draw = () => {
      const base = wrap.getBoundingClientRect();
      const box = (key: string) => {
        const r = wrap.querySelector(`[data-mind="${key}"]`)?.getBoundingClientRect();
        return (
          r && {
            l: r.left - base.left,
            r: r.right - base.left,
            t: r.top - base.top,
            b: r.bottom - base.top,
          }
        );
      };
      const next: Edge[] = [];
      // A smooth S-curve that leaves and arrives horizontally (wide screens).
      const across = (a: { x: number; y: number }, b: { x: number; y: number }) => {
        const mx = (a.x + b.x) / 2;
        return `M ${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`;
      };
      // Down from a point, then curving right into the target (phones).
      const down = (a: { x: number; y: number }, b: { x: number; y: number }) =>
        `M ${a.x} ${a.y} C ${a.x} ${b.y}, ${a.x} ${b.y}, ${b.x} ${b.y}`;

      for (const o of OUTLINES) {
        const c = box(`c:${o.track}`);
        if (!c) continue;
        const color = inkOf(TRACK_TONES[o.track]);
        const root = box('root');
        if (wide && root) {
          next.push({
            key: `root-${o.track}`,
            d: across({ x: root.r, y: (root.t + root.b) / 2 }, { x: c.l, y: (c.t + c.b) / 2 }),
            color,
            delay: OUTLINES.indexOf(o) * STAGGER,
          });
        }
        if (o.track !== shown) continue;
        o.groups.forEach((_, i) => {
          const m = box(`m:${o.track}:${i}`);
          if (!m) return;
          const mid = (m.t + m.b) / 2;
          next.push({
            key: `${o.track}-${i}`,
            d: wide
              ? across({ x: c.r + 12, y: (c.t + c.b) / 2 }, { x: m.l, y: mid })
              : down({ x: c.l + 22, y: c.b }, { x: m.l, y: mid }),
            color: inkOf(toneAt(i)),
            delay: i * STAGGER, // the same beat as its module note's fade-in
          });
        });
      }
      setEdges(next);
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [shown, wide]);

  // Picking a collection yourself ends the tour, and opens (or closes) that one.
  const choose = (t: Track) => {
    setTouring(false);
    setOpen(shown === t ? null : t);
  };

  const collectionNode = (o: (typeof OUTLINES)[number], i: number) => {
    const isOpen = shown === o.track;
    const t = TONES[TRACK_TONES[o.track]];
    return (
      <button
        data-mind={`c:${o.track}`}
        type="button"
        aria-expanded={isOpen}
        aria-controls={`mind-${o.track}`}
        onClick={() => choose(o.track)}
        className={`relative flex w-full items-center gap-3 rounded-btn bg-elevated py-3 pr-12 pl-3 text-left md:pr-9 shadow-paper transition-[box-shadow,translate] duration-200 hover:-translate-y-0.5 hover:shadow-paper-lift ${
          isOpen ? 'shadow-paper-lift ring-2 ring-current' : ''
        } ${t.ink}`}
      >
        <span
          className={`grid size-9 shrink-0 place-items-center rounded-[10px] font-mono text-xs ${t.panel}`}
        >
          {pad(i + 1)}
        </span>
        <span className="min-w-0">
          <span className="block leading-snug font-semibold text-text">{TRACKS[o.track].name}</span>
          <span className="block font-mono text-[0.7rem] text-muted">
            {o.groups.length} modules · {o.written}/{o.total} ready
          </span>
        </span>
        {/* The ⊖ / ⊕ circle the lines grow from, like a mind map's branch handle. */}
        <span
          aria-hidden="true"
          className="absolute top-1/2 right-3 grid md:-right-3 size-6 -translate-y-1/2 place-items-center rounded-full border-2 border-current bg-elevated text-sm leading-none font-bold"
        >
          {isOpen ? '−' : '+'}
        </span>
        {/* While the tour runs: a bar filling up until it moves to the next one.
            `key` restarts it whenever the tour resumes. */}
        {isOpen && running && (
          <span
            key={`${o.track}-${running}`}
            aria-hidden="true"
            className="mind-progress absolute inset-x-4 bottom-1.5 h-0.5 rounded-full bg-current"
            style={{ animationDuration: `${stayFor(o.groups.length)}ms` }}
          />
        )}
      </button>
    );
  };

  const moduleList = (o: (typeof OUTLINES)[number]) => (
    <div id={`mind-${o.track}`} className="space-y-2.5">
      {o.groups.map((g, i) => {
        const ready = g.entries.filter((e) => e.href).length;
        const tone = toneAt(i);
        const content = (
          <>
            <span
              aria-hidden="true"
              className={`size-3 shrink-0 rounded-[4px] bg-current ${TONES[tone].ink}`}
            />
            <span className="min-w-0 flex-1 leading-snug">
              <span className={`mr-1.5 font-mono text-[0.7rem] ${TONES[tone].ink}`}>
                {pad(i + 1)}
              </span>
              {g.name}
            </span>
            <span className="shrink-0 font-mono text-[0.7rem] text-muted">
              {ready ? `${ready}/${g.entries.length}` : 'soon'}
            </span>
          </>
        );
        const cls = 'mind-node flex items-center gap-2.5 rounded-btn px-3 py-2 text-sm';
        const style = { '--i': i } as CSSProperties; // stagger the fade-in
        return ready > 0 ? (
          <Link
            key={g.name}
            data-mind={`m:${o.track}:${i}`}
            to={`/${o.track}#module-${i + 1}`}
            style={style}
            className={`${cls} bg-elevated font-medium shadow-paper transition-[box-shadow,translate] hover:-translate-y-0.5 hover:shadow-paper-lift`}
          >
            {content}
          </Link>
        ) : (
          <div
            key={g.name}
            data-mind={`m:${o.track}:${i}`}
            style={style}
            className={`${cls} border-2 border-dashed border-border text-muted`}
          >
            {content}
          </div>
        );
      })}
      <Link
        to={`/${o.track}`}
        className={`mind-node inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium ${TONES[TRACK_TONES[o.track]].panel}`}
        style={{ '--i': o.groups.length } as CSSProperties}
      >
        Open the {TRACKS[o.track].short} path <span aria-hidden="true">→</span>
      </Link>
    </div>
  );

  return (
    <div data-reveal>
      {/* Tour controls. Moving content must be pausable, so the tour always has a Pause. */}
      {!reducedMotion && (
        <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2">
          <button
            type="button"
            onClick={() => setTouring((t) => !t)}
            aria-pressed={!touring}
            className="inline-flex items-center gap-2 rounded-full bg-elevated px-4 py-1.5 text-sm font-medium shadow-paper hover:shadow-paper-lift"
          >
            <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden="true" fill="currentColor">
              {touring ? <path d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path d="M4 2.5v11l9-5.5z" />}
            </svg>
            {touring ? 'Pause tour' : 'Play tour'}
          </button>
          <p className="text-sm text-muted">
            {touring
              ? 'Each collection opens in turn. Click one to stop and explore it.'
              : 'Click a collection to see its modules.'}
          </p>
        </div>
      )}

      <div
        ref={wrapRef}
        className="relative"
        // Reserve room for the biggest collection, so the page below doesn't jump
        // when you move between collections.
        style={wide ? { minHeight: `${MOST_MODULES * 3.1 + 3}rem` } : undefined}
      >
        {/* The connecting lines, behind the notes. pathLength=1 lets CSS "draw" each line in. */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full overflow-visible"
        >
          {edges.map((e) => (
            <path
              key={e.key}
              d={e.d}
              pathLength={1}
              fill="none"
              strokeWidth={2.5}
              strokeLinecap="round"
              className="mind-edge"
              style={{ stroke: e.color, animationDelay: `${e.delay}ms` }}
            />
          ))}
        </svg>

        {wide ? (
          <div className="relative grid min-h-[inherit] grid-cols-[minmax(0,12rem)_minmax(0,19rem)_minmax(0,22rem)] items-center gap-x-16 xl:gap-x-24">
            <div data-mind="root" className="rounded-btn bg-elevated p-4 shadow-paper">
              <p className="font-heading text-lg font-semibold">Stackscape</p>
              <p className="mt-0.5 text-sm text-muted">
                {OUTLINES.length} collections · {TOTAL} steps · {WRITTEN} ready
              </p>
            </div>
            <ul className="space-y-4">
              {OUTLINES.map((o, i) => (
                <li key={o.track}>{collectionNode(o, i)}</li>
              ))}
            </ul>
            <div>
              {shown ? (
                // `key` remounts the list when you switch, replaying its fade-in.
                <div key={shown}>{moduleList(OUTLINES.find((o) => o.track === shown)!)}</div>
              ) : (
                <p className="rounded-btn border-2 border-dashed border-border px-4 py-6 text-center text-sm text-muted">
                  Click a collection to see its modules.
                </p>
              )}
            </div>
          </div>
        ) : (
          // Phones: reserve room for the tallest open collection, so the content
          // below doesn't move while the tour opens and closes them.
          <ul
            className="relative space-y-4"
            style={{ minHeight: `${OUTLINES.length * 5.25 + MOST_MODULES * 2.85 + 3.5}rem` }}
          >
            {OUTLINES.map((o, i) => (
              <li key={o.track}>
                {collectionNode(o, i)}
                {shown === o.track && <div className="mt-4 pl-12">{moduleList(o)}</div>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
