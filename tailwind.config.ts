import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: ["class"],
  content: ["./src/components/**/*.{ts,tsx}", "./src/app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: token("sheet"),
        foreground: token("ink"),
        card: { DEFAULT: token("card"), foreground: token("ink") },
        popover: { DEFAULT: token("card"), foreground: token("ink") },
        primary: { DEFAULT: token("primary"), foreground: token("on-primary") },
        secondary: { DEFAULT: token("raise"), foreground: token("ink") },
        muted: { DEFAULT: token("raise"), foreground: token("ink-soft") },
        accent: { DEFAULT: token("raise"), foreground: token("ink") },
        destructive: { DEFAULT: token("primary"), foreground: token("on-primary") },
        border: token("rule"),
        input: token("line"),
        ring: token("marigold"),
        line: token("line"),
        vermilion: token("vermilion"),
        marigold: token("marigold"),
        moss: token("moss"),
      },
      fontFamily: {
        sans: ["var(--font-archivo)", "system-ui", "sans-serif"],
        mono: ["var(--font-martian)", "ui-monospace", "monospace"],
      },
      borderRadius: { xl: "0", lg: "0", md: "0", sm: "0" },
    },
  },
  plugins: [animate],
};
export default config;
