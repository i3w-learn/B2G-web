import type { CSSProperties, ReactNode } from "react";
import FluidCursor from "@/components/FluidCursor";
import Hero from "@/components/Hero";
import Parallax from "@/components/Parallax";
import ScrollText from "@/components/ScrollText";
import SequenceReveal from "@/components/SequenceReveal";
import SmoothScroll from "@/components/SmoothScroll";
import SpringyWord from "@/components/SpringyWord";
import StoryProgress from "@/components/StoryProgress";
import SupportChat from "@/components/SupportChat";
import {
  closing,
  day,
  hero,
  projects,
  site,
  statement,
  story,
  support,
  supportChat,
} from "./content";

const contactLink = `mailto:${site.email}`;

type Project = (typeof projects.items)[number];

/**
 * One project as a full-width strip. On wide screens each strip sticks near
 * the top of the screen and the next one slides up over it, so the title bars
 * pile up like the tabs of folders.
 */
function ProjectStrip({ project, index }: { project: Project; index: number }) {
  return (
    <article
      className={`project-strip ${project.theme} rounded-t-[2rem] md:sticky md:rounded-t-[2.5rem]`}
      style={{ "--i": index } as CSSProperties}
    >
      {/* Extra room on the right keeps the label clear of the fixed button. */}
      <header className="flex h-[var(--strip-bar)] items-center justify-between gap-6 px-5 md:pr-52 md:pl-10">
        <h3 className="display text-[clamp(2.25rem,4.6vw,4rem)] whitespace-nowrap">
          {project.name}
        </h3>
        <p className="hidden text-lg font-semibold sm:block">
          {project.audience}
        </p>
      </header>
      <div className="overflow-x-clip border-t-2 border-fg/20">
        {/* The details slide in from the right as the strip arrives. */}
        <Parallax
          desktopOnly
          from={{ x: 220 }}
          to={{ x: 0 }}
          start="top 95%"
          end="top 35%"
          className="grid gap-8 px-5 pt-8 pb-12 md:grid-cols-[6fr_5fr] md:gap-16 md:px-10 md:pt-14 md:pb-16"
        >
          <div>
            <p className="font-semibold sm:hidden">{project.audience}</p>
            <p className="mt-3 max-w-[20ch] text-[clamp(1.6rem,3.3vw,3.25rem)] leading-[1.12] font-semibold sm:mt-0">
              {project.body}
            </p>
          </div>
          <ul className="self-start border-t-2 border-fg/20 text-lg md:text-xl">
            {project.points.map((point) => (
              <li
                key={point}
                className="border-b-2 border-fg/20 py-3.5 font-medium md:py-5"
              >
                {point}
              </li>
            ))}
          </ul>
        </Parallax>
      </div>
    </article>
  );
}

function TriggerLabel({ children }: { children: string }) {
  return (
    <p className="mb-4 inline-block rounded-full bg-fg px-4 py-1.5 text-sm font-bold text-bg">
      {children}
    </p>
  );
}

/**
 * The opening of a chapter: its big number, its name, and a line of story.
 * Anything passed as children (such as a trigger label) sits under that line.
 */
function ChapterHeading({
  index,
  children,
}: {
  index: number;
  children?: ReactNode;
}) {
  const chapter = story.chapters[index];
  return (
    <div className="grid gap-x-12 gap-y-6 md:grid-cols-[auto_1fr] md:items-end">
      <Parallax
        desktopOnly
        from={{ y: 60 }}
        to={{ y: -60 }}
        className="display text-[clamp(8rem,22vw,22rem)] leading-[0.72] text-accent"
      >
        <span aria-hidden>{index + 1}</span>
      </Parallax>
      <div>
        <p className="text-lg font-semibold">
          Chapter {index + 1} of {story.chapters.length}
        </p>
        <h2 className="display mt-2 text-[clamp(3rem,7.4vw,8rem)]">
          {chapter.name}
        </h2>
        <p className="mt-6 max-w-[34rem] text-xl leading-snug font-medium md:text-2xl">
          {chapter.body}
        </p>
        {children}
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <FluidCursor />
      <StoryProgress chapters={story.chapters} />

      {/* On phones this button scrolls away with the hero, so it never covers text. */}
      <a
        href={contactLink}
        className="btn absolute top-4 right-5 z-30 md:fixed md:top-6 md:right-10"
      >
        {site.contactLabel}
      </a>

      <main id="top">
        <Hero
          header={
            <header className="absolute inset-x-0 top-0 flex items-center gap-10 px-5 py-5 text-fg md:px-10 md:py-7">
              <a href="#top" className="display text-4xl">
                {site.name}
              </a>
              <nav className="hidden gap-8 text-lg font-medium md:flex">
                <a href="#chapter-1" className="underline-offset-4 hover:underline">
                  How it works
                </a>
                <a href="#projects" className="underline-offset-4 hover:underline">
                  Projects
                </a>
                <a href="#support" className="underline-offset-4 hover:underline">
                  Support flow
                </a>
              </nav>
            </header>
          }
        >
          <h1 className="display max-w-[26ch] text-[clamp(1.9rem,3.2vw,3rem)] [@media(max-height:500px)]:max-w-none [@media(max-height:500px)]:text-2xl">
            <span className="sr-only">{site.name}. </span>
            <span className="rise">
              <span>{hero.line}</span>
            </span>
          </h1>
        </Hero>

        {/* The opening of the story. The words light up one by one as you scroll. */}
        <section
          data-section-theme="cream"
          className="theme-cream px-5 pt-20 pb-[calc(8vw+6rem)] md:px-10 md:pt-28 md:pb-[calc(8vw+9rem)]"
        >
          <div className="mx-auto flex max-w-[26ch] flex-col gap-[1.2em] text-center text-[clamp(1.75rem,3.6vw,3.5rem)] leading-[1.15] font-semibold">
            {story.opening.map((paragraph) => (
              <ScrollText key={paragraph} text={paragraph} />
            ))}
          </div>
        </section>

        {/* Chapter 1: the trigger. Each need on the left became a product on the right. */}
        <section
          id="chapter-1"
          data-section-theme="night"
          className="hill-top theme-night px-5 pt-16 pb-[calc(8vw+6rem)] md:px-10 md:pt-24 md:pb-[calc(8vw+10rem)]"
        >
          <ChapterHeading index={0}>
            <div className="mt-8">
              <TriggerLabel>{story.chapters[0].triggerLabel}</TriggerLabel>
            </div>
          </ChapterHeading>
          <div className="mt-16 hidden grid-cols-[7fr_4fr] gap-16 pb-4 text-lg font-semibold md:mt-24 md:grid">
            <p>{story.needsHeading}</p>
            <p>{story.answersHeading}</p>
          </div>
          <SequenceReveal mode="column" className="mt-12 md:mt-0">
            {projects.items.map((project) => (
              <li
                key={project.name}
                data-step
                className="relative border-t-2 border-fg/25 py-7 md:py-10"
              >
                <span
                  data-step-bar
                  className="absolute inset-x-0 -top-0.5 h-0.5 origin-left bg-accent"
                />
                <div
                  data-step-body
                  className="grid gap-4 md:grid-cols-[7fr_4fr] md:items-center md:gap-16"
                >
                  <p className="max-w-[26ch] text-[clamp(1.5rem,2.9vw,2.9rem)] leading-[1.14] font-semibold">
                    {project.need}
                  </p>
                  <p className="display text-4xl text-accent md:text-[clamp(2.5rem,4.2vw,4.25rem)]">
                    <span className="sr-only">{story.answersHeading}: </span>
                    {project.name}
                  </p>
                </div>
              </li>
            ))}
          </SequenceReveal>
        </section>

        {/* Chapter 2: the projects, as full-width strips that pile up as you scroll */}
        <section
          id="chapter-2"
          data-section-theme="cream"
          className="hill-top theme-cream pt-16 pb-[calc(8vw+2rem)] md:pt-24"
        >
          <div className="px-5 pb-14 md:px-10 md:pb-24">
            <ChapterHeading index={1} />
          </div>
          <div id="projects">
            {projects.items.map((project, i) => (
              <ProjectStrip key={project.name} project={project} index={i} />
            ))}
          </div>
        </section>

        {/* Chapter 3: an ordinary day, then two giant lines that slide past each other */}
        <section
          id="chapter-3"
          data-section-theme="sun"
          className="hill-top theme-sun overflow-x-clip pt-16 pb-[calc(8vw+5rem)] md:pt-24"
        >
          <div className="px-5 md:px-10">
            <ChapterHeading index={2} />
            <SequenceReveal
              mode="row"
              className="mt-16 grid gap-10 md:mt-24 md:grid-cols-3 md:gap-10"
            >
              {day.map((moment) => (
                <li
                  key={moment.time}
                  data-step
                  className="relative border-t-2 border-fg/25 pt-6"
                >
                  <span
                    data-step-bar
                    className="absolute inset-x-0 -top-0.5 h-0.5 origin-left bg-fg"
                  />
                  <div data-step-body>
                    <h3 className="display text-5xl text-accent md:text-6xl">
                      {moment.time}
                    </h3>
                    <p className="mt-4 max-w-[24rem] text-xl leading-snug font-medium">
                      {moment.body}
                    </p>
                  </div>
                </li>
              ))}
            </SequenceReveal>
          </div>
          <div aria-label={statement.join(" ")} role="img" className="mt-20 md:mt-28">
            <Parallax from={{ xPercent: 8 }} to={{ xPercent: -30 }}>
              <p
                aria-hidden
                className="display px-5 text-[clamp(4.5rem,17vw,19rem)] whitespace-nowrap md:px-10"
              >
                {statement[0]}
              </p>
            </Parallax>
            <Parallax from={{ xPercent: -36 }} to={{ xPercent: 4 }}>
              <p
                aria-hidden
                className="display px-5 text-[clamp(4.5rem,17vw,19rem)] whitespace-nowrap text-accent md:px-10"
              >
                {statement[1]}
              </p>
            </Parallax>
          </div>
        </section>

        {/* Chapter 4: the support flow, with an example chat that fills in beside it */}
        <section
          id="chapter-4"
          data-section-theme="butter"
          className="hill-top theme-butter px-5 pt-16 pb-[calc(8vw+7rem)] md:px-10 md:pt-24 md:pb-[calc(8vw+11rem)]"
        >
          <ChapterHeading index={3} />
          <div
            id="support"
            className="mt-14 grid scroll-mt-24 gap-14 md:mt-24 md:grid-cols-[4fr_6fr] md:gap-16"
          >
            <div className="md:sticky md:top-24 md:self-start">
              <SupportChat
                title={supportChat.title}
                caption={supportChat.caption}
                messages={supportChat.messages}
              />
            </div>
            <SequenceReveal mode="column">
              {support.steps.map((step, i) => (
                <li
                  key={step.name}
                  id={`support-step-${i + 1}`}
                  data-step
                  className="relative border-t-2 border-fg/20 py-8 md:py-14"
                >
                  <span
                    data-step-bar
                    className="absolute inset-x-0 -top-0.5 h-0.5 origin-left bg-fg"
                  />
                  <div data-step-body className="flex gap-6 md:gap-10">
                    <span className="display w-[1.2ch] shrink-0 text-6xl text-accent md:text-7xl">
                      {i + 1}
                    </span>
                    <div>
                      {i === 0 && (
                        <TriggerLabel>
                          {story.chapters[3].triggerLabel}
                        </TriggerLabel>
                      )}
                      <h3 className="text-2xl leading-tight font-bold md:text-3xl">
                        {step.name}
                      </h3>
                      <p className="mt-3 max-w-[32rem] text-lg leading-relaxed">
                        {step.body}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </SequenceReveal>
          </div>
        </section>

        {/* The ending, and the invitation to start a new story */}
        <section
          id="closing"
          data-section-theme="night"
          className="hill-top theme-night overflow-x-clip px-5 pt-16 md:px-10 md:pt-24"
        >
          <ScrollText
            text={closing.ending}
            className="max-w-[18ch] text-[clamp(1.75rem,3.6vw,3.5rem)] leading-[1.15] font-semibold"
          />
          <h2 className="display mt-16 max-w-[12ch] text-[clamp(3rem,8vw,8.5rem)] md:mt-24">
            {closing.heading}
          </h2>
          <p className="mt-8 max-w-[30rem] text-xl leading-snug font-medium md:text-2xl">
            {closing.body}
          </p>
          <a href={contactLink} className="btn mt-10">
            {site.contactLabel}
          </a>
          {/* The name rises from behind an edge as the page ends, like the hero in reverse */}
          {/* It sits above the smoke layer, so the smoke drifts behind the letters. */}
          {/* The space on top gives the letters room to bounce without being cut off. */}
          <div className="relative z-50 mt-4 overflow-hidden pt-[7vw]">
            <Parallax
              from={{ yPercent: 45 }}
              to={{ yPercent: 0 }}
              end="bottom bottom"
            >
              <SpringyWord
                text={site.name}
                className="display text-center text-[62vw] leading-[0.8] text-accent md:text-[44vw]"
              />
            </Parallax>
          </div>
          <footer className="relative flex flex-wrap items-center justify-between gap-4 py-8 text-base">
            <p>© 2026 {site.name}, by i3w.ai</p>
            <a
              href={contactLink}
              className="underline underline-offset-4 hover:no-underline"
            >
              {site.email}
            </a>
          </footer>
        </section>
      </main>
    </>
  );
}
