import { useRef, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Bento } from '../components/Bento';
import { Card } from '../components/Card';
import { ExploreCard } from '../components/ExploreCard';
import { PinnedNote } from '../components/PinnedNote';
import type { Tone } from '../components/tones';
import { topics } from '../lib/content';
import { allOutlines } from '../lib/curriculum';
import { useReveal } from '../lib/hooks';
import { topicsForTrack } from '../lib/topics';
import { TRACK_IDS, TRACKS } from '../lib/types';
import { ContentsIndex } from './home/ContentsIndex';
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
      {/* ── Hero: headline, then a bento of bold tiles ───────── */}
      <section aria-labelledby="hero-heading" className="relative">
        <div className="relative grid gap-x-12 gap-y-6 lg:grid-cols-12 lg:items-end">
          <HandArrow />
          <div className="lg:col-span-7">
            <p
              className="stagger inline-flex rounded-full bg-elevated px-3 py-1 font-mono text-xs text-muted shadow-paper"
              style={order(0)}
            >
              a visual notebook for code
            </p>
            {/* Each word is its own span so they can rise in one after another. */}
            <h1
              id="hero-heading"
              className="mt-5 text-[2.6rem] leading-[1.04] font-semibold tracking-tight sm:text-6xl lg:text-[4.25rem] xl:text-[5rem]"
            >
              <Word i={1}>Notes</Word> <Word i={2}>you</Word> <Word i={3}>can</Word>{' '}
              <Word i={4}>press</Word>{' '}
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
            </h1>
          </div>

          <div className="lg:col-span-5 lg:pb-3">
            <p
              style={order(6)}
              className="stagger max-w-[32rem] text-lg leading-relaxed text-muted"
            >
              Visual notes on how computers work, JavaScript, DSA and React. Run each idea, pause
              it, step through it, then check yourself.
            </p>
            <div
              style={order(7)}
              className="stagger mt-7 flex flex-wrap items-center gap-x-6 gap-y-4"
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
        </div>

        <div className="relative mt-10 grid gap-4 lg:mt-16 lg:grid-cols-12 lg:gap-5">
          <Bento
            tone="accent"
            swirl
            style={order(4)}
            className="stagger-pop lg:col-span-7 lg:row-span-2"
          >
            <div>
              <ul className="flex flex-wrap gap-2 text-sm">
                <li className="rounded-full bg-on-accent px-3 py-1 text-accent">Live demo</li>
                <li className="rounded-full bg-on-accent px-3 py-1 text-accent">
                  Space pauses, arrows step
                </li>
              </ul>
              <h2 className="mt-6 max-w-[28rem] text-3xl leading-tight sm:text-4xl">
                Watch bubble sort decide, one comparison at a time
              </h2>
              <div className="mt-7 text-text">
                <HeroDemo />
              </div>
            </div>
          </Bento>

          <Bento tone="lime" style={order(8)} className="stagger lg:col-span-5">
            <div className="flex h-full flex-col gap-6">
              <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
                <p className="font-heading text-7xl leading-none font-semibold tracking-tight sm:text-8xl">
                  {WRITTEN}
                </p>
                <div className="min-w-0 flex-1">
                  <p className="text-xl font-semibold">notes ready to read</p>
                  <p className="mt-1 text-on-lime/70">{PLANNED} more on the way, all free.</p>
                </div>
              </div>
              {/* How far along each collection is: a thin bar per collection. */}
              <ul className="mt-auto space-y-2.5 text-sm">
                {OUTLINES.map((o) => (
                  <li key={o.track}>
                    <a href="#contents" className="group block">
                      <span className="flex justify-between gap-4">
                        <span className="font-medium group-hover:underline">
                          {TRACKS[o.track].name}
                        </span>
                        <span className="font-mono text-xs text-on-lime/70">
                          {o.written}/{o.total}
                        </span>
                      </span>
                      <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-on-lime/15">
                        <span
                          className="block h-full rounded-full bg-on-lime"
                          style={{ width: `${(o.written / Math.max(o.total, 1)) * 100}%` }}
                        />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </Bento>

          <Bento tone="ink" style={order(9)} className="stagger lg:col-span-5">
            <figure className="flex h-full flex-col">
              <svg viewBox="0 0 48 36" className="h-8 w-11 opacity-40" aria-hidden="true">
                <path
                  d="M0 36V20C0 8 6 1 18 0v8c-6 1-9 5-9 12h9v16H0zm28 0V20c0-12 6-19 18-20v8c-6 1-9 5-9 12h9v16H28z"
                  fill="currentColor"
                />
              </svg>
              <blockquote className="mt-4 text-xl leading-snug sm:text-2xl">
                The idea clicks first. The code makes sense after.
              </blockquote>
              <figcaption className="mt-auto pt-6 font-mono text-xs opacity-60">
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
      <Section
        id="contents"
        kicker="learning paths"
        title="Collections"
        intro="Each collection is a learning path. Start at step 1 and move forward one topic at a time, or jump straight to whatever is confusing you this week."
      >
        <ContentsIndex />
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
        <div className="grid items-start gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-20">
          <div data-reveal className="max-w-[38rem] space-y-5 text-lg leading-relaxed">
            <p>
              Most explanations of bubble sort show you the finished code and a diagram of the
              result. What actually helps is watching the middle: which two values got compared, why
              one moved, and what changed after.
            </p>
            <p className="text-muted">
              That&rsquo;s what these notes are for. They&rsquo;re written while learning, so they
              stay close to the questions a beginner really asks. When something here is wrong or
              unclear, it gets rewritten.
            </p>
          </div>

          <div data-reveal className="pt-3">
            <PinnedNote tone="sun" fastener="pin" tilt={1.5} title="Notebook log">
              <ol className="mt-3 space-y-3.5 border-l border-note-sun-ink/30">
                {LOG.map((entry, i) => (
                  <li key={i} className="relative pl-4">
                    <span
                      aria-hidden="true"
                      className={`log-dot absolute top-[0.55em] -left-[4.5px] size-2 rounded-full ${i === 0 ? 'bg-note-sun-ink' : 'bg-note-sun-ink/35'}`}
                    />
                    <p className="font-mono text-xs">{entry.date}</p>
                    <p className="mt-0.5 text-[0.95rem] leading-snug text-text">{entry.text}</p>
                  </li>
                ))}
              </ol>
            </PinnedNote>
          </div>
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

/** A hand-drawn lime arrow from the headline down to the demo (wide screens only). */
function HandArrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 110"
      className="pointer-events-none absolute -bottom-[5.5rem] left-[42%] z-10 hidden h-24 w-52 text-lime lg:block"
      fill="none"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M210 8c-40 2-60 30-30 40s10 40-60 30S40 70 20 96" />
      <path d="M14 70l6 28 26-12" />
    </svg>
  );
}
