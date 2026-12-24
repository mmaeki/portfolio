import type { Config } from "tailwindcss";

/**
 * Custom Tailwind theme — referenced from app/globals.css via @config.
 * Extend here instead of using default palette utilities everywhere.
 */
const config: Config = {
  theme: {
    extend: {
      colors: {
        // Taken from the city on the home page: berry roofs, pink walls, sage trees
        primary: {
          DEFAULT: "#a82f5b",
          light: "#b8456c",
          dark: "#7d2a47",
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
        cocoa: "#502807",
        surface: {
          DEFAULT: "#fffdf8",
          muted: "#f7e6dc",
          elevated: "#ffffff",
        },
        ink: {
          DEFAULT: "#241a1e",
          muted: "#6d5c62",
          subtle: "#8f7d84",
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
