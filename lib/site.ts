/** Central place for personal info — edit these fields to update your site */

export const siteConfig = {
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
    "listening to malcolm todd's latest album on repeat",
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
