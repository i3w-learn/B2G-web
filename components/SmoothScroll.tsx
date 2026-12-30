"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/**
 * Two page-wide scroll behaviours:
 * 1. Smooth scrolling (Lenis), kept in step with GSAP's scroll animations.
 * 2. Colour themes: when a section with `data-section-theme` reaches the
 *    top of the screen, the menu and the fixed button switch to its colours.
 */
export default function SmoothScroll() {
  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let lenis: Lenis | undefined;
    let tick: ((time: number) => void) | undefined;

    if (!reduceMotion) {
      lenis = new Lenis({ anchors: true });
      lenis.on("scroll", ScrollTrigger.update);
      tick = (time) => lenis?.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const root = document.documentElement;
    const triggers = gsap.utils
      .toArray<HTMLElement>("[data-section-theme]")
      .map((section) =>
        ScrollTrigger.create({
          trigger: section,
          // The line sits near the top of the screen, level with the menu
          // and the fixed button, because those are what the theme colours.
          start: "top 64px",
          end: "bottom 64px",
          onToggle: (self) => {
            if (self.isActive) {
              root.dataset.theme = section.dataset.sectionTheme;
            }
          },
        }),
      );

    // Web fonts change text height once they load, so measure again.
    document.fonts.ready.then(() => ScrollTrigger.refresh());

    return () => {
      triggers.forEach((trigger) => trigger.kill());
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
    };
  }, []);

  return null;
}
