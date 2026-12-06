import type { ReactNode } from "react";

/**
 * One-colour pictogram scenes for the titulín fact cards (the Apple "value props" look): solid
 * navy shapes with details knocked out in white, a soft tinted disc behind for depth, bold 5px
 * strokes where a line is needed, and pieces cropped by the card edge. Drawn in a 320x216 box and
 * anchored to the bottom-centre of the card; the colour is currentColor, so the parent sets it.
 */
export type ArtKind = "range" | "length" | "daylight" | "jetski" | "night";

const WHITE = "#fff";

/** Constant-width stroke on any scale. */
const line = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  vectorEffect: "non-scaling-stroke",
} as const;

/** The same, in white, for details cut out of a solid shape. */
const cut = { ...line, stroke: WHITE, strokeWidth: 4 } as const;

/** Soft disc behind a piece. */
function Disc({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return <circle cx={cx} cy={cy} r={r} fill="currentColor" fillOpacity={0.08} />;
}

/**
 * Sea wave. With `flow` it drifts to the right forever (one 56-unit period per loop, so it never jumps),
 * faded in at its left end so it does not pop out of nowhere; motion-safe only, still when reduced motion.
 */
function Waves({
  x = 0,
  y,
  width = 340,
  flow = false,
}: {
  x?: number;
  y: number;
  width?: number;
  flow?: boolean;
}) {
  const wave = (from: number, w: number) => {
    const n = Math.ceil(w / 28);
    return `M${from} ${y}q14-12 28 0${"t28 0".repeat(n - 1)}`;
  };
  if (!flow) return <path {...line} d={wave(x, width)} />;
  return (
    <>
      <defs>
        <linearGradient id="titulin-wave-fade" gradientUnits="userSpaceOnUse" x1={x} x2={x + 40}>
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask
          id="titulin-wave-mask"
          maskUnits="userSpaceOnUse"
          x={x}
          y={y - 24}
          width={width}
          height={48}
        >
          <rect x={x} y={y - 24} width={width} height={48} fill="url(#titulin-wave-fade)" />
        </mask>
      </defs>
      <g mask="url(#titulin-wave-mask)">
        <path className="motion-safe:animate-wave-flow" {...line} d={wave(x - 56, width + 112)} />
      </g>
    </>
  );
}

/** Open motorboat, side view, bow to the right. Box 200x70. */
function Motorboat({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M2 30H196L172 64H34Q12 64 2 30Z" fill="currentColor" />
      <path d="M60 30L80 4H126L146 30Z" fill="currentColor" />
      <path d="M76 26L88 12H118L130 26Z" fill={WHITE} />
      <path {...cut} d="M26 44H162" />
    </g>
  );
}

/** Jet ski, side view, bow to the right. Box 200x90. */
function JetSki({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M0 60H30L50 46H170Q190 48 198 62Q192 84 164 84H36Q6 84 0 60Z" fill="currentColor" />
      <path {...cut} d="M22 68H168" />
      <rect x="38" y="26" width="72" height="18" rx="9" fill="currentColor" />
      <path {...line} strokeWidth={6} d="M136 46L150 12M132 12H166" />
    </g>
  );
}

/** Tower with a white band, lantern and beams. Box 100x150. */
function Lighthouse({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <polygon points="18,150 28,52 72,52 82,150" fill="currentColor" />
      <polygon points="23.9,90 76.1,90 77.3,100 22.7,100" fill={WHITE} />
      <rect {...line} fill={WHITE} x="34" y="28" width="32" height="24" rx="3" />
      <path {...line} fill="currentColor" d="M28 28L50 8L72 28Z" />
      <path {...line} d="M78 38H100M76 28L96 18M76 48L96 58" />
    </g>
  );
}

const SCENES: Record<ArtKind, ReactNode> = {
  range: (
    <>
      <Disc cx={236} cy={92} r={54} />
      <Lighthouse x={20} y={46} />
      <Motorboat x={168} y={126} scale={0.66} />
      <Waves x={136} y={196} width={220} flow />
    </>
  ),
  length: (
    <>
      <Disc cx={170} cy={116} r={96} />
      <Motorboat x={44} y={72} scale={1.25} />
      <path {...line} d="M32 194H292M32 180V208M292 180V208" />
      <path {...line} d="M48 184L32 194L48 204M276 184L292 194L276 204" />
    </>
  ),
  daylight: (
    <>
      {/* Sun pulled in from the right so its rays are not cut by the card edge (the art is cropped there) */}
      <g transform="translate(-14 0)">
        <Disc cx={226} cy={110} r={100} />
        <circle cx="226" cy="100" r="40" fill="currentColor" />
        <path
          {...line}
          strokeWidth={7}
          d="M226 36V22M226 178V164M162 100H148M304 100H290M181 55L171 45M281 155L271 145M181 145L171 155M281 55L271 45"
        />
      </g>
      <Motorboat x={20} y={134} scale={0.9} />
    </>
  ),
  night: (
    <>
      <Disc cx={226} cy={104} r={100} />
      <defs>
        <mask id="titulin-moon">
          <rect width="320" height="216" fill="#fff" />
          <circle cx="252" cy="86" r="42" fill="#000" />
        </mask>
      </defs>
      <circle cx="226" cy="104" r="54" fill="currentColor" mask="url(#titulin-moon)" />
      <path {...line} strokeWidth={7} d="M150 52V74M139 63H161M284 150V166M276 158H292" />
      <Motorboat x={42} y={140} scale={0.72} />
    </>
  ),
  jetski: (
    <>
      <Disc cx={170} cy={128} r={98} />
      <JetSki x={22} y={82} scale={1.25} />
      <Waves x={-10} y={206} width={350} />
    </>
  ),
};

export default function TitulinArt({ kind, className }: { kind: ArtKind; className?: string }) {
  return (
    <svg
      viewBox="0 0 320 216"
      preserveAspectRatio="xMidYMax slice"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {SCENES[kind]}
    </svg>
  );
}
