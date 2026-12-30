"use client";

import { useRef, type CSSProperties } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

export type ChatMessage = {
  /** Which step of the support flow this message belongs to (1 to 5). */
  step: number;
  /** "worker" = typed on this phone, "bot" = our reply, "note" = a status line. */
  from: "worker" | "bot" | "note";
  text: string;
  /** Show a small picture above the text, as if a photo was sent. */
  photo?: boolean;
};

export type SupportStep = {
  name: string;
  body: string;
  icon: IconName;
};

type Props = {
  title: string;
  steps: readonly SupportStep[];
  messages: readonly ChatMessage[];
  /** A small label shown on the first step. */
  triggerLabel: string;
};

/** How far apart two steps sit on the wheel, in degrees. */
const ANGLE = 28;
/** The share of each step's scrolling where the wheel rests before it turns. */
const HOLD = 0.62;

const ICONS = {
  message: "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z",
  questions: "M9 7h10M9 12h10M9 17h10M5 7h.01M5 12h.01M5 17h.01",
  ticket:
    "M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4zM14 9v6",
  fix: "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z",
  done: "M2 13l4 4 9-9M10.5 16.5l.5.5 10-10",
  back: "M15 5l-7 7 7 7",
  video:
    "M3 8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM15 10.5l6-3.5v10l-6-3.5",
  call: "M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z",
  more: "M12 5h.01M12 12h.01M12 19h.01",
  smile:
    "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.5 14c1.6 2.3 5.4 2.3 7 0M9 9.5h.01M15 9.5h.01",
  clip: "M20 11.5l-8.2 8.2a5 5 0 0 1-7-7l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8",
  camera:
    "M4 8a2 2 0 0 1 2-2h1.5l1.5-2h6l1.5 2H18a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM12 16a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
  mic: "M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zM6 11.5a6 6 0 0 0 12 0M12 17.5V21",
  send: "M4 12l16-8-6 16-2.5-6.5z",
};

export type IconName = keyof typeof ICONS;

function Icon({
  name,
  className,
  strokeWidth = 2,
}: {
  name: IconName;
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

/** A made-up time for each message, one minute apart. */
const timeOf = (index: number) => `10:${String(index + 2).padStart(2, "0")}`;

const clamp01 = gsap.utils.clamp(0, 1);
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * The support flow, told with a phone that stays still while you scroll.
 *
 * - The phone shows a WhatsApp chat that is "used" in front of you: the field
 *   worker's messages are typed into the box and sent, and our replies show
 *   "typing…" first.
 * - The steps sit on a wheel around the phone. Scrolling turns the wheel, one
 *   step at a time. On phones there is no room for a wheel, so the steps swap
 *   in one spot instead.
 * - The round icons show which step you are on. Click one to jump to it.
 */
export default function SupportScene({
  title,
  steps,
  messages,
  triggerLabel,
}: Props) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const scene = root.current;
      if (!scene) return;
      const find = gsap.utils.selector(scene);
      const one = (selector: string) => find(selector)[0] as HTMLElement;

      const rows = find("[data-row]") as HTMLElement[];
      const chat = one("[data-chat]");
      const typing = one("[data-typing]");
      const draft = one("[data-draft]");
      const placeholder = one("[data-placeholder]");
      const status = one("[data-status]");
      const sendButton = one("[data-send]");
      const phone = one("[data-phone]");
      const wheel = one("[data-wheel]");
      const wheelSteps = find("[data-wheel-step]") as HTMLElement[];
      const rail = one("[data-rail]");
      const railItems = find("[data-rail-item]") as HTMLElement[];

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const wideScreen = window.matchMedia("(min-width: 768px)");

      /* ---------- The chat on the phone ---------- */

      // The step whose messages are on the phone. -1 means an empty chat.
      let shownStep = -1;
      let arrived = false;
      let chatTimeline: gsap.core.Timeline | undefined;

      const keepNewestInView = () => {
        chat.scrollTop = chat.scrollHeight;
      };

      const setRow = (row: HTMLElement, shown: boolean) => {
        gsap.set(row, { height: shown ? "auto" : 0, opacity: shown ? 1 : 0 });
        gsap.set(row.firstElementChild, { scale: 1, opacity: 1 });
        gsap.set(row.querySelector("[data-ticks]"), {
          color: shown ? "#53bdeb" : "#8696a0",
        });
      };

      const setComposer = (text: string) => {
        draft.textContent = text;
        placeholder.style.opacity = text ? "0" : "1";
        sendButton.dataset.mode = text ? "send" : "mic";
      };

      /** Adds one message to the timeline, acted out the way it would happen. */
      const actOut = (timeline: gsap.core.Timeline, row: HTMLElement) => {
        const bubble = row.firstElementChild;
        const popIn = (origin: string) => {
          timeline
            .set(row, { opacity: 1 })
            .fromTo(
              row,
              { height: 0 },
              { height: "auto", duration: 0.28, ease: "power2.out" },
            )
            .fromTo(
              bubble,
              { scale: 0.5, opacity: 0, transformOrigin: origin },
              { scale: 1, opacity: 1, duration: 0.4, ease: "back.out(1.7)" },
              "<",
            );
        };

        if (row.dataset.from === "worker") {
          // Typed into the message box, letter by letter, then sent.
          const text = row.dataset.text ?? "";
          const typed = { letters: 0 };
          timeline
            .to(typed, {
              letters: text.length,
              duration: gsap.utils.clamp(0.45, 1.2, text.length * 0.028),
              ease: "none",
              onUpdate: () =>
                setComposer(text.slice(0, Math.round(typed.letters))),
            })
            .to(
              sendButton,
              { scale: 0.8, duration: 0.09, repeat: 1, yoyo: true },
              "+=0.18",
            )
            .call(() => setComposer(""));
          popIn("100% 100%");
          timeline.to(
            row.querySelector("[data-ticks]"),
            { color: "#53bdeb", duration: 0.2 },
            "+=0.3",
          );
        } else if (row.dataset.from === "bot") {
          // Our side shows "typing…" for a moment before the reply lands.
          timeline
            .call(() => {
              status.textContent = "typing…";
            })
            .to(typing, { height: "auto", opacity: 1, duration: 0.22 }, "+=0.15")
            .to({}, { duration: 0.8 })
            .set(typing, { height: 0, opacity: 0 })
            .call(() => {
              status.textContent = "online";
            });
          popIn("0% 100%");
        } else {
          timeline.to({}, { duration: 0.25 });
          popIn("50% 50%");
        }
        timeline.to({}, { duration: 0.2 });
      };

      const showStep = (next: number) => {
        const previous = shownStep;
        shownStep = next;
        chatTimeline?.kill();
        gsap.set(typing, { height: 0, opacity: 0 });
        gsap.set(sendButton, { scale: 1 });
        setComposer("");
        status.textContent = "online";

        // Only the newest step is acted out. Everything else just appears.
        const fresh: HTMLElement[] = [];
        rows.forEach((row) => {
          const step = Number(row.dataset.step) - 1;
          if (!reduceMotion && step === next && next > previous) {
            setRow(row, false);
            fresh.push(row);
          } else {
            setRow(row, step <= next);
          }
        });
        keepNewestInView();
        if (!fresh.length) return;

        const timeline = gsap.timeline({ onUpdate: keepNewestInView });
        fresh.forEach((row) => actOut(timeline, row));
        chatTimeline = timeline;
      };

      /* ---------- The wheel of steps and the round icons ---------- */

      let radius = 0;
      let position = 0;

      const drawWheel = () => {
        const current = Math.round(position);
        const wide = wideScreen.matches;
        wheelSteps.forEach((step, i) => {
          const offset = i - position;
          const distance = Math.abs(offset);
          if (wide) {
            // Next to the phone a step is bright. One place away it is dim,
            // and beyond that it has turned out of sight.
            gsap.set(step, {
              rotation: offset * ANGLE,
              transformOrigin: `${-radius}px 50%`,
              yPercent: -50,
              y: 0,
              opacity:
                distance <= 1
                  ? 1 - 0.78 * distance
                  : 0.22 * clamp01((1.6 - distance) / 0.6),
            });
          } else {
            gsap.set(step, {
              rotation: 0,
              yPercent: 0,
              y: offset * 36,
              opacity: clamp01(1 - distance * 1.8),
            });
          }
          gsap.set(step.querySelectorAll("[data-label], [data-detail]"), {
            opacity: wide ? clamp01(1 - distance * 2.6) : 1,
          });
          step.style.pointerEvents = i === current ? "" : "none";
        });

        rail.style.setProperty("--p", String(position / (steps.length - 1)));
        railItems.forEach((item, i) => {
          item.dataset.state =
            i < current ? "done" : i === current ? "active" : "todo";
          if (i === current) item.setAttribute("aria-current", "step");
          else item.removeAttribute("aria-current");
        });

        if (arrived && current !== shownStep) showStep(current);
      };

      const measure = () => {
        // The wheel turns around the left edge of the phone.
        radius =
          wheel.getBoundingClientRect().left -
          phone.getBoundingClientRect().left;
        drawWheel();
      };

      showStep(-1);

      ScrollTrigger.create({
        trigger: scene,
        start: "top top",
        end: "bottom bottom",
        onRefresh: measure,
        onUpdate: (self) => {
          const count = steps.length;
          const raw = Math.min(self.progress * count, count - 0.0001);
          const index = Math.floor(raw);
          // Each step rests for a while, then the wheel turns to the next.
          const turn =
            index === count - 1
              ? 0
              : smooth(clamp01((raw - index - HOLD) / (1 - HOLD)));
          position = reduceMotion ? Math.round(index + turn) : index + turn;
          drawWheel();
        },
      });

      // The chat starts when the scene is well on screen, not before.
      ScrollTrigger.create({
        trigger: scene,
        start: "top 55%",
        end: "bottom top",
        onToggle: (self) => {
          if (self.isActive) {
            arrived = true;
            drawWheel();
          } else if (self.progress === 0) {
            arrived = false;
            showStep(-1);
          }
        },
      });

      measure();
      return () => chatTimeline?.kill();
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      id="support"
      className="support-scene"
      style={{ "--steps": steps.length } as CSSProperties}
    >
      {steps.map((step, i) => (
        <span
          key={step.name}
          id={`support-step-${i + 1}`}
          aria-hidden
          className="support-anchor"
          style={{ "--i": i } as CSSProperties}
        />
      ))}

      <div className="sticky top-0 grid h-svh grid-cols-[minmax(0,1fr)_auto] grid-rows-[minmax(0,1fr)_auto] gap-x-3 gap-y-4 overflow-hidden px-5 pt-4 pb-[4.5rem] md:grid-cols-[minmax(0,9fr)_minmax(0,11fr)_auto] md:grid-rows-1 md:gap-x-10 md:px-10 md:py-0">
        {/* The phone */}
        <div className="relative flex min-h-0 items-center justify-center md:py-[max(1.25rem,7svh)]">
          <div
            aria-hidden
            className="absolute top-1/2 left-1/2 aspect-square h-[125%] -translate-1/2 rounded-full bg-[radial-gradient(circle_closest-side,rgb(37_211_102/0.3),transparent)]"
          />
          <div
            data-phone
            role="img"
            aria-label={`Example WhatsApp chat with ${title}`}
            className="relative flex h-full max-h-[39rem] w-[min(19rem,100%)] flex-col rounded-[2.6rem] bg-[#0c0c11] p-[9px] shadow-[0_30px_60px_-20px_rgb(0_0_0/0.6),inset_0_0_0_2px_rgb(255_255_255/0.14)]"
          >
            <span className="absolute top-28 -left-[3px] h-9 w-[3px] rounded-l bg-[#0c0c11]" />
            <span className="absolute top-40 -left-[3px] h-14 w-[3px] rounded-l bg-[#0c0c11]" />
            <span className="absolute top-36 -right-[3px] h-20 w-[3px] rounded-r bg-[#0c0c11]" />

            <div
              aria-hidden
              className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[2.1rem] bg-[#efeae2] text-[#111b21]"
            >
              {/* Status bar and the chat's top bar */}
              <div className="bg-[#008069] text-white">
                <div className="relative flex h-8 items-end justify-between px-6 text-[0.7rem] font-bold">
                  <span>9:41</span>
                  <span className="absolute top-2 left-1/2 h-[1.1rem] w-[4.4rem] -translate-x-1/2 rounded-full bg-black" />
                  <span className="flex items-center gap-1.5">
                    <svg viewBox="0 0 18 12" className="h-2.5" fill="currentColor">
                      <rect x="0" y="8" width="3" height="4" rx="1" />
                      <rect x="5" y="5" width="3" height="7" rx="1" />
                      <rect x="10" y="2.5" width="3" height="9.5" rx="1" />
                      <rect x="15" y="0" width="3" height="12" rx="1" />
                    </svg>
                    <svg viewBox="0 0 26 12" className="h-2.5" fill="none">
                      <rect
                        x="0.75"
                        y="0.75"
                        width="21.5"
                        height="10.5"
                        rx="3"
                        stroke="currentColor"
                        strokeOpacity="0.6"
                        strokeWidth="1.5"
                      />
                      <rect x="3" y="3" width="14" height="6" rx="1.5" fill="currentColor" />
                      <rect x="24" y="4" width="2" height="4" rx="1" fill="currentColor" />
                    </svg>
                  </span>
                </div>
                <div className="flex items-center gap-2 py-2.5 pr-3 pl-1.5">
                  <Icon name="back" className="size-5 shrink-0" strokeWidth={2.5} />
                  <span className="display flex size-9 shrink-0 items-center justify-center rounded-full bg-sun text-xs text-navy">
                    B2G
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[0.95rem] leading-tight font-bold">
                      {title}
                    </span>
                    <span data-status className="block text-xs opacity-85">
                      online
                    </span>
                  </span>
                  <Icon name="video" className="size-5 shrink-0" />
                  <Icon name="call" className="ml-2 size-[1.1rem] shrink-0" />
                  <Icon name="more" className="ml-1 size-5 shrink-0" strokeWidth={3} />
                </div>
              </div>

              {/* The chat itself, on WhatsApp's doodle wallpaper */}
              <div className="relative min-h-0 flex-1">
                <div className="doodles absolute inset-0 bg-[#8a7f6b]/20 [mask-size:150px_150px]" />
                <div
                  data-chat
                  className="absolute inset-0 overflow-hidden px-2.5 pt-2 pb-0.5 text-[0.85rem] leading-snug"
                >
                  <p className="mx-auto mb-2 w-fit rounded-md bg-white/90 px-2.5 py-1 text-[0.68rem] font-semibold text-[#54656f] shadow-[0_1px_0.5px_rgb(11_20_26/0.13)]">
                    Today
                  </p>
                  {messages.map((message, i) => {
                    if (message.from === "note") {
                      return (
                        <div
                          key={i}
                          data-row
                          data-step={message.step}
                          data-from="note"
                          className="flex justify-center overflow-hidden"
                        >
                          <p className="mb-1.5 rounded-md bg-[#ffeecd] px-2.5 py-1 text-center text-[0.7rem] font-semibold text-[#54656f] shadow-[0_1px_0.5px_rgb(11_20_26/0.13)]">
                            {message.text}
                          </p>
                        </div>
                      );
                    }
                    const mine = message.from === "worker";
                    return (
                      <div
                        key={i}
                        data-row
                        data-step={message.step}
                        data-from={message.from}
                        data-text={message.text}
                        className={`flex overflow-hidden ${mine ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`mb-1.5 max-w-[86%] rounded-lg px-2 pt-1.5 pb-1 shadow-[0_1px_0.5px_rgb(11_20_26/0.13)] ${
                            mine
                              ? "rounded-tr-none bg-[#d9fdd3]"
                              : "rounded-tl-none bg-white"
                          }`}
                        >
                          {message.photo && (
                            <span className="mb-1.5 grid h-24 w-44 max-w-full place-items-center rounded-md bg-[#1f2c34] text-[0.68rem] font-semibold text-white/55">
                              <svg viewBox="0 0 64 40" className="h-9" fill="none">
                                <rect
                                  x="6"
                                  y="8"
                                  width="52"
                                  height="24"
                                  rx="10"
                                  stroke="currentColor"
                                  strokeWidth="3"
                                />
                                <path
                                  d="M20 26l24-12M44 26L20 14"
                                  stroke="currentColor"
                                  strokeWidth="3"
                                  strokeLinecap="round"
                                />
                              </svg>
                            </span>
                          )}
                          <p>
                            {message.text}
                            <span className="relative top-1 float-right ml-2.5 flex items-center gap-1 text-[0.62rem] text-[#667781]">
                              {timeOf(i)}
                              {mine && (
                                <span data-ticks className="text-[#53bdeb]">
                                  <Icon
                                    name="done"
                                    className="size-3.5"
                                    strokeWidth={2.4}
                                  />
                                </span>
                              )}
                            </span>
                          </p>
                        </div>
                      </div>
                    );
                  })}
                  <div data-typing className="h-0 overflow-hidden opacity-0">
                    <p className="mb-1.5 flex w-fit items-center gap-1 rounded-lg rounded-tl-none bg-white px-3 py-2.5 shadow-[0_1px_0.5px_rgb(11_20_26/0.13)]">
                      {[0, 1, 2].map((dot) => (
                        <span
                          key={dot}
                          className="typing-dot size-1.5 rounded-full bg-[#667781]"
                          style={{ animationDelay: `${dot * 0.15}s` }}
                        />
                      ))}
                    </p>
                  </div>
                </div>
              </div>

              {/* The message box */}
              <div className="relative flex items-center gap-1.5 px-1.5 pt-1.5 pb-2.5">
                <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full bg-white px-2.5 py-2 text-[#54656f]">
                  <Icon name="smile" className="size-5 shrink-0" />
                  <span className="relative min-w-0 flex-1 text-[0.85rem] leading-tight">
                    <span
                      data-placeholder
                      className="absolute inset-0 opacity-70"
                    >
                      Message
                    </span>
                    <span
                      data-draft
                      className="block min-h-[1.25em] truncate text-[#111b21]"
                    />
                  </span>
                  <Icon name="clip" className="size-[1.1rem] shrink-0" />
                  <Icon name="camera" className="size-5 shrink-0" />
                </div>
                <span
                  data-send
                  data-mode="mic"
                  className="group grid size-10 shrink-0 place-items-center rounded-full bg-[#00a884] text-white"
                >
                  <Icon
                    name="mic"
                    className="size-5 group-data-[mode=send]:hidden"
                  />
                  <Icon
                    name="send"
                    className="hidden size-5 group-data-[mode=send]:block"
                  />
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* The steps */}
        <ol
          data-wheel
          className="support-wheel col-span-2 row-start-2 md:col-span-1 md:col-start-2 md:row-start-1"
        >
          {steps.map((step, i) => (
            <li key={step.name} data-wheel-step>
              {i === 0 && (
                <p
                  data-label
                  className="mb-2 w-fit rounded-full bg-fg px-3 py-1 text-xs font-bold whitespace-nowrap text-bg md:mb-0 md:px-4 md:py-1.5 md:text-sm"
                >
                  {triggerLabel}
                </p>
              )}
              <div className="flex items-center gap-3 md:gap-5">
                <span
                  aria-hidden
                  className="display w-[var(--num)] shrink-0 text-5xl text-accent md:text-[clamp(4rem,7vw,7.5rem)]"
                >
                  {i + 1}
                </span>
                <h3 className="max-w-[18ch] text-xl leading-[1.1] font-bold md:text-[clamp(1.5rem,2.5vw,2.6rem)]">
                  {step.name}
                </h3>
              </div>
              <p
                data-detail
                className="mt-2 max-w-[30rem] text-[0.95rem] leading-snug md:mt-0 md:text-lg md:leading-relaxed"
              >
                {step.body}
              </p>
            </li>
          ))}
        </ol>

        {/* The round icons */}
        <nav
          data-rail
          aria-label="Steps of the support flow"
          className="support-rail col-start-2 row-start-1 self-center md:col-start-3"
        >
          <span aria-hidden className="support-rail-fill" />
          {steps.map((step, i) => (
            <a
              key={step.name}
              data-rail-item
              href={`#support-step-${i + 1}`}
              aria-label={`Step ${i + 1}: ${step.name}`}
              title={step.name}
            >
              <Icon name={step.icon} strokeWidth={2.2} />
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
}
