"use client";

import { useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

type Chapter = { id: string; name: string };

/**
 * A small marker in the corner that shows where you are in the story: one bar
 * per chapter, each filling up as you scroll through that chapter, and the
 * name of the chapter you are in. Click a bar to jump to its chapter.
 *
 * It appears when chapter 1 starts and leaves after the last chapter.
 */
export default function StoryProgress({
  chapters,
}: {
  chapters: readonly Chapter[];
}) {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);

  useGSAP(
    () => {
      const sections = chapters.map(({ id }) => document.getElementById(id));
      const fills = gsap.utils.toArray<HTMLElement>("[data-fill]", ref.current);
      // The "you are here" line sits a little below the middle of the screen.
      const line = "55%";
      gsap.set(fills, { scaleX: 0 });

      sections.forEach((section, i) => {
        if (!section) return;
        ScrollTrigger.create({
          trigger: section,
          start: `top ${line}`,
          end: `bottom ${line}`,
          onUpdate: (self) => gsap.set(fills[i], { scaleX: self.progress }),
          onToggle: (self) => {
            if (self.isActive) setActive(i);
          },
        });
      });

      ScrollTrigger.create({
        trigger: sections[0],
        endTrigger: sections[sections.length - 1],
        start: `top ${line}`,
        end: `bottom ${line}`,
        onToggle: (self) => setVisible(self.isActive),
      });
    },
    { scope: ref },
  );

  return (
    <nav
      ref={ref}
      aria-label="Chapters of the story"
      // The colours are fixed, because it sits at the bottom of the screen,
      // where the section colour can differ from the one behind the menu.
      className={`fixed right-5 bottom-5 z-30 flex items-center gap-4 rounded-full border-2 border-cream/50 bg-navy py-2 pr-5 pl-4 text-cream transition-[opacity,translate] duration-300 md:right-10 md:bottom-6 ${
        visible ? "" : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <ol className="flex">
        {chapters.map((chapter, i) => (
          <li key={chapter.id}>
            {/* The padding makes the thin bar easy to click or tap. */}
            <a
              href={`#${chapter.id}`}
              aria-label={`Chapter ${i + 1}: ${chapter.name}`}
              aria-current={i === active ? "step" : undefined}
              tabIndex={visible ? undefined : -1}
              className="block px-[3px] py-2.5"
            >
              <span className="block h-1.5 w-6 overflow-hidden rounded-full bg-cream/25 md:w-8">
                <span
                  data-fill
                  className="block h-full origin-left rounded-full bg-sun"
                />
              </span>
            </a>
          </li>
        ))}
      </ol>
      <p aria-hidden className="text-sm font-bold whitespace-nowrap">
        {active + 1}. {chapters[active].name}
      </p>
    </nav>
  );
}
