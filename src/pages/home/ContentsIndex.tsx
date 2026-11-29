import { Link } from 'react-router';
import { PinnedNote } from '../../components/PinnedNote';
import { TONES, TRACK_TONES, toneAt } from '../../components/tones';
import { TreeMap } from '../../components/TreeMap';
import { topics } from '../../lib/content';
import { allOutlines } from '../../lib/curriculum';
import { TRACKS } from '../../lib/types';

const OUTLINES = allOutlines(topics);
const WRITTEN = OUTLINES.reduce((n, o) => n + o.written, 0);
const TOTAL = OUTLINES.reduce((n, o) => n + o.total, 0);
const pad = (n: number) => String(n).padStart(2, '0');

/**
 * The home page's collections, drawn as a map: the site at the root, each
 * collection as a branch, and its modules as small pinned notes hanging from
 * it. Same tree and lines as a collection's Map view (<TreeMap>).
 *
 * Click a collection to open its learning path, or a module to open the path
 * at that module. Module colours match the collection pages.
 */
export function ContentsIndex() {
  return (
    <div data-reveal>
      <TreeMap
        gridLeaves
        root={
          <PinnedNote tone="lilac" fastener="tape" title="Stackscape">
            <span className="text-sm">
              {OUTLINES.length} collections · {TOTAL} steps · {WRITTEN} ready
            </span>
          </PinnedNote>
        }
        branches={OUTLINES.map((o, ci) => {
          const t = TONES[TRACK_TONES[o.track]];
          // A collection with many modules gets a wider column, three notes per row.
          const busy = o.groups.length > 5;
          return {
            key: o.track,
            weight: busy ? 2 : 1,
            leafCols: busy ? 3 : 2,
            node: (
              <Link
                to={`/${o.track}`}
                className={`group relative z-[1] block rounded-[16px] p-4 transition-transform hover:-translate-y-0.5 ${t.panel}`}
              >
                <p className={`font-mono text-[0.7rem] ${t.ink}`}>
                  Part {ci + 1} · {o.written} of {o.total} steps ready
                </p>
                <p className="mt-1 font-heading text-lg leading-snug font-semibold">
                  {TRACKS[o.track].name}
                </p>
                <span className="mt-2 inline-flex items-center gap-1 text-sm font-medium group-hover:underline">
                  Open the path <span aria-hidden="true">→</span>
                </span>
              </Link>
            ),
            leaves: o.groups.map((g, gi) => {
              const ready = g.entries.filter((e) => e.href).length;
              const tone = toneAt(gi);
              // Number and name on the first line, how many steps are ready under it.
              // (The count gets its own line so names have the full width and
              // only ever wrap between words.)
              const title = (
                <>
                  <span className="block">
                    <span className={`mr-1.5 font-mono text-[0.7rem] ${TONES[tone].ink}`}>
                      {pad(gi + 1)}
                    </span>
                    {g.name}
                  </span>
                  <span
                    className={`mt-0.5 block font-mono text-[0.65rem] font-normal ${ready ? TONES[tone].ink : 'text-muted'}`}
                  >
                    {ready ? `${ready}/${g.entries.length} ready` : 'coming soon'}
                  </span>
                </>
              );
              return {
                key: g.name,
                node:
                  ready > 0 ? (
                    <PinnedNote
                      size="sm"
                      // Opens the collection page scrolled to this module (TrackPage reads the #hash).
                      to={`/${o.track}#module-${gi + 1}`}
                      tone={tone}
                      tilt={gi % 2 === 0 ? -1 : 1}
                      title={title}
                    />
                  ) : (
                    <PinnedNote size="sm" planned tone={tone} title={title} />
                  ),
              };
            }),
          };
        })}
      />
    </div>
  );
}
