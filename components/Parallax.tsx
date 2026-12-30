"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

type Props = {
  children: ReactNode;
  className?: string;
  /** Where the element sits when it enters the screen, e.g. `{ y: 80 }`. */
  from: gsap.TweenVars;
  /** Where the element sits when it leaves the screen, e.g. `{ y: -80 }`. */
  to: gsap.TweenVars;
  /** Skip the effect on small screens, where columns stack on top of each other. */
  desktopOnly?: boolean;
  /**
   * Scroll position where the movement starts. The default is the moment the
   * element enters the bottom of the screen. Pass `0` for things that are
   * already on screen when the page loads.
   */
  start?: string | number;
  /** Scroll position where the movement ends. The default is the moment the element leaves the top of the screen. */
  end?: string | number;
};

/**
 * Moves its children between `from` and `to` as the page scrolls past them.
 * Because the movement is tied to scroll position, elements with different
 * values appear to sit at different depths. That is the parallax effect.
 */
export default function Parallax({
  children,
  className,
  from,
  to,
  desktopOnly = false,
  start = "top bottom",
  end = "bottom top",
}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const query = desktopOnly
        ? "(prefers-reduced-motion: no-preference) and (min-width: 768px)"
        : "(prefers-reduced-motion: no-preference)";

      gsap.matchMedia().add(query, () => {
        gsap.fromTo(ref.current, from, {
          ...to,
          ease: "none",
          scrollTrigger: {
            trigger: ref.current,
            start,
            end,
            scrub: true,
          },
        });
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
