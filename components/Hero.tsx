"use client";

import dynamic from "next/dynamic";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

// Three.js is big and only works in the browser, so it loads as its own
// file. Until it arrives, a plain-text "B2G" holds its place.
const LogoScene = dynamic(() => import("./LogoScene"), { ssr: false });

/** A random number maker that gives the same numbers every time for one seed. */
function seededRandom(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const random = seededRandom(11);
const STARS = Array.from({ length: 48 }, () => ({
  left: `${(random() * 100).toFixed(2)}%`,
  top: `${(random() * 68).toFixed(2)}%`,
  size: `${(1.5 + random() * 2.5).toFixed(1)}px`,
  opacity: Number((0.35 + random() * 0.65).toFixed(2)),
}));

/**
 * `depth` is how many pixels the cloud follows the mouse.
 * `travel` is how many pixels it slides sideways while you scroll the hero.
 * Bigger numbers mean the cloud is closer to you. That difference in speed
 * between near and far clouds is the parallax effect.
 */
const CLOUDS = [
  { place: "left-[7%] top-[20%] w-[12vw] min-w-20", depth: 10, travel: -70, front: false },
  { place: "right-[9%] top-[25%] w-[9vw] min-w-16", depth: 8, travel: 50, front: false },
  { place: "left-[16%] top-[56%] w-[8vw] min-w-14", depth: 16, travel: -130, front: false },
  { place: "right-[2%] top-[48%] w-[18vw] min-w-28", depth: 34, travel: 260, front: true },
  { place: "-left-[5%] top-[36%] w-[21vw] min-w-32", depth: 42, travel: -340, front: true },
];

function Cloud({ place, depth, travel }: (typeof CLOUDS)[number]) {
  return (
    <div
      className={`cloud float absolute ${place}`}
      data-travel={travel}
      style={{ "--depth": `${depth}px` } as CSSProperties}
    >
      <svg viewBox="0 0 120 56" className="block w-full fill-white">
        <rect x="0" y="28" width="120" height="28" rx="14" />
        <circle cx="46" cy="26" r="22" />
        <circle cx="78" cy="32" r="16" />
      </svg>
    </div>
  );
}

type Props = {
  /** The menu, drawn on top of the sky. */
  header: ReactNode;
  /** The headline that sits on the hill. */
  children: ReactNode;
};

/**
 * The opening scene. It stays pinned to the screen while you scroll through
 * it, and during that scroll the sky goes from day to dusk to night, the
 * clouds drift apart at different speeds, and the 3D "B2G" turns.
 */
export default function Hero({ header, children }: Props) {
  const wrapper = useRef<HTMLElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);

  useGSAP(
    () => {
      const range = {
        trigger: wrapper.current,
        start: "top top",
        end: "bottom bottom",
      };

      // The 3D scene reads this number every frame.
      ScrollTrigger.create({
        ...range,
        onUpdate: (self) => {
          progress.current = self.progress;
        },
      });

      // Day, dusk, night. Positions are shares of the hero scroll (0 to 1).
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: { ...range, scrub: true },
        })
        .to(".sky-dusk", { opacity: 1, duration: 0.3 }, 0.08)
        .to(".sky-night", { opacity: 1, duration: 0.28 }, 0.4)
        .to(".halo", { opacity: 0.3, duration: 0.4 }, 0.2)
        .to(".cloud", { opacity: 0.28, duration: 0.3 }, 0.38)
        .to(".stars", { opacity: 1, duration: 0.25 }, 0.5)
        .set({}, {}, 1);

      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const scrub = { ease: "none", scrollTrigger: { ...range, scrub: true } };
        gsap.to(".cloud", {
          x: (_, cloud: HTMLElement) => Number(cloud.dataset.travel),
          ...scrub,
        });
        gsap.to(".rays", { rotate: 50, ...scrub });
        gsap.to(".halo", { scale: 1.2, ...scrub });
      });
    },
    { scope: wrapper },
  );

  useEffect(() => {
    const scene = sticky.current;
    const section = wrapper.current;
    if (!scene || !section) return;

    // Tell the layers where the mouse is, from -1 (left/top) to 1 (right/bottom).
    let frame = 0;
    const onPointerMove = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        scene.style.setProperty(
          "--mx",
          String((event.clientX / window.innerWidth) * 2 - 1),
        );
        scene.style.setProperty(
          "--my",
          String((event.clientY / window.innerHeight) * 2 - 1),
        );
      });
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    // Stop drawing the 3D scene once the hero has scrolled away.
    const observer = new IntersectionObserver(([entry]) =>
      setActive(entry.isIntersecting),
    );
    observer.observe(section);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove);
      observer.disconnect();
    };
  }, []);

  return (
    <section ref={wrapper} className="relative h-[220svh] bg-cream">
      {/* Invisible markers that switch the menu colours from day to night. */}
      <div
        data-section-theme="sun"
        className="pointer-events-none absolute inset-x-0 top-0 h-[38svh]"
      />
      <div
        data-section-theme="night"
        className="pointer-events-none absolute inset-x-0 top-[38svh] bottom-0"
      />

      <div ref={sticky} className="sticky top-0 h-svh overflow-hidden">
        <div aria-hidden className="absolute inset-0">
          <div className="sky-day absolute inset-0" />
          <div className="sky-dusk absolute inset-0 opacity-0" />
          <div className="sky-night absolute inset-0 opacity-0" />

          <div className="stars absolute inset-0 opacity-0">
            {STARS.map((star, i) => (
              <span
                key={i}
                className="absolute rounded-full bg-white"
                style={{
                  left: star.left,
                  top: star.top,
                  width: star.size,
                  height: star.size,
                  opacity: star.opacity,
                }}
              />
            ))}
          </div>

          <div className="rays absolute top-[40%] left-1/2 size-[190vmax] -translate-x-1/2 -translate-y-1/2 rounded-full" />
          <div className="halo absolute top-[40%] left-1/2 size-[118vmin] -translate-x-1/2 -translate-y-1/2 rounded-full" />

          {CLOUDS.filter((cloud) => !cloud.front).map((cloud) => (
            <Cloud key={cloud.place} {...cloud} />
          ))}

          {/* Plain-text stand-in, shown until the 3D version is ready. */}
          <p
            className={`display absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-[clamp(7rem,27vw,26rem)] text-navy transition-opacity duration-500 ${
              ready ? "opacity-0" : "opacity-100"
            }`}
          >
            B2G
          </p>
          <div className="absolute inset-0">
            <LogoScene
              progress={progress}
              active={active}
              onReady={() => setReady(true)}
            />
          </div>

          {CLOUDS.filter((cloud) => cloud.front).map((cloud) => (
            <Cloud key={cloud.place} {...cloud} />
          ))}

          <div className="hill theme-cream absolute -inset-x-[12%] bottom-0 h-[max(27svh,8.5rem)]" />
        </div>

        {header}

        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-5 pb-6 text-center text-navy md:pb-8">
          {children}
          <svg
            aria-hidden
            viewBox="0 0 16 24"
            className="mt-4 h-6 w-4 fill-none stroke-current stroke-2 [@media(max-height:500px)]:hidden"
          >
            <path d="M8 1v21M1.5 15.5 8 22l6.5-6.5" />
          </svg>
        </div>
      </div>
    </section>
  );
}
