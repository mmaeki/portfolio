import type { Config } from "tailwindcss";

/**
 * Custom Tailwind theme — referenced from app/globals.css via @config.
 * Extend here instead of using default palette utilities everywhere.
 */
const config: Config = {
  theme: {
    extend: {
      colors: {
        // The var() ones change in dark mode: see the top of app/globals.css.
        // Taken from the city on the home page: berry roofs, pink walls, sage trees
        primary: {
          DEFAULT: "var(--berry)",
          light: "#b8456c",
          dark: "var(--berry-strong)",
        },
        accent: {
          DEFAULT: "#e59bb0",
          light: "#f6cdd3",
          dark: "#b8456c",
        },
        sage: {
          DEFAULT: "#b4c5a0",
          light: "#c3d4ae",
          dark: "#7f9669",
        },
        cocoa: "var(--cocoa)",
        surface: {
          DEFAULT: "var(--background)",
          muted: "var(--surface-muted)",
          elevated: "var(--surface-elevated)",
        },
        ink: {
          DEFAULT: "var(--foreground)",
          muted: "var(--ink-muted)",
          subtle: "var(--ink-subtle)",
        },
      },
      fontFamily: {
        heading: ['"Times New Roman"', "Times", "serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      spacing: {
        section: "5rem",
        "section-lg": "7rem",
      },
      maxWidth: {
        content: "72rem",
      },
      borderRadius: {
        card: "0.75rem",
      },
      boxShadow: {
        card: "0 4px 24px -4px rgba(125, 42, 71, 0.08)",
        "card-hover": "0 12px 40px -8px rgba(125, 42, 71, 0.16)",
      },
    },
  },
};

export default config;
