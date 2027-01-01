// The Astryx theme. After a change, run: npm run theme
import { defineTheme } from "@astryxdesign/core/theme";

const body = { family: "Instrument Sans Variable", fallbacks: '"Helvetica Neue", Arial, sans-serif' };
const heading = { family: "Bricolage Grotesque Variable", fallbacks: '"Arial Narrow", sans-serif' };

export const colorModes = ["light"];

export const windowSeatTheme = defineTheme({
  name: "window-seat",
  typography: { scale: { base: 17, ratio: 1.2 }, body, heading },
  tokens: {
    "--color-accent": "#ffb13d",
    "--color-on-accent": "#0c1a16",
    "--color-text-primary": "#f6efdf",
    "--color-text-secondary": "#c3c6b4",
    "--color-background-surface": "#1d302a",
    "--color-border-control": "#f6efdf",
    "--radius-element": "999px",
    "--size-element-md": "44px",
    "--size-element-lg": "54px",
  },
  components: {
    button: {
      base: { fontWeight: "650" },
      "size:lg": { fontSize: "18px", paddingInline: "26px" },
      "variant:secondary": { backgroundColor: "transparent", border: "1px solid currentColor", color: "inherit" },
    },
    "progress-bar-track": { base: { height: "4px", backgroundColor: "var(--color-well)" } },
    "progress-bar-fill": { base: { height: "4px" } },
    "segmented-control": { base: { backgroundColor: "var(--color-board)", borderRadius: "999px" } },
    "segmented-control-item": {
      base: { color: "var(--color-ivory)", fontWeight: "600", borderRadius: "999px" },
      selected: { color: "var(--color-board)", backgroundColor: "var(--color-ivory)" },
    },
  },
});
