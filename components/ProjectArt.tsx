/**
 * The small moving picture inside each project card. Each one shows what the
 * product does. The movement itself lives in app/globals.css (the `art-…`
 * classes), and is switched off for people who ask for reduced motion.
 */

/** A VR headset, with lesson shapes circling around it. */
function HeadsetArt() {
  return (
    <svg viewBox="0 0 320 224" className="h-full w-full">
      <circle
        cx="160"
        cy="112"
        r="98"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.3"
        strokeWidth="2"
        strokeDasharray="1 10"
        strokeLinecap="round"
      />
      <g className="art-spin">
        <circle cx="160" cy="14" r="10" fill="var(--accent)" />
        <path
          d="M245 161l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z"
          fill="currentColor"
        />
        <rect
          x="67"
          y="153"
          width="16"
          height="16"
          rx="4"
          fill="var(--coral)"
        />
      </g>
      <g className="art-bob">
        <path
          d="M88 104c2-44 142-44 144 0"
          fill="none"
          stroke="currentColor"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <rect x="82" y="80" width="156" height="72" rx="30" fill="currentColor" />
        <rect x="96" y="94" width="128" height="44" rx="20" fill="var(--bg)" />
        <circle cx="131" cy="116" r="13" fill="var(--accent)" />
        <circle cx="189" cy="116" r="13" fill="var(--accent)" />
        <circle cx="127" cy="112" r="4" fill="#fff" />
        <circle cx="185" cy="112" r="4" fill="#fff" />
      </g>
    </svg>
  );
}

/** German words on one side, their meaning on the other. */
function WordsArt() {
  return (
    <div className="flex h-full w-full flex-col justify-center gap-3 px-5 text-lg font-bold">
      <div className="flex items-end gap-2.5">
        <svg viewBox="0 0 44 44" className="size-11 shrink-0">
          <circle cx="22" cy="22" r="21" fill="var(--accent)" />
          <circle cx="15" cy="19" r="3" fill="#fff" />
          <circle cx="29" cy="19" r="3" fill="#fff" />
          <path
            d="M14 27c4 5 12 5 16 0"
            fill="none"
            stroke="#fff"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
        <p className="art-words rounded-2xl rounded-bl-sm bg-fg px-4 py-2.5 text-bg">
          <span>Hallo!</span>
          <span>Guten Tag</span>
          <span>Danke</span>
        </p>
      </div>
      <p className="art-words art-words-reply self-end rounded-2xl rounded-br-sm bg-white px-4 py-2.5 text-navy">
        <span>Hello!</span>
        <span>Good day</span>
        <span>Thank you</span>
      </p>
    </div>
  );
}

/** A growth chart: one child inside the healthy band, one falling below it. */
function GrowthArt() {
  const healthy = [
    [56, 150],
    [108, 130],
    [160, 110],
    [212, 88],
    [264, 66],
  ];
  return (
    <svg viewBox="0 0 320 224" className="h-full w-full">
      <path
        d="M38 26v164h258"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.4"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M38 146C112 118 204 78 296 42v54C204 122 112 152 38 178z"
        fill="currentColor"
        fillOpacity="0.13"
      />
      <path
        className="art-draw"
        pathLength={1}
        d={`M${healthy.map((point) => point.join(" ")).join("L")}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {healthy.map(([x, y], i) => (
        <circle
          key={x}
          className="art-dot"
          style={{ animationDelay: `${i * 0.45}s` }}
          cx={x}
          cy={y}
          r="6"
          fill="currentColor"
        />
      ))}
      <path
        className="art-draw"
        pathLength={1}
        d="M56 166L108 160L160 160L212 166L264 176"
        fill="none"
        stroke="#fff"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        className="art-ping"
        cx="264"
        cy="176"
        r="8"
        fill="none"
        stroke="var(--coral)"
        strokeWidth="3"
      />
      <circle cx="264" cy="176" r="8" fill="var(--coral)" />
    </svg>
  );
}

/** A tiny support chat that plays again and again. */
function ChatArt() {
  return (
    <div className="flex h-full w-full flex-col justify-center gap-2 px-5 text-[0.95rem] leading-snug font-medium text-[#111b21]">
      <p className="art-msg origin-bottom-right self-end rounded-xl rounded-tr-sm bg-[#d9fdd3] px-3 py-2">
        The headset will not start
      </p>
      <p
        className="art-msg origin-bottom-left self-start rounded-xl rounded-tl-sm bg-[#eef0f2] px-3 py-2"
        style={{ animationDelay: "1.1s" }}
      >
        Which product is this about?
      </p>
      <p
        className="art-msg self-center rounded-full bg-whats-green px-3 py-1 text-sm font-bold"
        style={{ animationDelay: "2.2s" }}
      >
        Ticket TKT-0042 created
      </p>
    </div>
  );
}

const ART = {
  headset: HeadsetArt,
  words: WordsArt,
  growth: GrowthArt,
  chat: ChatArt,
};

export type ArtName = keyof typeof ART;

export default function ProjectArt({ name }: { name: ArtName }) {
  const Art = ART[name];
  return <Art />;
}
