import { PinnedNote } from '../../components/PinnedNote';
import { TreeMap } from '../../components/TreeMap';
import { TONES, type Tone } from '../../components/tones';
import type { PathStep } from '../../lib/curriculum';

const pad = (n: number) => String(n).padStart(2, '0');

/** One module as the map needs it. */
export interface MapModule {
  id: string;
  name: string;
  tone: Tone;
  steps: PathStep[];
  written: number;
  read: number;
}

/**
 * The "Map" view of a collection: the whole learning path as a tree of
 * pinned notes, so you can see every step at once without scrolling.
 *
 *   collection
 *   ├── module 1 ── step, step
 *   ├── module 2 ── step, step, step
 *   └── …
 *
 * The layout and lines come from <TreeMap>. Click a step to open its note;
 * planned steps are dashed and can't be opened yet.
 */
export function PathMap({
  title,
  tone,
  modules,
  isRead,
  upNextSlug,
}: {
  title: string;
  tone: Tone;
  modules: MapModule[];
  isRead: (slug: string) => boolean;
  upNextSlug?: string;
}) {
  const total = modules.reduce((n, m) => n + m.steps.length, 0);
  const read = modules.reduce((n, m) => n + m.read, 0);

  return (
    <TreeMap
      root={
        <PinnedNote tone={tone} fastener="tape" title={title}>
          <span className="text-sm">
            {modules.length} modules · {total} steps · {read} read
          </span>
        </PinnedNote>
      }
      branches={modules.map((m, i) => ({
        key: m.id,
        node: <ModuleNote module={m} index={i} />,
        leaves: m.steps.map((s, j) => ({
          key: s.slug,
          node: (
            <StepNote
              step={s}
              tone={m.tone}
              tilt={j % 2 === 0 ? -1 : 1}
              read={isRead(s.slug)}
              upNext={s.slug === upNextSlug}
            />
          ),
        })),
      }))}
    />
  );
}

/** A module on the map: its number, name and how many of its steps you've read. */
function ModuleNote({ module: m, index }: { module: MapModule; index: number }) {
  const t = TONES[m.tone];
  const done = m.written > 0 && m.read === m.written;
  return (
    <div className={`relative z-[1] rounded-[16px] p-3 ${t.panel}`}>
      <p className={`font-mono text-[0.7rem] ${t.ink}`}>Module {pad(index + 1)}</p>
      {/* Long words like "Asynchronous" may break, so narrow columns never overflow. */}
      <p className="mt-0.5 text-[0.95rem] leading-snug font-semibold break-words hyphens-auto">
        {m.name}
      </p>
      <p className={`mt-1 font-mono text-[0.7rem] ${done ? 'text-success' : 'text-muted'}`}>
        {m.written === 0 ? 'coming soon' : `${done ? '✓ ' : ''}${m.read}/${m.written} read`}
      </p>
    </div>
  );
}

/** A step on the map: a small pinned note that opens the article. */
function StepNote({
  step,
  tone,
  tilt,
  read,
  upNext,
}: {
  step: PathStep;
  tone: Tone;
  tilt: number;
  read: boolean;
  upNext: boolean;
}) {
  // Status, always as words as well as colour: "next", "✓", or "soon".
  const badge = upNext ? (
    <span className="rounded-full bg-accent-2 px-1.5 py-px font-mono text-[0.65rem] text-bg">
      next
    </span>
  ) : read ? (
    <span className="font-mono text-[0.7rem] text-success" aria-label="read">
      ✓
    </span>
  ) : !step.href ? (
    <span className="font-mono text-[0.65rem] text-muted">soon</span>
  ) : undefined;

  if (!step.href) {
    return (
      <PinnedNote
        size="sm"
        planned
        tone={tone}
        number={pad(step.step)}
        badge={badge}
        title={step.title}
      />
    );
  }
  return (
    <PinnedNote
      size="sm"
      to={step.href}
      tone={tone}
      tilt={tilt}
      active={upNext}
      number={pad(step.step)}
      badge={badge}
      title={step.title}
      className={upNext ? 'outline-2 outline-offset-2 outline-accent-2' : ''}
    />
  );
}
