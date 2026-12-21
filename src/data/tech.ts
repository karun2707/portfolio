/**
 * Technology evidence map.
 *
 * Every entry carries the *kinds of evidence* behind it so the UI stays honest.
 * Repository stacks alone are NOT treated as personal expertise — only:
 *  - verified   : appears in public work authored by karun2707
 *  - candidate  : appears in HerbChain commits by Arun681343 (identity pending)
 *  - site       : used to build this portfolio
 *  - declared   : listed by the developer on his own GitHub profile README
 *  - exploring  : implied by a repository he created
 */
export type Evidence = "verified" | "candidate" | "site" | "declared" | "exploring";

export interface TechItem {
  name: string;
  evidence: Evidence[];
  proof: string;
}

export interface TechGroup {
  id: string;
  title: string;
  blurb: string;
  items: TechItem[];
}

export const evidenceOrder: Evidence[] = ["verified", "candidate", "site", "declared", "exploring"];

export const evidenceMeta: Record<Evidence, { label: string; hint: string }> = {
  verified: { label: "Verified", hint: "Present in public work authored by karun2707" },
  candidate: { label: "Candidate", hint: "Seen in HerbChain commits by Arun681343 — identity pending confirmation" },
  site: { label: "In this site", hint: "Used to build this portfolio" },
  declared: { label: "Self-declared", hint: "Listed by the developer in his GitHub profile README" },
  exploring: { label: "Exploring", hint: "Implied by a repository the developer created" },
};

const D = "Listed in the developer's GitHub profile README";

export const techGroups: TechGroup[] = [
  {
    id: "languages",
    title: "Programming Languages",
    blurb: "The languages he lists — with evidence where it exists.",
    items: [
      { name: "TypeScript", evidence: ["site", "declared"], proof: "Strictly typed source of this portfolio · " + D },
      { name: "JavaScript", evidence: ["candidate", "declared"], proof: "HerbChain consumer-module commits (Arun681343) · " + D },
      { name: "Python", evidence: ["declared"], proof: D },
      { name: "Rust", evidence: ["declared"], proof: D },
      { name: "C++", evidence: ["declared"], proof: D },
      { name: "SQL", evidence: ["declared"], proof: D },
    ],
  },
  {
    id: "frontend",
    title: "Frontend Development",
    blurb: "Interfaces, mobile and real-time 3D.",
    items: [
      { name: "React", evidence: ["site", "declared"], proof: "Component architecture of this portfolio · " + D },
      { name: "React Native", evidence: ["candidate", "declared"], proof: "HerbChain consumer QR-scan screens · " + D },
      { name: "Expo", evidence: ["candidate", "declared"], proof: "expo-camera scanner in HerbChain commits · " + D },
      { name: "Vite", evidence: ["site", "declared"], proof: "Build tool of this portfolio · " + D },
      { name: "Tailwind CSS", evidence: ["site", "declared"], proof: "Token-driven styling here · " + D },
      { name: "MUI", evidence: ["declared"], proof: D },
      { name: "Three.js · R3F", evidence: ["site"], proof: "Hero, About and Contact scenes" },
      { name: "GSAP · Framer Motion", evidence: ["site"], proof: "Scroll choreography and UI transitions" },
    ],
  },
  {
    id: "backend",
    title: "Backend Engineering",
    blurb: "Server-side tools he lists. No backend commits are public yet.",
    items: [
      { name: "Node.js", evidence: ["declared"], proof: D },
      { name: "Express", evidence: ["declared"], proof: D },
      { name: "FastAPI", evidence: ["declared"], proof: D },
      { name: "Flask", evidence: ["declared"], proof: D },
      { name: "Prisma", evidence: ["declared"], proof: D },
      { name: "SQLAlchemy", evidence: ["declared"], proof: D },
      { name: "JWT", evidence: ["declared"], proof: D },
      { name: "Zod", evidence: ["declared"], proof: D },
      { name: "REST API integration", evidence: ["candidate"], proof: "consumerAPI service + useConsumerAPI hook in HerbChain commits" },
    ],
  },
  {
    id: "databases",
    title: "Databases",
    blurb: "Storage he lists.",
    items: [
      { name: "SQLite", evidence: ["declared"], proof: D },
      { name: "PostgreSQL", evidence: ["declared"], proof: D },
      { name: "MongoDB", evidence: ["declared"], proof: D },
      { name: "MySQL", evidence: ["declared"], proof: D },
    ],
  },
  {
    id: "cloud",
    title: "Cloud & Infrastructure",
    blurb: "Delivery tooling he lists.",
    items: [
      { name: "Docker", evidence: ["declared"], proof: D },
      { name: "GitHub Actions", evidence: ["declared"], proof: D },
      { name: "Nginx", evidence: ["declared"], proof: D },
      { name: "Vercel", evidence: ["declared"], proof: D },
      { name: "Render", evidence: ["declared"], proof: D },
    ],
  },
  {
    id: "tools",
    title: "Developer Tools",
    blurb: "Version control and daily toolchain.",
    items: [
      { name: "Git · GitHub", evidence: ["verified"], proof: "3 public commits authored by karun2707" },
      { name: "npm", evidence: ["site"], proof: "Package tooling of this portfolio" },
      { name: "Full-stack web development", evidence: ["exploring"], proof: "Repository: karun2707/Full-stack-web-development" },
    ],
  },
];
