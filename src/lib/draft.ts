import { z } from "zod";
const text = z.string().max(5000),
  list = z.array(z.string().max(120)).max(100);
export const studio = z.strictObject({
  bio:text.optional(),
  format:z.enum(["table","list","cards"]).optional(),
  heroSlug: text,
  cardColor: text,
  pinName: text,
  palette: z.enum(["light", "warm", "dark", "jewel", "terminal"]),
  accent: z.enum(["cyan", "green", "copper", "red", "purple", "slate"]),
  autoDarkLight: z.boolean(),
  order: list,
  selectedSkills: list,
  customRole: text,
  typingLine: text,
  workingOn: text,
  mantra: text,
  website: text,
  twitter: text,
  linkedin: text,
  email: text,
  selected: list,
  note: text,
  imported: z.string().max(100000),
});
export const portfolio = z.strictObject({
  templateSlug: text,
  font: z.enum(["original", "serif", "mono", "sans"]),
  accentColor: z
    .string()
    .regex(/^#[0-9a-f]{6}$/i)
    .optional(),
  motion: z.boolean(),
  projectLayout:z.enum(["original","grid","rows","spotlight"]).optional(),
  descriptions:z.record(z.string().max(100),z.string().max(320)).optional(),
  contact:z.string().max(160).optional(),
  projects: list,
  goal: z.enum(["open-source", "get-hired", "win-clients"]),
  tone: z.enum(["premium", "technical", "minimal", "playful", "founder"]),
  customHeadline: text,
  customIntro: text,
  availability: text,
  showStats: z.boolean(),
  showRepos: z.boolean(),
  showLanguages: z.boolean(),
});
