/**
 * Hand-drawn stars, spirals and sparkles around the edges of each page.
 * On the home page they sit behind the city, so the cat passes in front of them.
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

const homeEdges: Doodle[] = [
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
const homeSides: Doodle[] = [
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
const homePhone: Doodle[] = [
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

/** Projects page: small, faint and uneven, mostly near the top corners with a few beside the cards. */
const projectsScatter: Doodle[] = [
  {
    kind: "star",
    color: "butter",
    size: 8,
    at: { left: "52px", top: "28px" },
    filled: true,
    tilt: -12,
  },
  {
    kind: "sparkle",
    color: "rose",
    size: 7,
    at: { left: "24px", top: "122px" },
    tilt: 4,
  },
  {
    kind: "spiral",
    color: "sage",
    size: 10,
    at: { left: "158px", top: "110px" },
    tilt: 30,
  },
  {
    kind: "star",
    color: "blush",
    size: 7,
    at: { left: "304px", top: "146px" },
    tilt: 14,
  },
  {
    kind: "sparkle",
    color: "berry",
    size: 6,
    at: { left: "372px", top: "40px" },
    filled: true,
    tilt: 0,
  },
  {
    kind: "star",
    color: "rose",
    size: 6,
    at: { left: "42px", top: "268px" },
    filled: true,
    tilt: 16,
  },
  {
    kind: "star",
    color: "rose",
    size: 9,
    at: { right: "40px", top: "38px" },
    tilt: 12,
  },
  {
    kind: "spiral",
    color: "berry",
    size: 13,
    at: { right: "122px", top: "88px" },
    tilt: -25,
  },
  {
    kind: "sparkle",
    color: "butter",
    size: 8,
    at: { right: "204px", top: "34px" },
    filled: true,
    tilt: 6,
  },
  {
    kind: "star",
    color: "sage",
    size: 8,
    at: { right: "64px", top: "192px" },
    filled: true,
    tilt: -10,
  },
  {
    kind: "sparkle",
    color: "sage",
    size: 6,
    at: { right: "272px", top: "130px" },
    filled: true,
    tilt: 0,
  },
  {
    kind: "spiral",
    color: "blush",
    size: 9,
    at: { right: "178px", top: "218px" },
    tilt: 80,
  },
  {
    kind: "star",
    color: "butter",
    size: 6,
    at: { right: "338px", top: "66px" },
    filled: true,
    tilt: 18,
  },
  {
    kind: "sparkle",
    color: "rose",
    size: 7,
    at: { right: "26px", top: "256px" },
    tilt: -8,
  },
  {
    kind: "sparkle",
    color: "sage",
    size: 7,
    at: { left: "28px", top: "49%" },
    filled: true,
    tilt: 0,
  },
  {
    kind: "star",
    color: "butter",
    size: 7,
    at: { left: "50px", top: "81%" },
    filled: true,
    tilt: -14,
  },
  {
    kind: "spiral",
    color: "rose",
    size: 9,
    at: { right: "46px", top: "57%" },
    tilt: 50,
  },
  {
    kind: "sparkle",
    color: "butter",
    size: 7,
    at: { right: "24px", top: "69%" },
    tilt: 0,
  },
  {
    kind: "star",
    color: "blush",
    size: 7,
    at: { right: "50px", top: "92%" },
    filled: true,
    tilt: 10,
  },
];

/** Projects page on phones: only the top right corner is free. */
const projectsPhone: Doodle[] = [
  {
    kind: "spiral",
    color: "rose",
    size: 10,
    at: { right: "58px", top: "84px" },
    tilt: -25,
  },
  {
    kind: "star",
    color: "butter",
    size: 7,
    at: { right: "28px", top: "36px" },
    filled: true,
    tilt: 12,
  },
  {
    kind: "sparkle",
    color: "sage",
    size: 7,
    at: { right: "136px", top: "72px" },
    filled: true,
    tilt: 0,
  },
  {
    kind: "star",
    color: "blush",
    size: 7,
    at: { right: "24px", top: "142px" },
    tilt: -10,
  },
  {
    kind: "sparkle",
    color: "berry",
    size: 6,
    at: { right: "104px", top: "132px" },
    filled: true,
    tilt: 0,
  },
];

/** Contact page: one faint trail that curves around the bottom right corner and up the side. */
const contactTrail: Doodle[] = [
  {
    kind: "sparkle",
    color: "butter",
    size: 7,
    at: { left: "54%", top: "92%" },
    filled: true,
    tilt: 8,
  },
  {
    kind: "star",
    color: "sage",
    size: 9,
    at: { left: "60%", top: "87%" },
    filled: true,
    tilt: -16,
  },
  {
    kind: "sparkle",
    color: "rose",
    size: 8,
    at: { left: "65.5%", top: "92%" },
    tilt: 6,
  },
  {
    kind: "spiral",
    color: "rose",
    size: 14,
    at: { left: "71%", top: "85%" },
    tilt: 140,
  },
  {
    kind: "star",
    color: "butter",
    size: 10,
    at: { left: "77%", top: "89%" },
    filled: true,
    tilt: 14,
  },
  {
    kind: "sparkle",
    color: "berry",
    size: 6,
    at: { left: "80.5%", top: "79%" },
    filled: true,
    tilt: 0,
  },
  { kind: "star", color: "blush", size: 13, at: { left: "86%", top: "81%" }, tilt: 10 },
  {
    kind: "spiral",
    color: "sage",
    size: 15,
    at: { left: "90%", top: "68%" },
    tilt: 65,
  },
  {
    kind: "sparkle",
    color: "rose",
    size: 10,
    at: { left: "95%", top: "74%" },
    tilt: -6,
  },
  {
    kind: "star",
    color: "berry",
    size: 8,
    at: { left: "94.5%", top: "56%" },
    filled: true,
    tilt: -12,
  },
  {
    kind: "sparkle",
    color: "butter",
    size: 8,
    at: { left: "90.5%", top: "48%" },
    filled: true,
    tilt: 5,
  },
  {
    kind: "spiral",
    color: "butter",
    size: 13,
    at: { left: "95.5%", top: "39%" },
    tilt: 20,
  },
  {
    kind: "star",
    color: "rose",
    size: 10,
    at: { left: "92.5%", top: "28%" },
    filled: true,
    tilt: 18,
  },
  {
    kind: "sparkle",
    color: "sage",
    size: 7,
    at: { left: "96%", top: "19%" },
    filled: true,
    tilt: 4,
  },
];

/** Contact page on phones: a short piece of the same trail, in the bottom right corner. */
const contactPhone: Doodle[] = [
  {
    kind: "sparkle",
    color: "butter",
    size: 7,
    at: { left: "50%", top: "93%" },
    filled: true,
    tilt: 8,
  },
  {
    kind: "star",
    color: "sage",
    size: 8,
    at: { left: "61%", top: "89%" },
    filled: true,
    tilt: -16,
  },
  {
    kind: "spiral",
    color: "rose",
    size: 12,
    at: { left: "75%", top: "91%" },
    tilt: 140,
  },
  {
    kind: "star",
    color: "butter",
    size: 9,
    at: { left: "86%", top: "84%" },
    filled: true,
    tilt: 14,
  },
  {
    kind: "sparkle",
    color: "berry",
    size: 7,
    at: { left: "92%", top: "76%" },
    filled: true,
    tilt: 0,
  },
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
  /** Changes the wobble, so two pages never draw quite the same shapes */
  seed: number;
  /** Shrinks the whole set, line thickness included */
  scale?: number;
}

function DoodleSet({ items, className, seed, scale = 1 }: DoodleSetProps) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-x-0 top-0 h-svh overflow-hidden ${className}`}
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
            // thinner on tiny spirals, so they don't fill in
            strokeWidth={doodle.kind === "spiral" && doodle.size < 12 ? 1.3 : 2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path
              d={draw(doodle, seed + i)}
              fill={doodle.filled ? "currentColor" : "none"}
              transform={`rotate(${doodle.tilt ?? 0})`}
            />
          </svg>
        );
      })}
    </div>
  );
}

interface PageDoodles {
  main: Doodle[];
  sides: Doodle[];
  phone: Doodle[];
  seed: number;
  /** Fades every doodle on the page */
  faint?: boolean;
}

const pages: Record<"home" | "projects" | "contact", PageDoodles> = {
  home: { main: homeEdges, sides: homeSides, phone: homePhone, seed: 1 },
  projects: {
    main: projectsScatter,
    sides: [],
    phone: projectsPhone,
    seed: 101,
    faint: true,
  },
  contact: {
    main: contactTrail,
    sides: [],
    phone: contactPhone,
    seed: 201,
    faint: true,
  },
};

/** Fills the first screen of a page and scrolls away with it. Put it before the content. */
export default function Doodles({ page }: { page: keyof typeof pages }) {
  const { main, sides, phone, seed, faint } = pages[page];
  const fade = faint ? "opacity-50" : "";

  return (
    <div className="enter-fade">
      <DoodleSet items={main} seed={seed} className={`hidden md:block ${fade}`} />
      <DoodleSet
        items={sides}
        seed={seed}
        className="hidden opacity-55 md:block"
        scale={0.7}
      />
      <DoodleSet items={phone} seed={seed} className={`md:hidden ${fade}`} />
    </div>
  );
}
