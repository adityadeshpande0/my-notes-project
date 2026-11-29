import {
  Suspense,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
  type RefObject,
} from 'react';
import { Link, useParams } from 'react-router';
import type { MDXProps } from 'mdx/types';
import { Card } from '../components/Card';
import { Chip } from '../components/Chip';
import { PinnedNote } from '../components/PinnedNote';
import { TONES, TRACK_TONES } from '../components/tones';
import { LevelChip } from '../components/LevelChip';
import { mdxComponents } from '../components/mdx-components';
import { getNote, getTopic, topics } from '../lib/content';
import { signalNoteReady } from '../app/splash';
import { useReveal } from '../lib/hooks';
import { pathFor, pathPosition, type PathStep } from '../lib/curriculum';
import { markVisited, readHistory, wasVisited } from '../lib/readingHistory';
import { track } from '../lib/analytics';
import { TRACKS, type TopicMeta, type Track } from '../lib/types';
import { NotFoundPage } from './NotFoundPage';
import { NoteSkeleton } from './topic/NoteSkeleton';
import { ReadingProgress } from './topic/ReadingProgress';
import { PathNav } from './topic/PathNav';
import { TableOfContents, type Heading } from './topic/TableOfContents';

interface Outline {
  headings: Heading[];
  minutes: number;
}

export function TopicPage({ track }: { track: Track }) {
  // useParams reads the `:slug` part of the URL, e.g. "binary-search".
  const { slug = '' } = useParams();
  const topic = getTopic(track, slug);
  const Note = getNote(track, slug);

  if (!topic || !Note) return <NotFoundPage />;

  // `key` makes React start fresh (new state, new effects) when the slug changes.
  return <TopicLayout key={slug} topic={topic} Note={Note} />;
}

function TopicLayout({ topic, Note }: { topic: TopicMeta; Note: ComponentType<MDXProps> }) {
  const articleRef = useRef<HTMLElement>(null);
  const [outline, setOutline] = useState<Outline>({ headings: [], minutes: 0 });
  // Where this note sits on its collection's learning path.
  const { current, prev, next, upcoming } = pathPosition(topics, topic.track, topic.slug);
  const trackName = TRACKS[topic.track].name;

  // Remember this step was read, so the path can tick it and offer "continue".
  // Telling analytics "a note was opened" is also a side effect of showing the
  // page (not of a click), so it belongs in an effect too.
  useEffect(() => {
    const isNew = markVisited(topic.track, topic.slug);
    track('note_viewed', {
      track: topic.track,
      slug: topic.slug,
      level: topic.level,
      step: current?.step,
      group: current?.group,
    });
    if (isNew) trackCourseCompletion(topic.track);
    // `current` comes from the slug, so the slug alone decides when this runs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic.track, topic.slug]);

  return (
    <>
      <ReadingProgress target={articleRef} />

      <div className="grid gap-x-12 lg:grid-cols-[13rem_minmax(0,1fr)] xl:grid-cols-[14rem_minmax(0,1fr)] xl:gap-x-16 2xl:grid-cols-[15rem_minmax(0,64rem)_17rem] 2xl:justify-between">
        {/* ── Left: this step and its sections (desktop) ── */}
        <aside className="hidden lg:block" aria-label="This note">
          <div className="thin-scroll sticky top-24 max-h-[calc(100dvh-7.5rem)] overflow-y-auto overscroll-contain pr-2 pb-6">
            <PathNav track={topic.track} slug={topic.slug} headings={outline.headings} />
          </div>
        </aside>

        {/* ── Middle: the note ─────────────────────────────── */}
        <article ref={articleRef} className="min-w-0">
          {/* The note's title card: a big pastel tile in its collection's colour. */}
          <header
            className={`mb-12 rounded-bento p-6 sm:p-10 ${TONES[TRACK_TONES[topic.track]].panel}`}
          >
            <nav aria-label="Breadcrumb" className="mb-5 font-mono text-xs text-muted lg:hidden">
              <Link to={`/${topic.track}`} className="hover:text-text">
                {trackName}
              </Link>
              {current && (
                <>
                  <span aria-hidden="true"> / </span>
                  <span>{current.group}</span>
                </>
              )}
            </nav>
            <p className="mb-5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-muted">
              {current && (
                <span
                  className={`rounded-full bg-elevated px-2.5 py-0.5 ${TONES[TRACK_TONES[topic.track]].ink}`}
                >
                  step {String(current.step).padStart(2, '0')}
                </span>
              )}
              {/* Phones already show the collection and module in the breadcrumb above. */}
              <span className="hidden lg:inline">
                {TRACKS[topic.track].short}
                {current && <> · {current.group}</>}
              </span>
              {outline.minutes > 0 && (
                <span>
                  <span className="hidden lg:inline">· </span>
                  {outline.minutes} min read
                </span>
              )}
            </p>
            <h1 className="max-w-[56rem] text-[2.4rem] leading-[1.06] font-semibold tracking-tight sm:text-[3.25rem] 2xl:text-[3.75rem]">
              {topic.title}
            </h1>
            {topic.summary && (
              <p className="mt-5 max-w-[50rem] text-xl leading-relaxed text-muted">
                {topic.summary}
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-2 2xl:hidden">
              <LevelChip level={topic.level} />
              {topic.complexity?.time && <Chip>time {topic.complexity.time}</Chip>}
              {topic.complexity?.space && <Chip>space {topic.complexity.space}</Chip>}
            </div>
          </header>

          {/* Phones and tablets: the contents list folds away at the top. */}
          {outline.headings.length > 0 && (
            <details className="group mb-10 rounded-note bg-elevated shadow-paper lg:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-3.5 font-mono text-xs tracking-wide text-muted uppercase">
                On this page
                <span className="transition-transform group-open:rotate-180" aria-hidden="true">
                  ▾
                </span>
              </summary>
              <div className="px-5 pb-4">
                <TableOfContents headings={outline.headings} />
              </div>
            </details>
          )}

          {/* The note is a lazy component: Suspense shows the fallback while its chunk downloads. */}
          <Suspense fallback={<NoteSkeleton />}>
            <NoteBody Note={Note} onOutline={setOutline} />
          </Suspense>

          <PathPager
            track={topic.track}
            slug={topic.slug}
            noteLoaded={outline.minutes > 0}
            prev={prev}
            next={next}
            upcoming={upcoming}
          />
        </article>

        {/* ── Right: at a glance (wide screens) ────────────── */}
        <aside className="hidden 2xl:block" aria-label="At a glance">
          <div className="sticky top-24 space-y-8">
            <Card className="p-0">
              <dl className="divide-y divide-border text-sm">
                <GlanceRow label="Level">
                  <LevelChip level={topic.level} />
                </GlanceRow>
                {topic.complexity?.time && (
                  <GlanceRow label="Time">{topic.complexity.time}</GlanceRow>
                )}
                {topic.complexity?.space && (
                  <GlanceRow label="Space">{topic.complexity.space}</GlanceRow>
                )}
                {outline.minutes > 0 && (
                  <GlanceRow label="Reading">{outline.minutes} min</GlanceRow>
                )}
              </dl>
            </Card>

            {topic.tags.length > 0 && (
              <div>
                <p className="mb-3 font-mono text-xs tracking-wide text-muted uppercase">Tags</p>
                <div className="flex flex-wrap gap-1.5">
                  {topic.tags.map((tag) => (
                    <Chip key={tag}>{tag}</Chip>
                  ))}
                </div>
              </div>
            )}

            <p className="text-sm leading-relaxed text-muted">
              <span className="underline decoration-accent/60 decoration-dotted decoration-[1.5px] underline-offset-4">
                Dotted words
              </span>{' '}
              have a short explanation. Hover, tap, or tab to them.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}

/**
 * Renders the note, then reads its headings and word count from the DOM to
 * build the table of contents and reading time. The effect only runs once the
 * lazy note has actually loaded and been put on the page.
 */
function NoteBody({
  Note,
  onOutline,
}: {
  Note: ComponentType<MDXProps>;
  onOutline: (o: Outline) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  // Visuals, code, tables, callouts and section headings fade up as you reach them.
  // Plain paragraphs and lists stay put, so reading never waits on an animation.
  useReveal(ref, ':scope > :not(p, ul, ol)');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const headings = [...el.querySelectorAll('h2[id]')].map((h) => ({
      id: h.id,
      text: h.textContent ?? '',
    }));
    const words = (el.textContent ?? '').trim().split(/\s+/).length;
    onOutline({ headings, minutes: Math.max(1, Math.round(words / 200)) });
    signalNoteReady(); // lets the first-visit loading screen go away
  }, [Note, onOutline]);

  return (
    <div ref={ref} className="prose">
      <Note components={mdxComponents} />
    </div>
  );
}

function GlanceRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3">
      <dt className="text-muted">{label}</dt>
      <dd className="font-mono text-xs text-text">{children}</dd>
    </div>
  );
}

/**
 * The end of a note: where to go next on the path. The next step is the big
 * card. If the very next step isn't written yet, say so, and still offer the
 * next written one (or the way back to the path).
 */
function PathPager({
  track: trackId,
  slug,
  noteLoaded,
  prev,
  next,
  upcoming,
}: {
  track: Track;
  slug: string;
  /** False while the note's lazy chunk downloads (the pager is briefly on screen then). */
  noteLoaded: boolean;
  prev?: PathStep;
  next?: PathStep;
  upcoming?: PathStep;
}) {
  const pad = (n: number) => String(n).padStart(2, '0');
  const upcomingIsPlanned = upcoming && !upcoming.href;
  const tone = TRACK_TONES[trackId];
  const ref = useRef<HTMLElement>(null);
  useFinishedReading(ref, trackId, slug, noteLoaded);
  const go = (to: string, direction: 'prev' | 'next' | 'track') => () =>
    track('path_nav_clicked', { track: trackId, from: slug, to, direction });
  return (
    <nav ref={ref} aria-label="Learning path" className="mt-24">
      <p className="mb-3 font-mono text-xs tracking-wider text-muted uppercase">
        #what&rsquo;s next
      </p>
      <h2 className="mb-10 text-3xl font-semibold tracking-tight">Continue the path</h2>

      {/* Taped notes, like a board of what's next. */}
      <div
        className={`grid items-start gap-8 ${prev || upcomingIsPlanned ? 'sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]' : ''}`}
      >
        <div className="space-y-8">
          {prev && (
            <PinnedNote
              to={prev.href}
              onClick={go(prev.slug, 'prev')}
              tone="blue"
              fastener="tape"
              tilt={-1.2}
              number={`← ${pad(prev.step)}`}
              title={prev.title}
            >
              <span className="text-sm">Previous step</span>
            </PinnedNote>
          )}
          {upcomingIsPlanned && (
            <PinnedNote
              planned
              tone={tone}
              number={pad(upcoming.step)}
              title={upcoming.title}
              badge={
                <span className="rounded-full border border-dashed border-muted/60 px-2.5 py-0.5 font-mono text-[0.7rem]">
                  coming soon
                </span>
              }
            >
              {upcoming.blurb && <span className="text-sm">{upcoming.blurb}</span>}
            </PinnedNote>
          )}
        </div>

        {next ? (
          <PinnedNote
            to={next.href}
            onClick={go(next.slug, 'next')}
            tone={tone}
            fastener="tape"
            tilt={1}
            number={`${pad(next.step)} →`}
            title={next.title}
            badge={
              <span className="rounded-full bg-accent-2 px-2.5 py-0.5 font-mono text-xs text-bg">
                {upcomingIsPlanned ? 'next ready step' : 'next step'}
              </span>
            }
            footer={
              <span className="font-mono text-xs text-muted">
                {next.group} · step {pad(next.step)}
              </span>
            }
          >
            {next.summary && <span className="text-sm">{next.summary}</span>}
          </PinnedNote>
        ) : (
          <PinnedNote
            to={`/${trackId}`}
            onClick={go(trackId, 'track')}
            tone={tone}
            fastener="tape"
            tilt={1}
            title={`See the whole ${TRACKS[trackId].name} path →`}
          >
            <span className="text-sm">You&rsquo;re at the newest step.</span>
          </PinnedNote>
        )}
      </div>
    </nav>
  );
}

/**
 * Sends `note_finished` once, the first time the end of the note scrolls into
 * view. `seconds` is how long the page had been open, a rough "time to read".
 */
function useFinishedReading(
  ref: RefObject<HTMLElement | null>,
  trackId: Track,
  slug: string,
  noteLoaded: boolean,
) {
  const opened = useRef(0);
  useEffect(() => {
    opened.current = performance.now();
  }, [slug]);
  useEffect(() => {
    const el = ref.current;
    // Wait for the note itself: until it loads, the end of the page is in view.
    if (!noteLoaded || !el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      track('note_finished', {
        track: trackId,
        slug,
        seconds: Math.round((performance.now() - opened.current) / 1000),
      });
      io.disconnect();
    });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, trackId, slug, noteLoaded]);
}

/** After a new note is opened: if every written note in the collection is now read, say so. */
function trackCourseCompletion(trackId: Track) {
  const history = readHistory();
  const ready = pathFor(topics, trackId).filter((s) => s.href);
  if (ready.length > 0 && ready.every((s) => wasVisited(history, trackId, s.slug)))
    track('course_completed', { track: trackId, notes: ready.length });
}
