"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

export type ChatMessage = {
  /** Which step of the support flow this message belongs to (1 to 5). */
  step: number;
  /** "worker" = the field worker, "bot" = our reply, "note" = a status line. */
  from: "worker" | "bot" | "note";
  text: string;
  /** Show a small picture block above the text, as if a photo was sent. */
  photo?: boolean;
  /** A small line under the bubble, such as "Delivered". */
  meta?: string;
};

type Props = {
  title: string;
  caption: string;
  messages: readonly ChatMessage[];
};

const BUBBLE = {
  worker: "self-end rounded-2xl rounded-br-md bg-navy text-cream",
  bot: "self-start rounded-2xl rounded-bl-md bg-butter text-navy",
};

/**
 * An example support chat that writes itself as you scroll.
 *
 * On wide screens the chat stays in place beside the steps, and each message
 * appears when its step (the element with id `support-step-N`) reaches the
 * middle of the screen. On phones the messages appear as the chat scrolls in.
 */
export default function SupportChat({ title, caption, messages }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const bubbles = gsap.utils.toArray<HTMLElement>(
        "[data-bubble]",
        ref.current,
      );

      const reveal = (
        triggerFor: (bubble: HTMLElement) => Element | null,
        start: string,
      ) => {
        bubbles.forEach((bubble) => {
          gsap.from(bubble, {
            opacity: 0,
            y: 18,
            scale: 0.94,
            duration: 0.45,
            ease: "back.out(1.6)",
            // Messages in the same step arrive one after another.
            delay: Number(bubble.dataset.order) * 0.3,
            scrollTrigger: {
              trigger: triggerFor(bubble),
              start,
              toggleActions: "play none none reverse",
            },
          });
        });
      };

      const motion = "(prefers-reduced-motion: no-preference)";
      const media = gsap.matchMedia();
      media.add(`${motion} and (min-width: 768px)`, () =>
        reveal(
          (bubble) =>
            document.getElementById(`support-step-${bubble.dataset.step}`),
          "top 62%",
        ),
      );
      media.add(`${motion} and (max-width: 767px)`, () =>
        reveal((bubble) => bubble, "top 90%"),
      );
    },
    { scope: ref },
  );

  return (
    <div
      ref={ref}
      className="theme-white mx-auto w-full max-w-[24rem] rounded-[2rem] border-2 border-navy p-4 pb-5"
    >
      <div className="flex items-center gap-3 border-b-2 border-fg/15 pb-3">
        <span
          aria-hidden
          className="display flex size-10 items-center justify-center rounded-full bg-sun text-sm"
        >
          B2G
        </span>
        <div>
          <p className="leading-tight font-bold">{title}</p>
          <p className="text-sm opacity-70">{caption}</p>
        </div>
      </div>

      <div className="flex flex-col gap-2.5 pt-4 text-[0.95rem] leading-snug">
        {messages.map((message, i) => {
          const order = messages
            .slice(0, i)
            .filter((earlier) => earlier.step === message.step).length;

          if (message.from === "note") {
            return (
              <p
                key={i}
                data-bubble
                data-step={message.step}
                data-order={order}
                className="self-center rounded-full border-2 border-fg/20 px-3 py-1 text-xs font-semibold"
              >
                {message.text}
              </p>
            );
          }

          return (
            <div
              key={i}
              data-bubble
              data-step={message.step}
              data-order={order}
              className={`max-w-[84%] px-3.5 py-2.5 ${BUBBLE[message.from]}`}
            >
              {message.photo && (
                <span
                  aria-hidden
                  className="mb-2 block h-20 w-36 rounded-lg bg-sun"
                />
              )}
              <p>{message.text}</p>
              {message.meta && (
                <p className="mt-1 text-xs font-semibold opacity-70">
                  {message.meta}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
