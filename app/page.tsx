import Hero from "@/components/Hero";
import Parallax from "@/components/Parallax";
import SmoothScroll from "@/components/SmoothScroll";
import {
  business,
  closing,
  hero,
  intro,
  projects,
  site,
  statement,
  support,
} from "./content";

const contactLink = `mailto:${site.email}`;

type Project = (typeof projects.items)[number];

function ProjectCard({ project }: { project: Project }) {
  return (
    <article className={`${project.theme} rounded-[2rem] p-8 md:p-12`}>
      <p className="text-lg font-semibold">{project.audience}</p>
      <h3 className="display mt-20 text-[clamp(3rem,5.4vw,5.75rem)] md:mt-28">
        {project.name}
      </h3>
      <p className="mt-5 max-w-[32rem] text-lg leading-relaxed">
        {project.body}
      </p>
      <ul className="mt-8 border-t-2 border-fg/20">
        {project.points.map((point) => (
          <li key={point} className="border-b-2 border-fg/20 py-3 font-medium">
            {point}
          </li>
        ))}
      </ul>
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
  // Two columns that scroll at different speeds on wide screens.
  const leftColumn = projects.items.filter((_, i) => i % 2 === 0);
  const rightColumn = projects.items.filter((_, i) => i % 2 === 1);

  return (
    <>
      <SmoothScroll />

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

        {/* What B2G is, in one breath */}
        <section
          data-section-theme="cream"
          className="theme-cream px-5 pt-20 pb-28 md:px-10 md:pt-28 md:pb-40"
        >
          <p className="mx-auto max-w-[24ch] text-center text-[clamp(1.75rem,3.6vw,3.5rem)] leading-[1.15] font-semibold">
            {intro}
          </p>
        </section>

        {/* Projects */}
        <section
          id="projects"
          data-section-theme="cream"
          className="theme-cream px-5 pb-[calc(8vw+6rem)] md:px-10 md:pb-[calc(8vw+10rem)]"
        >
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <h2 className="display text-[clamp(3.5rem,10vw,10rem)]">
              {projects.heading}
            </h2>
            <p className="max-w-[26rem] text-xl leading-snug font-medium md:pb-4">
              {projects.body}
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:mt-20 md:grid-cols-2 md:gap-8">
            <Parallax
              desktopOnly
              from={{ y: 30 }}
              to={{ y: -30 }}
              className="flex flex-col gap-6 md:gap-8"
            >
              {leftColumn.map((project) => (
                <ProjectCard key={project.name} project={project} />
              ))}
            </Parallax>
            <Parallax
              desktopOnly
              from={{ y: 190 }}
              to={{ y: -70 }}
              className="flex flex-col gap-6 md:gap-8"
            >
              {rightColumn.map((project) => (
                <ProjectCard key={project.name} project={project} />
              ))}
            </Parallax>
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
          <ol className="mt-16 grid gap-12 md:mt-24 md:grid-cols-4 md:gap-8">
            {business.steps.map((step, i) => (
              <li key={step.name} className="border-t-2 border-fg/25 pt-6">
                <Parallax
                  desktopOnly
                  from={{ y: 36 }}
                  to={{ y: -36 }}
                  className="display text-[clamp(5rem,9vw,9rem)] text-accent"
                >
                  {i + 1}
                </Parallax>
                <div className="mt-4">
                  {i === 0 && <TriggerLabel>{business.triggerLabel}</TriggerLabel>}
                  <h3 className="display text-4xl md:text-[2.75rem]">
                    {step.name}
                  </h3>
                  <p className="mt-4 text-lg leading-relaxed">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Business: the support flow, with the heading held in place beside it */}
        <section
          id="support"
          data-section-theme="butter"
          className="hill-top theme-butter px-5 pt-16 pb-[calc(8vw+7rem)] md:px-10 md:pt-24 md:pb-[calc(8vw+11rem)]"
        >
          <div className="grid gap-14 md:grid-cols-[5fr_6fr] md:gap-16">
            <div className="md:sticky md:top-28 md:self-start">
              <h2 className="display text-[clamp(2.75rem,6vw,6.25rem)]">
                {support.heading}
              </h2>
              <p className="mt-6 max-w-[28rem] text-xl leading-snug font-medium">
                {support.body}
              </p>
            </div>
            <ol>
              {support.steps.map((step, i) => (
                <li
                  key={step.name}
                  className="flex gap-6 border-t-2 border-fg py-8 md:gap-10 md:py-10"
                >
                  <span className="display w-[1.2ch] shrink-0 text-6xl text-accent md:text-7xl">
                    {i + 1}
                  </span>
                  <div>
                    {i === 0 && <TriggerLabel>{support.triggerLabel}</TriggerLabel>}
                    <h3 className="text-2xl leading-tight font-bold md:text-3xl">
                      {step.name}
                    </h3>
                    <p className="mt-3 max-w-[32rem] text-lg leading-relaxed">
                      {step.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Closing */}
        <section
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
          <div className="mt-16 overflow-hidden">
            <Parallax from={{ yPercent: 45 }} to={{ yPercent: 0 }} end="bottom bottom">
              <p
                aria-hidden
                className="display text-center text-[62vw] leading-[0.8] text-accent md:text-[44vw]"
              >
                {site.name}
              </p>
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
