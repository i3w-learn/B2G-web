"use client";

import { useRef, type CSSProperties } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import ProjectArt, { type ArtName } from "./ProjectArt";

export type Project = {
  name: string;
  audience: string;
  body: string;
  points: readonly string[];
  /** The card colour: theme-night, theme-sun, theme-peach or theme-white. */
  theme: string;
  /** Which moving picture the card shows. */
  art: ArtName;
};

/**
 * One project as a compact card: title bar, a short description with its key
 * points, and a small moving picture.
 *
 * On wide screens the cards stick below the menu and pile up as you scroll
 * (see `.project-card` in app/globals.css). When a card arrives, its text
 * rises into place, the ticks pop, and the picture springs in.
 */
export default function ProjectCard({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  // The card itself sticks to the screen, so its position is no use for
  // timing. This marker stays where the card starts, and is watched instead.
  const marker = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: marker.current,
              start: "top 84%",
              toggleActions: "play none none reverse",
            },
          })
          .from("[data-rise]", {
            y: 30,
            opacity: 0,
            duration: 0.6,
            ease: "power3.out",
            stagger: 0.08,
          })
          .from(
            "[data-art]",
            {
              scale: 0.7,
              rotation: -6,
              opacity: 0,
              duration: 0.8,
              ease: "back.out(1.6)",
            },
            0.1,
          )
          .from(
            "[data-tick]",
            { scale: 0, duration: 0.4, ease: "back.out(3)", stagger: 0.08 },
            0.4,
          );
      });
    },
    { scope: card },
  );

  return (
    <>
      <div ref={marker} aria-hidden />
      <article
        ref={card}
        className={`project-card ${project.theme} mt-5 flex flex-col overflow-hidden rounded-[2rem] first-of-type:mt-0`}
        style={{ "--i": index } as CSSProperties}
      >
        <header className="flex h-[var(--card-bar)] shrink-0 items-center justify-between gap-6 border-b-2 border-fg/15 px-6 md:px-8">
          <h3 className="display text-[clamp(1.9rem,3vw,2.75rem)] whitespace-nowrap">
            {project.name}
          </h3>
          <p className="hidden font-semibold sm:block">{project.audience}</p>
        </header>
        <div className="grid min-h-0 flex-1 gap-6 p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,21rem)] md:gap-10 md:p-8">
          <div className="self-center">
            <p data-rise className="font-semibold sm:hidden">
              {project.audience}
            </p>
            <p
              data-rise
              className="mt-2 max-w-[34ch] text-lg leading-snug font-semibold sm:mt-0 sm:text-xl md:text-[1.4rem]"
            >
              {project.body}
            </p>
            <ul className="mt-5 grid gap-2.5 font-medium">
              {project.points.map((point) => (
                <li key={point} data-rise className="flex items-center gap-3">
                  <span
                    data-tick
                    aria-hidden
                    className="grid size-6 shrink-0 place-items-center rounded-full bg-fg text-bg"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="size-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <div
            data-art
            aria-hidden
            className="h-48 overflow-hidden rounded-3xl bg-fg/[0.08] md:h-full"
          >
            <ProjectArt name={project.art} />
          </div>
        </div>
      </article>
    </>
  );
}
