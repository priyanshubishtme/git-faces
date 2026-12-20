import type { ReadmeSkinMeta } from "./types.ts";

const collection = [
  [
    "aurora-veil",
    "Aurora Veil",
    "Northern lights drift above a serif signature.",
  ],
  [
    "vinyl-sleeve",
    "Vinyl Sleeve",
    "A spinning record with your projects as its track list.",
  ],
  [
    "mission-patch",
    "Mission Patch",
    "Embroidered name tape and a four-language flight crew.",
  ],
  [
    "neon-pulse-banner",
    "Neon Pulse",
    "A spectrum wordmark with language chips.",
  ],
  [
    "boarding-pass",
    "Boarding Pass",
    "A ticket from your hometown to production.",
  ],
  [
    "star-atlas",
    "Star Atlas",
    "Your five leading repositories as a constellation.",
  ],
  [
    "cyberpunk-neon",
    "After Hours",
    "A glitching nameplate and electric skyline.",
  ],
  ["dark-elegant", "Atelier", "A quiet monogram and your bio on charcoal."],
  ["risograph-poster", "Risograph", "Two inks and oversized print typography."],
  ["type-specimen", "Type Specimen", "A traditional type sheet in five sizes."],
  ["playbill", "Playbill", "Your top projects in three acts."],
  [
    "cross-stitch",
    "Cross Stitch",
    "A stitched signature with your primary language.",
  ],
  [
    "neural-pulse-lattice",
    "Signal Network",
    "Five GitHub metrics linked by moving signals.",
  ],
  [
    "glassmorphism-hero",
    "Frosted Glass",
    "Layered glass panels for your recent work.",
  ],
  ["contour-map", "Summit", "A topographic trail across your projects."],
  [
    "weather-chart",
    "Forecast",
    "A moving weather chart for your development stack.",
  ],
  [
    "banknote",
    "Banknote",
    "A certificate engraved with your repository count.",
  ],
  [
    "cyanotype",
    "Herbarium",
    "A botanical print catalogued by language and location.",
  ],
  ["oscilloscope", "Waveform", "Animated traces and live account readouts."],
  [
    "blueprint-schematic",
    "Blueprint",
    "An annotated drawing of your GitHub activity.",
  ],
  [
    "brutalist-slab",
    "Warning Yellow",
    "Big type and hard edges for your statistics.",
  ],
  ["swiss-grid", "Index", "An editorial grid of projects and languages."],
  ["tech-sphere", "Tool Orbit", "Your languages in orbit around your name."],
  [
    "holographic-foil",
    "Holographic",
    "A collectible card with abilities from your code.",
  ],
  [
    "typewriter-intro",
    "Shell Session",
    "A typed introduction from the command line.",
  ],
  [
    "liquid-morph-wordmark",
    "Liquid Type",
    "A fluid abbreviated wordmark with your location.",
  ],
  [
    "punch-card",
    "Punch Card",
    "A vintage data card with your repository count.",
  ],
  ["kilim", "Woven", "A woven border around your developer signature."],
  ["split-flap", "Departures", "Five projects on a railway departures board."],
  ["transit-map", "Metro", "Follow the lines from languages to projects."],
];
const still = new Set([
  "boarding-pass",
  "risograph-poster",
  "type-specimen",
  "playbill",
  "blueprint-schematic",
  "brutalist-slab",
  "swiss-grid",
  "kilim",
]);
export const COMMUNITY: ReadmeSkinMeta[] = collection.map(
  ([slug, name, description], i) => ({
    slug,
    name,
    description,
    kind: "readme",
    tier: "free",
    animated: !still.has(slug),
    palettes: ["dark"],
    saves: 0,
    featuredScore: 103 - i,
    previewTheme: "dark",
    tags: [
      "Community",
      "Creative",
      ...(/pulse|tech|typewriter|map|oscillo|blueprint|patch/.test(slug)
        ? ["Technical"]
        : []),
    ],
    author: {
      name: "Awesome GitHub Profile contributors",
      handle: "beydemirfurkan",
      url: "https://github.com/beydemirfurkan/awesome-github-profile",
    },
  }),
);
