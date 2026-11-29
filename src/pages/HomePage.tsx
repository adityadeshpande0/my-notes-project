import { useRef, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Bento } from '../components/Bento';
import { Card } from '../components/Card';
import { ExploreCard } from '../components/ExploreCard';
import { PinnedNote } from '../components/PinnedNote';
import { toneAt, type Tone } from '../components/tones';
import { topics } from '../lib/content';
import { allOutlines } from '../lib/curriculum';
import { useReveal } from '../lib/hooks';
import { topicsForTrack } from '../lib/topics';
import { TRACK_IDS } from '../lib/types';
import { CollectionsMindMap } from './home/CollectionsMindMap';
import { HeroDemo } from './home/HeroDemo';
import { NoteAnatomy } from './home/NoteAnatomy';

// "Start with…" points at the first note of the first track that has one.
const firstNote = TRACK_IDS.map((track) => topicsForTrack(topics, track)[0]).find(Boolean);
// Long titles like "From Code to Electrons: How Your Program Really Runs" get shortened for the button.
const firstNoteLabel = firstNote?.title.split(':')[0];

// Totals across every collection, for the lime tile in the hero.
const OUTLINES = allOutlines(topics);
const WRITTEN = OUTLINES.reduce((n, o) => n + o.written, 0);
const PLANNED = OUTLINES.reduce((n, o) => n + o.total, 0) - WRITTEN;

/** Readers this is built for, each with a concrete first note. */
const READERS = [
  {
    who: 'You are learning to code',
    need: 'You can follow a tutorial, but you could not explain why the code works.',
    help: 'Start with the language itself: what JavaScript is, and how one call stack keeps a page responsive.',
    to: '/javascript/what-is-javascript',
    cta: 'JavaScript Basics',
    tone: 'peach',
    tags: ['Call stack', 'Event loop', 'Playground'],
  },
  {
    who: 'You have a coding interview coming',
    need: 'You have memorised sorts and searches, then blanked when asked to trace one.',
    help: 'Every algorithm here runs one comparison at a time, so you can trace it before you have to explain it.',
    to: '/dsa/arrays-and-big-o',
    cta: 'Arrays and Big-O',
    tone: 'blue',
    tags: ['Big-O', 'Sorting', 'Tracing'],
  },
  {
    who: 'You write code, but the machine is a black box',
    need: 'You ship features, yet “what happens when this runs” stays vague.',
    help: 'Follow one line of code down through the compiler, the CPU and logic gates to electrons.',
    to: '/fundamentals/from-code-to-electrons',
    cta: 'From Code to Electrons',
    tone: 'lilac',
    tags: ['Compilers', 'CPU', 'Logic gates'],
  },
] satisfies { tone: Tone; tags: string[]; [k: string]: unknown }[];

/** The practical facts, stated plainly. */
const SPECS: [string, string][] = [
  ['Price', 'Free. No ads, no paywall, nothing to unlock.'],
  ['Account', 'None. Open a page and start reading.'],
  ['Screens', 'Phones from 360px wide up to large monitors.'],
  ['Keyboard', 'Every visual works without a mouse. Space plays, arrows step.'],
  ['Motion', 'Follows your system’s reduce-motion setting. 3D falls back to 2D.'],
  ['Colour', 'Dark and light themes. Every colour also has a shape or label.'],
  ['Speed', 'Under 200 KB of JavaScript on first load. 3D only loads when you reach it.'],
  ['Safety', 'Code you type in a playground runs in a sealed sandbox.'],
];

// Newest first. Add a line whenever something worth mentioning ships.
// Only the newest few are shown, so the section fits on one screen.
const LOG_SHOWN = 4;
const LOG = [
  {
    date: '22 Nov 2026',
    text: 'Collections are now learning paths. Each topic is a numbered step, the sidebar shows where you are, and every note ends with the next step.',
  },
  {
    date: '21 Nov 2026',
    text: 'Every track is now split into groups. Hover a track in the navbar, or open the menu on a phone, to see all of it.',
  },
  {
    date: '21 Nov 2026',
    text: 'New JavaScript track. First note: JavaScript Basics, with an event loop you can step through and a sandboxed playground.',
  },
  {
    date: '20 Nov 2026',
    text: 'First long read: From Code to Electrons. Eight interactive visuals, from compiler to transistor.',
  },
  {
    date: '20 Nov 2026',
    text: 'Live bubble sort on the front page. Press the arrows, it waits for you.',
  },
  { date: '20 Nov 2026', text: 'First note written: Arrays and Big-O.' },
  { date: '20 Nov 2026', text: 'The site exists. Dark mode works. Light mode too.' },
];

export function HomePage() {
  const pageRef = useRef<HTMLDivElement>(null);
  useReveal(pageRef); // everything marked `data-reveal` below fades up on scroll

  return (
    <div ref={pageRef} className="space-y-24 sm:space-y-32">
      {/* ── Hero: fits in one screen on laptops and desktops ──
          Left: what this is + the one main action, with two small proof tiles under it.
          Right: the live demo, the thing that makes the promise real.
          Reading order follows a "Z": headline → demo → button → tiles. */}
      <section
        aria-labelledby="hero-heading"
        className="relative grid gap-4 lg:-mt-4 lg:grid-cols-12 lg:gap-6"
      >
        <div className="flex flex-col lg:col-span-6 lg:row-start-1">
          <p
            className="stagger inline-flex w-fit rounded-full bg-elevated px-3 py-1 font-mono text-xs text-muted shadow-paper"
            style={order(0)}
          >
            a visual notebook for code
          </p>
          {/* Each word is its own span so they can rise in one after another. */}
          <h1
            id="hero-heading"
            className="mt-4 text-[2.6rem] leading-[1.04] font-semibold tracking-tight sm:text-[3.4rem] lg:text-[3.6rem] xl:text-[4.4rem]"
          >
            <Word i={1}>Notes</Word> <Word i={2}>you</Word> <Word i={3}>can</Word>{' '}
            <Word i={4}>press</Word>{' '}
            {/* "play on." never splits, so "on." can't end up alone on a line. */}
            <span className="whitespace-nowrap">
              <span
                style={order(5)}
                className="key-pop inline-flex translate-y-[-0.08em] items-center gap-[0.25em] rounded-full bg-lime px-[0.4em] py-[0.04em] align-middle text-[0.62em] font-semibold text-on-lime"
              >
                <svg viewBox="0 0 24 24" className="size-[0.7em]" aria-hidden="true">
                  <path d="M7 4.5v15l12.5-7.5z" fill="currentColor" />
                </svg>
                play
              </span>{' '}
              <Word i={6}>on.</Word>
            </span>
          </h1>
          <p
            style={order(6)}
            className="stagger mt-5 max-w-[34rem] text-lg leading-relaxed text-muted"
          >
            Visual notes on how computers work, JavaScript, DSA and React. Run each idea, pause it,
            step through it, then check yourself.
          </p>
          <div
            style={order(7)}
            className="stagger mt-6 flex flex-wrap items-center gap-x-6 gap-y-4"
          >
            {firstNote && (
              <PrimaryLink to={`/${firstNote.track}/${firstNote.slug}`}>
                Start with {firstNoteLabel}
              </PrimaryLink>
            )}
            <a
              href="#how-it-works"
              className="font-medium text-muted underline-offset-4 hover:text-text hover:underline"
            >
              How it works
            </a>
          </div>
        </div>

        {/* The live demo in the purple tile. On wide screens it stretches to the
            height of the left column, and the bars take the extra room. */}
        <Bento
          tone="accent"
          swirl
          compact
          style={order(4)}
          className="stagger-pop lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1"
        >
          <div className="flex h-full flex-col">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <span className="rounded-full bg-on-accent px-3 py-0.5 font-medium text-accent">
                Live demo
              </span>
              <span className="opacity-85">
                Bubble sort, one comparison at a time. Space pauses, arrows step.
              </span>
            </p>
            <div className="mt-4 flex-1 text-text">
              <HeroDemo />
            </div>
          </div>
        </Bento>
        {/* Two small proof tiles. On phones and tablets they come after the demo
          (the demo matters more); on wide screens they sit under the text,
          pinned to the bottom so their edge lines up with the demo's. */}
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6 lg:row-start-2 lg:self-end lg:pt-3">
          <Bento tone="lime" compact style={order(8)} className="stagger">
            <a href="#contents" className="group flex h-full flex-col">
              <p className="font-heading text-6xl leading-none font-semibold tracking-tight">
                {WRITTEN}
              </p>
              <p className="mt-2 font-semibold">notes ready to read</p>
              <p className="mt-0.5 text-sm text-on-lime/70">{PLANNED} more on the way, all free</p>
              <span className="mt-auto pt-3 text-sm font-medium group-hover:underline">
                Browse the collections <span aria-hidden="true">→</span>
              </span>
            </a>
          </Bento>
          <Bento tone="ink" compact style={order(9)} className="stagger">
            <figure className="flex h-full flex-col">
              <svg viewBox="0 0 48 36" className="h-6 w-8 opacity-40" aria-hidden="true">
                <path
                  d="M0 36V20C0 8 6 1 18 0v8c-6 1-9 5-9 12h9v16H0zm28 0V20c0-12 6-19 18-20v8c-6 1-9 5-9 12h9v16H28z"
                  fill="currentColor"
                />
              </svg>
              <blockquote className="mt-3 text-lg leading-snug">
                The idea clicks first. The code makes sense after.
              </blockquote>
              <figcaption className="mt-auto pt-3 font-mono text-xs opacity-60">
                the one rule every note follows
              </figcaption>
            </figure>
          </Bento>
        </div>
      </section>

      {/* ── How a note works ─────────────────────────────────── */}
      <Section
        id="how-it-works"
        kicker="how it works"
        title="Every note, the same four steps"
        intro="Learn the pattern once, and every topic after that reads the same way."
      >
        <NoteAnatomy />
      </Section>

      {/* ── Who it helps ─────────────────────────────────────── */}
      <Section
        kicker="who it helps"
        title="Pick the card that sounds like you"
        intro="Each one has a place to start today."
      >
        <ul className="grid gap-6 md:grid-cols-3">
          {READERS.map((r, i) => (
            <li key={r.who} data-reveal>
              <ExploreCard
                tone={r.tone}
                kicker={`0${i + 1}`}
                title={r.who}
                tags={r.tags}
                to={r.to}
                cta={`Start: ${r.cta}`}
              >
                <p>{r.need}</p>
                <p className="mt-3 text-text">{r.help}</p>
              </ExploreCard>
            </li>
          ))}
        </ul>
      </Section>

      {/* ── Contents ─────────────────────────────────────────── */}
      <Section id="contents" kicker="learning paths" title="Collections">
        <CollectionsMindMap />
      </Section>

      {/* ── Made for everyone ────────────────────────────────── */}
      <Section
        kicker="made for everyone"
        title="The practical bits"
        intro="No catch. These are the promises every page is checked against before it ships."
      >
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SPECS.map(([term, detail]) => (
            <div key={term} data-reveal>
              <Card className="h-full p-5">
                <dt className="font-mono text-xs tracking-wide text-accent uppercase">{term}</dt>
                <dd className="mt-2 leading-snug">{detail}</dd>
              </Card>
            </div>
          ))}
        </dl>
      </Section>

      {/* ── Why this exists ──────────────────────────────────── */}
      <Section kicker="behind it" title="Why this exists">
        {/* The two paragraphs side by side, so the section fills its width. */}
        <div
          data-reveal
          className="grid max-w-6xl gap-x-12 gap-y-5 text-lg leading-relaxed md:grid-cols-2"
        >
          <p>
            Most explanations of bubble sort show you the finished code and a diagram of the result.
            What actually helps is watching the middle: which two values got compared, why one
            moved, and what changed after.
          </p>
          <p className="text-muted">
            That&rsquo;s what these notes are for. They&rsquo;re written while learning, so they
            stay close to the questions a beginner really asks. When something here is wrong or
            unclear, it gets rewritten.
          </p>
        </div>

        {/* The notebook log: small notes pinned along a dashed string, newest first. */}
        <div data-reveal className="mt-14">
          <h3 className="mb-7 font-mono text-xs font-normal tracking-wider text-muted uppercase">
            Notebook log · newest first
          </h3>
          <ol className="relative grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4 lg:before:absolute lg:before:inset-x-6 lg:before:top-0 lg:before:border-t-2 lg:before:border-dashed lg:before:border-muted/35 lg:before:content-['']">
            {LOG.slice(0, LOG_SHOWN).map((entry, i) => (
              <li key={i}>
                <PinnedNote
                  size="sm"
                  tone={toneAt(i + 4)}
                  tilt={i % 2 === 0 ? -1.2 : 1}
                  number={entry.date}
                  badge={
                    i === 0 ? (
                      <span className="rounded-full bg-accent-2 px-1.5 py-px font-mono text-[0.65rem] text-bg">
                        latest
                      </span>
                    ) : undefined
                  }
                  title={entry.text}
                  className="h-full"
                />
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* ── Closing call to action ───────────────────────────── */}
      <Bento tone="accent" swirl as="section" className="text-center sm:py-20">
        <div data-reveal aria-labelledby="start-heading">
          <p className="inline-flex rounded-full bg-lime px-3 py-1 font-mono text-xs text-on-lime">
            ten minutes is enough
          </p>
          <h2 id="start-heading" className="mx-auto mt-5 max-w-[36rem] text-3xl sm:text-5xl">
            Pick the one thing that confused you this week.
          </h2>
          <p className="mx-auto mt-5 max-w-[32rem] text-lg opacity-80">
            Open its note, press play, and watch it happen one step at a time.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
            {firstNote && (
              <Link
                to={`/${firstNote.track}/${firstNote.slug}`}
                className="group inline-flex items-center gap-2 rounded-full bg-lime px-6 py-3 font-medium text-on-lime transition-transform hover:-translate-y-0.5"
              >
                Start with {firstNoteLabel}
                <span
                  className="transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                >
                  →
                </span>
              </Link>
            )}
            <a
              href="#contents"
              className="font-medium underline-offset-4 opacity-85 hover:underline hover:opacity-100"
            >
              Browse the collections
            </a>
          </div>
        </div>
      </Bento>
    </div>
  );
}

/** The main call to action: a dark pill button (light in the dark theme). */
function PrimaryLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-medium text-on-ink transition-transform hover:-translate-y-0.5"
    >
      {children}
      <span className="transition-transform group-hover:translate-x-0.5" aria-hidden="true">
        →
      </span>
    </Link>
  );
}

/** Position in the hero's entrance sequence. A CSS variable can be set like any style. */
function order(i: number) {
  return { '--i': i } as CSSProperties;
}

/** One word of the headline, rising in at position `i`. */
function Word({ i, children }: { i: number; children: ReactNode }) {
  return (
    <span style={order(i)} className="hero-word">
      {children}
    </span>
  );
}

/** A section: a small "#tag" label, a big heading and an intro, then its content below. */
function Section({
  id,
  kicker,
  title,
  intro,
  children,
}: {
  id?: string;
  /** A small label above the heading, e.g. "how it works". */
  kicker?: string;
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  const headingId = `${title.toLowerCase().replace(/\W+/g, '-')}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className="scroll-mt-24">
      <div data-reveal className="mb-10 max-w-3xl sm:mb-14">
        {kicker && (
          <p className="mb-4 font-mono text-xs tracking-wider text-muted uppercase">#{kicker}</p>
        )}
        <h2 id={headingId} className="text-3xl font-semibold tracking-tight sm:text-5xl">
          {title}
        </h2>
        {intro && <p className="mt-4 max-w-[40rem] text-lg text-muted">{intro}</p>}
      </div>
      {children}
    </section>
  );
}
