/** Colour carries meaning across the site. Keep it consistent. */
export type Tone = "network" | "cloud" | "automation";

export type Skill = {
  name: string;
  icon: string;
  /** Main colour of the logo. */
  brand: string;
  use: string;
};
export type SkillGroup = { id: string; title: string; tone: Tone; skills: Skill[] };

export type Role = {
  title: string;
  period: string;
  summary: string;
  points: { area: string; text: string }[];
};

export type Project = {
  id: string;
  title: string;
  context: string;
  overview: string;
  problem: string;
  contribution: string[];
  challenges: { problem: string; solution: string }[];
  outcome: string;
  stack: string[];
  /** Columns of the small architecture drawing, left to right. */
  diagram: { name: string; note?: string; tone?: Tone; /** Data flows left, towards the previous column. */ feedsBack?: boolean }[][];
  link?: { label: string; href: string };
};

export type Part = {
  id: string;
  name: string;
  tone: Tone;
  purpose: string;
  /** How I have worked with it. Left out for parts that only complete the picture. */
  mine?: string;
};

export type Stage = {
  id: string;
  name: string;
  tone: Tone;
  text: string;
  log: string;
  /** True for steps I have set up; false for steps shown to complete the picture. */
  built: boolean;
};
