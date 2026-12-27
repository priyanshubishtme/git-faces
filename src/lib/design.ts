import { z } from "zod";
import { README_SKINS } from "./skin-catalog.ts";

export const widgets = [
  "hero",
  "insight","focus",
  "typing",
  "about",
  "social",
  "skills",
  "stats",
  "streak",
  "languages",
  "heatmap",
  "rover","moth","skyline","delta","dispatch","compare","calendar","current","cadence","reach","overview","pin","rhythm","ring",
  "snake",
  "pulse",
  "spotlight",
  "trophies",
  "repos",
  "whoami",
  "diagram",
  "faq",
] as const;
const names = README_SKINS.map((t) => t.slug);
const palettes = ["dark", "light", "terminal", "jewel", "warm"] as const;
const colors = ["copper", "green", "cyan", "purple", "red", "slate"] as const;
const sentence = z
  .string()
  .trim()
  .min(1)
  .max(140)
  .regex(/^[^<>\n\r[\]{}&"\x60]+$/u);
export const design = z.strictObject({
  name: sentence.max(50),
  hero: z.enum(names),
  palette: z.enum(palettes),
  accent: z.enum(colors),
  blocks: z
    .array(z.enum(widgets))
    .min(1)
    .max(widgets.length)
    .refine((a) => new Set(a).size === a.length),
  role: sentence,
  phrase: sentence,
});
export type Design = z.infer<typeof design>;
export const requestShape = z.strictObject({
  prompt: z.string().trim().min(1).max(900),
  previous: design.optional(),
});
export const specification = {
  type: "object",
  additionalProperties: false,
  required: Object.keys(design.shape),
  properties: {
    name: { type: "string" },
    hero: { type: "string", enum: names },
    palette: { type: "string", enum: palettes },
    accent: { type: "string", enum: colors },
    blocks: { type: "array", items: { type: "string", enum: widgets } },
    role: { type: "string" },
    phrase: { type: "string" },
  },
};
export const presets: Design[] = [
  {
    name: "Job search",
    hero: "recruiter-ready",
    palette: "light",
    accent: "cyan",
    blocks: ["hero", "about", "skills", "repos", "social"],
    role: "Software developer",
    phrase: "Explore my recent projects",
  },
  {
    name: "Night shift",
    hero: "cyberpunk-neon",
    palette: "jewel",
    accent: "purple",
    blocks: ["hero", "typing", "snake", "spotlight", "languages"],
    role: "Creative developer",
    phrase: "Building after dark",
  },
  {
    name: "Open source",
    hero: "signature-profile",
    palette: "dark",
    accent: "green",
    blocks: ["hero", "spotlight", "pulse", "languages", "social"],
    role: "Open source developer",
    phrase: "Built in public",
  },
];
export const savedDesign=design.extend({role:sentence.or(z.literal("")),format:z.enum(["table","cards","list"]).optional(),theme:z.string().max(60).optional(),repo:z.string().max(100).optional()})
export function readDesigns(): z.infer<typeof savedDesign>[] {
  try {
    return z
      .array(savedDesign)
      .max(12)
      .parse(JSON.parse(localStorage.getItem("gitfaces_designs") || "[]"));
  } catch {
    return [];
  }
}
