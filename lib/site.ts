/** Central place for personal info — edit these fields to update your site */

/**
 * The live address, used for search engines and link previews.
 * On Vercel this is always the main domain, so adding a custom one needs no change here.
 */
const productionHost =
  process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "portfolio-mz-267f.vercel.app";
export const siteUrl = `https://${productionHost}`;

export const siteConfig = {
  /** Shown under the link in search results and previews, not on the site itself */
  searchDescription:
    "maggie zhang is a cs + math student at mit and an incoming software engineering intern at ramp. see her projects and get in touch.",

  /** Home page */
  name: "maggie zhang",
  /** The big heading, one entry per line. The glowing word is picked out of it. */
  glowingWord: "maggie",
  headline: ["hi, i'm maggie,", "a cs + math student"],
  description: "sophomore at mit, incoming swe intern @ ramp",
  /** Small bullet points under the description */
  enjoysLabel: "currently:",
  enjoys: [
    "on hackMIT's DevOps & corporate relations teams",
    "ranking nyc tourist traps on beli",
    "drinking teabydo's osmanthus rice mochi milk tea",
    "listening to malcolm todd on repeat",
    "building cat-zillas squashing buildings?",
  ],

  /** Contact page */
  github: "https://github.com/mmaeki",
  linkedin: "https://www.linkedin.com/in/maggiejyzhang/",
} as const;

export const navLinks = [
  { href: "/", label: "home" },
  { href: "/projects", label: "projects" },
  { href: "/contact", label: "contact" },
] as const;
