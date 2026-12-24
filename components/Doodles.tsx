/**
 * Hand-drawn stars, spirals and sparkles around the edges of the home page.
 * They sit behind the city, so the cat passes in front of them.
 *
 * To add one, copy an entry in one of the lists below and change its spot.
 */

const colors = {
  rose: "#e59bb0",
  blush: "#f3bcc6",
  berry: "#b8456c",
  sage: "#9db386",
  butter: "#f0c96a",
};

interface Doodle {
  kind: "star" | "spiral" | "sparkle";
  color: keyof typeof colors;
  /** Radius in pixels */
  size: number;
  /** Center of the doodle. Side ones hug an edge in px, the rest use % so they spread out. */
  at: { left?: string; right?: string; top?: string; bottom?: string };
  filled?: boolean;
  tilt?: number;
}

const doodles: Doodle[] = [
  // along the top
  {
    kind: "star",
    color: "sage",
    size: 12,
    at: { left: "43.5%", top: "86px" },
    tilt: -12,
  },
  {
    kind: "sparkle",
    color: "rose",
    size: 15,
    at: { left: "56%", top: "62px" },
    tilt: -8,
  },
  {
    kind: "sparkle",
    color: "butter",
    size: 6,
    at: { left: "58.5%", top: "88px" },
    filled: true,
  },
  {
    kind: "star",
    color: "blush",
    size: 9,
    at: { left: "71%", top: "42px" },
    filled: true,
    tilt: 20,
  },
  {
    kind: "star",
    color: "butter",
    size: 14,
    at: { left: "86%", top: "48px" },
    filled: true,
    tilt: 14,
  },

  // along the bottom
  {
    kind: "spiral",
    color: "blush",
    size: 24,
    at: { left: "9.5%", bottom: "90px" },
    tilt: -20,
  },
  {
    kind: "star",
    color: "berry",
    size: 15,
    at: { left: "17%", bottom: "56px" },
    tilt: 12,
  },
  {
    kind: "sparkle",
    color: "sage",
    size: 15,
    at: { left: "23.5%", bottom: "114px" },
    filled: true,
    tilt: -6,
  },
  {
    kind: "sparkle",
    color: "rose",
    size: 6,
    at: { left: "25.5%", bottom: "88px" },
    filled: true,
  },
  {
    kind: "star",
    color: "butter",
    size: 11,
    at: { left: "37%", bottom: "50px" },
    filled: true,
    tilt: -10,
  },
];

/** The columns down both sides: drawn smaller and fainter, so they stay in the background. */
const sideDoodles: Doodle[] = [
  // left side
  {
    kind: "sparkle",
    color: "sage",
    size: 9,
    at: { left: "30px", top: "9%" },
    filled: true,
  },
  {
    kind: "star",
    color: "rose",
    size: 12,
    at: { left: "36px", top: "21%" },
    filled: true,
    tilt: -14,
  },
  {
    kind: "spiral",
    color: "butter",
    size: 13,
    at: { left: "30px", top: "33%" },
    tilt: 70,
  },
  {
    kind: "sparkle",
    color: "berry",
    size: 11,
    at: { left: "46px", top: "44%" },
    tilt: 8,
  },
  {
    kind: "star",
    color: "butter",
    size: 9,
    at: { left: "24px", top: "54%" },
    filled: true,
    tilt: 10,
  },
  {
    kind: "spiral",
    color: "sage",
    size: 15,
    at: { left: "40px", top: "65%" },
    tilt: 40,
  },
  {
    kind: "sparkle",
    color: "rose",
    size: 9,
    at: { left: "28px", top: "77%" },
    filled: true,
    tilt: -6,
  },
  { kind: "star", color: "sage", size: 11, at: { left: "40px", top: "93%" }, tilt: 16 },

  // right side
  {
    kind: "spiral",
    color: "rose",
    size: 25,
    at: { right: "88px", top: "76px" },
    tilt: 10,
  },
  {
    kind: "sparkle",
    color: "berry",
    size: 13,
    at: { right: "42px", top: "19%" },
    filled: true,
    tilt: 6,
  },
  {
    kind: "star",
    color: "blush",
    size: 12,
    at: { right: "78px", top: "28%" },
    tilt: -10,
  },
  {
    kind: "sparkle",
    color: "butter",
    size: 10,
    at: { right: "30px", top: "35%" },
    filled: true,
  },
  {
    kind: "spiral",
    color: "sage",
    size: 13,
    at: { right: "34px", top: "46%" },
    tilt: -30,
  },
  {
    kind: "star",
    color: "berry",
    size: 9,
    at: { right: "26px", top: "57%" },
    filled: true,
    tilt: 12,
  },
  {
    kind: "sparkle",
    color: "rose",
    size: 14,
    at: { right: "34px", top: "70%" },
    tilt: -5,
  },
  {
    kind: "star",
    color: "sage",
    size: 12,
    at: { right: "30px", top: "81%" },
    filled: true,
    tilt: 10,
  },
  {
    kind: "spiral",
    color: "butter",
    size: 19,
    at: { right: "76px", top: "92%" },
    tilt: 120,
  },
];

/** Phones have much less empty space, so they only get a few. */
const phoneDoodles: Doodle[] = [
  {
    kind: "spiral",
    color: "rose",
    size: 15,
    at: { right: "36px", top: "46px" },
    tilt: 10,
  },
  {
    kind: "sparkle",
    color: "butter",
    size: 9,
    at: { right: "24px", top: "100px" },
    filled: true,
  },
  {
    kind: "star",
    color: "sage",
    size: 9,
    at: { right: "34px", top: "234px" },
    tilt: -10,
  },
  {
    kind: "sparkle",
    color: "berry",
    size: 8,
    at: { left: "190px", top: "238px" },
    filled: true,
  },
  {
    kind: "star",
    color: "butter",
    size: 10,
    at: { left: "34px", top: "390px" },
    filled: true,
    tilt: 12,
  },
  { kind: "sparkle", color: "rose", size: 9, at: { right: "36px", top: "384px" } },
];

/** Repeatable "random" numbers between -0.5 and 0.5, so each doodle always wobbles the same way. */
function wobbler(seed: number) {
  let n = seed * 7919 + 17;
  return (amount: number) => {
    n = (n * 16807) % 2147483647;
    return (n / 2147483647 - 0.5) * amount;
  };
}

const point = (x: number, y: number) => `${x.toFixed(1)},${y.toFixed(1)}`;

function draw({ kind, size }: Doodle, seed: number) {
  const wobble = wobbler(seed);

  if (kind === "star") {
    const points = Array.from({ length: 10 }, (_, i) => {
      const angle = (i * Math.PI) / 5 - Math.PI / 2;
      const r = size * (i % 2 ? 0.47 : 1) * (1 + wobble(0.13));
      return point(Math.cos(angle) * r, Math.sin(angle) * r);
    });
    return `M${points.join("L")}Z`;
  }

  if (kind === "sparkle") {
    const tips = [
      [0, -size],
      [size * 0.68, 0],
      [0, size],
      [-size * 0.68, 0],
    ].map(([x, y]) => point(x + wobble(size * 0.1), y + wobble(size * 0.1)));
    const sides = tips.map((_, i) => {
      const middle = point(wobble(size * 0.12), wobble(size * 0.12));
      return `Q${middle} ${tips[(i + 1) % 4]}`;
    });
    return `M${tips[0]}${sides.join("")}Z`;
  }

  const steps = 35;
  const curl = Array.from({ length: steps + 1 }, (_, i) => {
    const angle = (i / 14) * Math.PI * 2;
    const r = size * (i / steps) ** 0.9 * (1 + wobble(0.05));
    return [Math.cos(angle) * r, Math.sin(angle) * r * 0.94];
  });
  const curves = curl.slice(1, -1).map(([x, y], i) => {
    const [nextX, nextY] = curl[i + 2];
    return `Q${point(x, y)} ${point((x + nextX) / 2, (y + nextY) / 2)}`;
  });
  return `M${point(curl[0][0], curl[0][1])}${curves.join("")}`;
}

const motion = { star: "blink", sparkle: "twinkle", spiral: "" };

interface DoodleSetProps {
  items: Doodle[];
  className: string;
  /** Shrinks the whole set, line thickness included */
  scale?: number;
}

function DoodleSet({ items, className, scale = 1 }: DoodleSetProps) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed inset-0 overflow-hidden ${className}`}
    >
      {items.map((doodle, i) => {
        const box = doodle.size * 4; // roomy, so the glow isn't cut off
        return (
          <svg
            key={i}
            viewBox={`${-box / 2} ${-box / 2} ${box} ${box}`}
            width={box * scale}
            height={box * scale}
            className={`absolute ${motion[doodle.kind]}`}
            style={{
              ...doodle.at,
              margin: (-box * scale) / 2, // `at` is the center
              color: colors[doodle.color],
              animationDelay: `${-i * 1.3}s`,
            }}
            fill="none"
            stroke="currentColor"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path
              d={draw(doodle, i + 1)}
              fill={doodle.filled ? "currentColor" : "none"}
              transform={`rotate(${doodle.tilt ?? 0})`}
            />
          </svg>
        );
      })}
    </div>
  );
}

export default function Doodles() {
  return (
    <>
      <DoodleSet items={doodles} className="hidden md:block" />
      <DoodleSet
        items={sideDoodles}
        className="hidden opacity-55 md:block"
        scale={0.7}
      />
      <DoodleSet items={phoneDoodles} className="md:hidden" />
    </>
  );
}
