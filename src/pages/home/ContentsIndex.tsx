import { ExploreCard } from '../../components/ExploreCard';
import { TRACK_TONES } from '../../components/tones';
import { topics } from '../../lib/content';
import { allOutlines } from '../../lib/curriculum';
import { TRACKS } from '../../lib/types';

const OUTLINES = allOutlines(topics);
// Three tags keeps the cards a similar height, so a row of them fits on one screen.
const MAX_TAGS = 3;

/**
 * The home page's collections: one card per collection, in its own colour,
 * with its modules as tags and a link to its learning path.
 */
export function ContentsIndex() {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
      {OUTLINES.map((o, i) => {
        const modules = o.groups.map((g) => g.name);
        const tags = modules.slice(0, MAX_TAGS);
        if (modules.length > MAX_TAGS) tags.push(`+${modules.length - MAX_TAGS} more`);
        return (
          <li key={o.track} data-reveal>
            <ExploreCard
              tone={TRACK_TONES[o.track]}
              kicker={`Part ${i + 1} · ${o.written} of ${o.total} steps ready`}
              title={TRACKS[o.track].name}
              tags={tags}
              to={`/${o.track}`}
              cta="Open the path"
            >
              {TRACKS[o.track].tagline}
            </ExploreCard>
          </li>
        );
      })}
    </ul>
  );
}
