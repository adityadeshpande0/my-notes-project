import type { CSSProperties, ReactNode } from 'react';

/** One branch of the tree: its own note, and the notes hanging from it. */
export interface TreeBranch {
  key: string;
  node: ReactNode;
  leaves: { key: string; node: ReactNode }[];
  /** Relative column width on xl screens (default 1). Give busy branches more room. */
  weight?: number;
  /** With `gridLeaves`: how many leaves per row on xl screens (default 2). */
  leafCols?: number;
}

/**
 * A tree of notes with dashed lines between them: a root, its branches, and
 * each branch's leaves. It only does the layout and the lines; you pass the
 * notes in. Used by a collection's Map view (root = collection, branches =
 * modules, leaves = steps) and by the home page (root = the site, branches =
 * collections, leaves = modules).
 *
 * Three shapes, picked by screen width in CSS (.map-* in styles/index.css):
 * - xl and up: top-down, branches side by side under a dashed "bus".
 * - md to xl: left to right, one row per branch with its leaves beside it.
 * - phones: a file tree, leaves nested under each branch.
 *
 * `gridLeaves` lays the leaves out two per row on xl screens, for branches
 * with many leaves (so the tree stays short enough to see at once).
 */
export function TreeMap({
  root,
  branches,
  gridLeaves = false,
}: {
  root: ReactNode;
  branches: TreeBranch[];
  gridLeaves?: boolean;
}) {
  // Column widths, and where the bus line starts and ends: at the middle of
  // the first and last columns, as a percentage of the whole width.
  const weights = branches.map((b) => b.weight ?? 1);
  const total = weights.reduce((a, b) => a + b, 0);
  const busLeft = (weights[0] / 2 / total) * 100;
  const busRight = (weights[weights.length - 1] / 2 / total) * 100;

  return (
    <div className={`map-tree ${gridLeaves ? 'map-tree--grid-leaves' : ''}`}>
      <div className="w-full max-w-xs xl:mx-auto xl:max-w-sm">{root}</div>

      <ol
        className="map-branches mt-10 xl:grid xl:gap-3"
        style={
          {
            gridTemplateColumns: weights.map((w) => `minmax(0, ${w}fr)`).join(' '),
            '--bus-l': `${busLeft}%`, // the CSS draws the bus between these two points
            '--bus-r': `${busRight}%`,
          } as CSSProperties
        }
      >
        {branches.map((b) => (
          <li
            key={b.key}
            className="map-branch"
            style={{ '--leaf-cols': b.leafCols ?? 2 } as CSSProperties}
          >
            {b.node}
            {b.leaves.length > 0 && (
              <ol className="map-leaves">
                {b.leaves.map((l) => (
                  <li key={l.key} className="map-leaf">
                    {l.node}
                  </li>
                ))}
              </ol>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
