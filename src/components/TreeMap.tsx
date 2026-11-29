import type { CSSProperties, ReactNode } from 'react';

/** One branch of the tree: its own note, and the notes hanging from it. */
export interface TreeBranch {
  key: string;
  node: ReactNode;
  leaves: { key: string; node: ReactNode }[];
}

/**
 * A tree of notes with dashed lines between them: a root, its branches, and
 * each branch's leaves. It only does the layout and the lines; you pass the
 * notes in. Used by a collection's Map view (root = collection, branches =
 * modules, leaves = steps).
 *
 * Three shapes, picked by screen width in CSS (.map-* in styles/index.css):
 * - xl and up: top-down, branches side by side under a dashed "bus".
 * - md to xl: left to right, one row per branch with its leaves beside it.
 * - phones: a file tree, leaves nested under each branch.
 */
export function TreeMap({ root, branches }: { root: ReactNode; branches: TreeBranch[] }) {
  return (
    <div className="map-tree">
      <div className="w-full max-w-xs xl:mx-auto xl:max-w-sm">{root}</div>

      <ol
        className="map-branches mt-10 xl:grid xl:gap-3"
        style={
          {
            gridTemplateColumns: `repeat(${branches.length}, minmax(0, 1fr))`,
            '--n': branches.length, // the CSS uses this to start and end the bus line
          } as CSSProperties
        }
      >
        {branches.map((b) => (
          <li key={b.key} className="map-branch">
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
