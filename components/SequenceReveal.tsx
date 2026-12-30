"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

type Props = {
  children: ReactNode;
  className?: string;
  /**
   * "row": the steps sit side by side on wide screens, so one scroll movement
   * fills them left to right. On phones they stack and fill one at a time.
   * "column": the steps always stack, so each one fills as it reaches you.
   */
  mode: "row" | "column";
};

/**
 * A numbered list whose steps "switch on" in order as you scroll: a coloured
 * line draws across the top of each step and its text goes from dim to full.
 *
 * Each step needs: `data-step` on the <li>, `data-step-bar` on the line, and
 * `data-step-body` on the wrapper around its text.
 */
export default function SequenceReveal({ children, className, mode }: Props) {
  const ref = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      const steps = gsap.utils.toArray<HTMLElement>("[data-step]", ref.current);
      const parts = (step: HTMLElement) => ({
        bar: step.querySelector("[data-step-bar]"),
        body: step.querySelector("[data-step-body]"),
      });

      const oneByOne = () => {
        steps.forEach((step) => {
          const { bar, body } = parts(step);
          gsap
            .timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: step,
                start: "top 88%",
                end: "top 55%",
                scrub: true,
              },
            })
            .fromTo(bar, { scaleX: 0 }, { scaleX: 1 }, 0)
            .fromTo(body, { opacity: 0.25 }, { opacity: 1 }, 0);
        });
      };

      const leftToRight = () => {
        const timeline = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: ref.current,
            start: "top 80%",
            end: "top 25%",
            scrub: true,
          },
        });
        steps.forEach((step, i) => {
          const { bar, body } = parts(step);
          timeline
            .fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 1 }, i)
            .fromTo(body, { opacity: 0.25 }, { opacity: 1, duration: 0.7 }, i);
        });
      };

      const motion = "(prefers-reduced-motion: no-preference)";
      const media = gsap.matchMedia();
      if (mode === "row") {
        media.add(`${motion} and (min-width: 768px)`, leftToRight);
        media.add(`${motion} and (max-width: 767px)`, oneByOne);
      } else {
        media.add(motion, oneByOne);
      }
    },
    { scope: ref },
  );

  return (
    <ol ref={ref} className={className}>
      {children}
    </ol>
  );
}
