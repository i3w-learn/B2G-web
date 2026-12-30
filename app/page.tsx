import type { CSSProperties } from "react";
import FluidCursor from "@/components/FluidCursor";
import Hero from "@/components/Hero";
import Parallax from "@/components/Parallax";
import ScrollText from "@/components/ScrollText";
import SequenceReveal from "@/components/SequenceReveal";
import SmoothScroll from "@/components/SmoothScroll";
import SpringyWord from "@/components/SpringyWord";
import SupportChat from "@/components/SupportChat";
import {
  business,
  closing,
  hero,
  intro,
  projects,
  site,
  statement,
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

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <FluidCursor />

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
                <a href="#projects" className="underline-offset-4 hover:underline">
                  Projects
                </a>
                <a href="#business" className="underline-offset-4 hover:underline">
                  How it works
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

        {/* What B2G is. The words light up one by one as you scroll. */}
        <section
          data-section-theme="cream"
          className="theme-cream px-5 pt-20 pb-28 md:px-10 md:pt-28 md:pb-40"
        >
          <ScrollText
            text={intro}
            className="mx-auto max-w-[24ch] text-center text-[clamp(1.75rem,3.6vw,3.5rem)] leading-[1.15] font-semibold"
          />
        </section>

        {/* Projects: full-width strips that pile up as you scroll */}
        <section
          id="projects"
          data-section-theme="cream"
          className="theme-cream pb-[calc(8vw+2rem)]"
        >
          <div className="flex flex-col gap-6 px-5 pb-12 md:flex-row md:items-end md:justify-between md:px-10 md:pb-20">
            <h2 className="display text-[clamp(3.5rem,10vw,10rem)]">
              {projects.heading}
            </h2>
            <p className="max-w-[26rem] text-xl leading-snug font-medium md:pb-4">
              {projects.body}
            </p>
          </div>
          <div>
            {projects.items.map((project, i) => (
              <ProjectStrip key={project.name} project={project} index={i} />
            ))}
          </div>
        </section>

        {/* Statement: two giant lines that slide in opposite directions on scroll */}
        <section
          data-section-theme="sun"
          aria-label={statement.join(" ")}
          className="hill-top theme-sun flex min-h-[80svh] flex-col justify-center overflow-x-clip pt-16 pb-[calc(8vw+5rem)]"
        >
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
        </section>

        {/* Business: the big picture. A real sequence, so the steps are numbered. */}
        <section
          id="business"
          data-section-theme="night"
          className="hill-top theme-night px-5 pt-16 pb-[calc(8vw+7rem)] md:px-10 md:pt-24 md:pb-[calc(8vw+11rem)]"
        >
          <h2 className="display text-[clamp(3rem,8vw,8.5rem)]">
            {business.heading}
          </h2>
          <p className="mt-6 max-w-[30rem] text-xl leading-snug font-medium md:text-2xl">
            {business.body}
          </p>
          <SequenceReveal
            mode="row"
            className="mt-16 grid gap-12 md:mt-24 md:grid-cols-4 md:gap-8"
          >
            {business.steps.map((step, i) => (
              <li
                key={step.name}
                data-step
                className="relative border-t-2 border-fg/25 pt-6"
              >
                <span
                  data-step-bar
                  className="absolute inset-x-0 -top-0.5 h-0.5 origin-left bg-accent"
                />
                <div data-step-body>
                  <Parallax
                    desktopOnly
                    from={{ y: 36 }}
                    to={{ y: -36 }}
                    className="display text-[clamp(5rem,9vw,9rem)] text-accent"
                  >
                    {i + 1}
                  </Parallax>
                  <div className="mt-4">
                    {i === 0 && (
                      <TriggerLabel>{business.triggerLabel}</TriggerLabel>
                    )}
                    <h3 className="display text-4xl md:text-[2.75rem]">
                      {step.name}
                    </h3>
                    <p className="mt-4 text-lg leading-relaxed">{step.body}</p>
                  </div>
                </div>
              </li>
            ))}
          </SequenceReveal>
        </section>

        {/* Business: the support flow, with an example chat that fills in beside it */}
        <section
          id="support"
          data-section-theme="butter"
          className="hill-top theme-butter px-5 pt-16 pb-[calc(8vw+7rem)] md:px-10 md:pt-24 md:pb-[calc(8vw+11rem)]"
        >
          <h2 className="display max-w-[16ch] text-[clamp(2.75rem,6.6vw,7rem)]">
            {support.heading}
          </h2>
          <p className="mt-6 max-w-[30rem] text-xl leading-snug font-medium md:text-2xl">
            {support.body}
          </p>
          <div className="mt-14 grid gap-14 md:mt-24 md:grid-cols-[4fr_6fr] md:gap-16">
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
                        <TriggerLabel>{support.triggerLabel}</TriggerLabel>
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

        {/* Closing */}
        <section
          id="closing"
          data-section-theme="night"
          className="hill-top theme-night overflow-x-clip px-5 pt-16 md:px-10 md:pt-24"
        >
          <h2 className="display max-w-[12ch] text-[clamp(3rem,8vw,8.5rem)]">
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
