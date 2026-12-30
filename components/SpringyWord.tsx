"use client";

import type { PointerEvent } from "react";
import { gsap } from "@/lib/gsap";

type Props = {
  text: string;
  className?: string;
};

/**
 * A word whose letters behave like jelly. Hover a letter and it gets pressed
 * down, then bounces back and wobbles until it settles. The letters next to
 * it wobble too, a little later and a little less, like a wave passing along.
 */
export default function SpringyWord({ text, className }: Props) {
  const bounce = (event: PointerEvent<HTMLSpanElement>, hovered: number) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const letters = gsap.utils.toArray<HTMLElement>(
      "[data-letter]",
      event.currentTarget.parentElement,
    );
    letters.forEach((letter, i) => {
      const distance = Math.abs(i - hovered);
      const strength = 1 / (1 + distance * 1.4);
      // Stop any bounce that is still running, so quick hovers do not fight.
      gsap.killTweensOf(letter);
      gsap
        .timeline({ delay: distance * 0.07 })
        // Press the letter down and let it bulge sideways...
        .to(letter, {
          scaleY: 1 - 0.24 * strength,
          scaleX: 1 + 0.14 * strength,
          duration: 0.13,
          ease: "power2.out",
        })
        // ...then let go, so it springs back and wobbles.
        .to(letter, {
          scaleY: 1,
          scaleX: 1,
          duration: 1.3,
          ease: "elastic.out(1.2, 0.28)",
        });
    });
  };

  return (
    <p aria-hidden className={className}>
      {[...text].map((letter, i) => (
        <span
          key={i}
          data-letter
          onPointerEnter={(event) => bounce(event, i)}
          className="inline-block origin-bottom will-change-transform"
        >
          {letter}
        </span>
      ))}
    </p>
  );
}
