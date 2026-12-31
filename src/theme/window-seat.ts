// The Astryx theme. After a change, run: npm run theme
import { defineTheme } from "@astryxdesign/core/theme";

const font = { family: "Overpass Variable", fallbacks: '"Trebuchet MS", sans-serif' };

export const colorModes = ["light"];

export const windowSeatTheme = defineTheme({
  name: "window-seat",
  typography: { scale: { base: 17, ratio: 1.2 }, body: font, heading: font },
  tokens: {
    "--color-accent": "#c9241c",
    "--color-on-accent": "#fffdf7",
    "--color-text-primary": "#1b2130",
    "--color-text-secondary": "#4b5263",
    "--color-background-surface": "#fffdf7",
    "--color-border-control": "#1b2130",
    "--radius-element": "10px",
    "--size-element-md": "44px",
    "--size-element-lg": "56px",
  },
  components: {
    button: {
      base: { fontWeight: "800" },
      "size:lg": { fontSize: "19px", paddingInline: "24px" },
      "variant:secondary": { backgroundColor: "transparent", border: "3px solid var(--color-ink)", color: "var(--color-ink)" },
    },
    "progress-bar-track": { base: { height: "12px", backgroundColor: "var(--color-rule)" } },
    "progress-bar-fill": { base: { height: "12px" } },
    "segmented-control": { base: { backgroundColor: "var(--color-ink)", borderRadius: "12px" } },
    "segmented-control-item": {
      base: { color: "var(--color-paper)", fontWeight: "700", borderRadius: "9px" },
      selected: { color: "var(--color-ink)", backgroundColor: "var(--color-paper)" },
    },
  },
});
