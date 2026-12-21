/**
 * Selected Contributions — data model.
 *
 * Every fact below was read from the public repository (README, API metadata or
 * commit history) and is tagged with its source. `staticActivity` holds activity
 * verified at snapshot time; the UI re-checks the live GitHub API on each visit.
 */

export type ArtKind = "learnix" | "ven" | "herbchain" | "crimematrix" | "chronosdb" | "lumen";

export type OwnershipKind = "Independent" | "Collaborative" | "Open-source";

export interface CommitRef {
  sha: string;
  message: string;
  date: string; // ISO
  url: string;
  author: string; // GitHub login that authored the commit
}

export interface ProjectFact {
  label: string;
  value: string;
}

export interface Project {
  id: string;
  index: string;
  name: string;
  owner: string;
  repo: string;
  repoUrl: string;
  liveUrl?: string;
  ownership: OwnershipKind;
  primaryLanguage: string;
  tagline: string;
  overview: string;
  /** Source of the overview text, for transparency */
  overviewSource: string;
  /** Technologies documented by the repository itself (NOT a skill claim) */
  projectStack: string[];
  /** Architecture / implementation facts as documented by the repository */
  architecture: ProjectFact[];
  /** What the portfolio owner contributed, if anything has been found */
  contribution: {
    category: string;
    summary: string;
    /** Technologies evidenced in the contribution itself */
    technologies: string[];
    implementation: string[];
    /** Activity found at snapshot time */
    staticActivity: CommitRef[];
    /** True when the developer's own GitHub profile README lists the project */
    declared: boolean;
    /** Public-record caveat shown to visitors */
    note?: string;
  };
  art: ArtKind;
  accent: string;
}

const HC = "https://github.com/bhuwanb23/HerbChain/commit";

export const projects: Project[] = [
  {
    id: "learnix",
    index: "01",
    name: "Learnix",
    owner: "bhuwanb23",
    repo: "Learnix",
    repoUrl: "https://github.com/bhuwanb23/Learnix",
    ownership: "Collaborative",
    primaryLanguage: "JavaScript",
    tagline: "A multi-tenant college ERP, built as a system of role-specific apps.",
    overview:
      "A full-stack, multi-tenant college management system. The README describes 14 role-specific apps, 286+ API endpoints and 132 wired features — from attendance and timetables to placements, hostel, transport and an AI study buddy.",
    overviewSource: "Repository README",
    projectStack: ["TypeScript", "Node.js 22", "React Native (Expo)", "SQLite", "Docker"],
    architecture: [
      { label: "Shape", value: "Multi-tenant platform with 14 role-specific apps sharing one API" },
      { label: "Scale (per README)", value: "286+ API endpoints · 132 features across 14 modules" },
      { label: "Delivery", value: "Docker-ready deployment, documented demo users" },
    ],
    contribution: {
      category: "Self-declared · unverified",
      summary:
        "The developer lists this project on his GitHub profile as one he has worked on. No commit, pull request or issue by karun2707 appears in the repository's public history, so no specific work is attributed here.",
      technologies: [],
      implementation: [],
      staticActivity: [],
      declared: true,
      note: "Listed on the developer's GitHub profile README under “projects I've actively contributed to”. The scope of his work is not specified there and cannot be confirmed from commit history.",
    },
    art: "learnix",
    accent: "#8B7CFF",
  },
  {
    id: "ven",
    index: "02",
    name: "ven",
    owner: "bhuwanb23",
    repo: "ven",
    repoUrl: "https://github.com/bhuwanb23/ven",
    liveUrl: "https://bhuwanb23.github.io/ven/",
    ownership: "Collaborative",
    primaryLanguage: "Rust",
    tagline: "Predict the conflict before the install.",
    overview:
      "“Version Execution Node” — an intelligent version and dependency manager written in Rust. Instead of installing first and breaking second, it analyses the whole dependency graph before touching your environment and explains what will break, and why.",
    overviewSource: "Repository description & README",
    projectStack: ["Rust"],
    architecture: [
      { label: "Approach", value: "Predictive: pre-install compatibility check over the full dependency graph" },
      { label: "Reproducibility", value: "Lock-file with content hash · per-terminal isolation" },
      { label: "Ergonomics", value: "Auto-switch on cd · standalone portable launcher · no admin rights" },
      { label: "Platforms", value: "Windows, macOS, Linux" },
    ],
    contribution: {
      category: "Self-declared · unverified",
      summary:
        "The developer lists this project on his GitHub profile as one he has worked on. No commit, pull request or issue by karun2707 appears in the repository's public history, so no specific work is attributed here.",
      technologies: [],
      implementation: [],
      staticActivity: [],
      declared: true,
      note: "Listed on the developer's GitHub profile README under “projects I've actively contributed to”. The scope of his work is not specified there and cannot be confirmed from commit history.",
    },
    art: "ven",
    accent: "#5B8CFF",
  },
  {
    id: "herbchain",
    index: "03",
    name: "HerbChain",
    owner: "bhuwanb23",
    repo: "HerbChain",
    repoUrl: "https://github.com/bhuwanb23/HerbChain",
    ownership: "Collaborative",
    primaryLanguage: "JavaScript",
    tagline: "Farm-to-consumer traceability, one signed QR scan at a time.",
    overview:
      "A Smart India Hackathon 2025 solution for AYUSH herb supply chains. Every custody handoff is an authenticated scan that verifies a signed QR token, invalidates the previous one, transfers ownership atomically and mints the next QR — leaving an append-only audit trail behind consumer-facing product passports.",
    overviewSource: "Repository description & README",
    projectStack: ["Express", "Prisma", "SQLite", "React Native (Expo)", "React 19", "Vite", "MUI"],
    architecture: [
      { label: "Backend", value: "Express 4 + Prisma + SQLite REST API (README: 19 domain modules, ~241 routes)" },
      { label: "Mobile", value: "React Native (Expo 54) app with role-specific navigation, incl. consumers" },
      { label: "Admin portal", value: "React 19 + Vite + MUI regulatory control tower" },
      { label: "Trust model", value: "HMAC-SHA256 JWT QR tokens · single active token per batch · state-machine custody transitions" },
    ],
    contribution: {
      category: "Collaborative · Candidate (identity pending)",
      summary:
        "Four commits on 20 Sep 2025 shaped the consumer experience of the mobile app: a QR-scan flow with a manual batch-ID fallback and a herb-details view with ownership history. They were authored by the GitHub account Arun681343 (display name “K ARUN”). No public data links that account to karun2707, so this is shown as a candidate contribution — pending confirmation — rather than verified fact.",
      technologies: ["JavaScript", "React Native", "Expo", "expo-camera", "REST API integration", "Custom React hooks"],
      implementation: [
        "Consumer QR-scan module: scanner component with camera-permission handling and visual scan overlay",
        "Manual batch-ID entry as a fallback path, with batch-ID validation and QR-payload parsing",
        "Herb-details screen: batch info, current owner, ownership-history timeline, quality status, share action",
        "Service layer + hook (consumerAPI / useConsumerAPI) wrapping the herb, ownership-history and current-QR endpoints",
      ],
      staticActivity: [
        {
          sha: "297730bb0cde2211b4d3a23fa634911abe2e8710",
          message: "Consumer page updated",
          date: "2025-09-20T09:22:09Z",
          url: `${HC}/297730bb0cde2211b4d3a23fa634911abe2e8710`,
          author: "Arun681343",
        },
        {
          sha: "24f7d92a918d15cf82f7803c14bd76b1998a5133",
          message: "consumer page updated",
          date: "2025-09-20T10:33:05Z",
          url: `${HC}/24f7d92a918d15cf82f7803c14bd76b1998a5133`,
          author: "Arun681343",
        },
        {
          sha: "63d58c598afb13a40808f5e5e43dd22cde62bef4",
          message: "Merge branch 'main' of bhuwanb23/HerbChain — consumer and manufacturer code merged",
          date: "2025-09-20T11:00:10Z",
          url: `${HC}/63d58c598afb13a40808f5e5e43dd22cde62bef4`,
          author: "Arun681343",
        },
        {
          sha: "065881dc87b718d148d5bc7200b181e93fdc8ad1",
          message: "scan qr functionality has been added in consumer page with batch id",
          date: "2025-09-20T11:44:32Z",
          url: `${HC}/065881dc87b718d148d5bc7200b181e93fdc8ad1`,
          author: "Arun681343",
        },
      ],
      declared: true,
      note: "To promote this to “verified”, the owner adds Arun681343 to CONFIRMED_ALIASES in src/config/identity.ts.",
    },
    art: "herbchain",
    accent: "#4FD1A5",
  },
  {
    id: "crimematrix",
    index: "04",
    name: "CrimeMatrix",
    owner: "bhuwanb23",
    repo: "CrimeMatrix",
    repoUrl: "https://github.com/bhuwanb23/CrimeMatrix",
    ownership: "Collaborative",
    primaryLanguage: "Python",
    tagline: "An investigation copilot that connects the records no one had time to connect.",
    overview:
      "An end-to-end criminal-database management system framed as an AI investigation copilot for Karnataka State Police, built for Datathon 2026. It targets fragmented FIR records: identity reconciliation across spellings, Kanglish queries, linked-case intelligence and explainable output an officer can defend.",
    overviewSource: "Repository description & README",
    projectStack: ["Python 3.11+"],
    architecture: [
      { label: "Problem (README)", value: "200,000+ FIRs a year across 31 districts, siloed and hard to link" },
      { label: "Capabilities", value: "Conversational search · analytics · predictive policing brief" },
      { label: "Principle", value: "Explainable outputs over black-box suggestions" },
    ],
    contribution: {
      category: "Self-declared · unverified",
      summary:
        "The developer lists this project on his GitHub profile as one he has worked on. No commit, pull request or issue by karun2707 appears in the repository's public history, so no specific work is attributed here.",
      technologies: [],
      implementation: [],
      staticActivity: [],
      declared: true,
      note: "Listed on the developer's GitHub profile README under “projects I've actively contributed to”. The scope of his work is not specified there and cannot be confirmed from commit history.",
    },
    art: "crimematrix",
    accent: "#F0B35A",
  },
  {
    id: "chronosdb",
    index: "05",
    name: "ChronosDB",
    owner: "bhuwanb23",
    repo: "chronosdb",
    repoUrl: "https://github.com/bhuwanb23/chronosdb",
    ownership: "Collaborative",
    primaryLanguage: "Python",
    tagline: "When a supplier fails, show what breaks next — and the proof.",
    overview:
      "Decision intelligence for supply-chain disruptions, designed around IBM Db2. It models what breaks next, compares recovery paths, recommends one under hard constraints, and hands back the evidence behind every number it used.",
    overviewSource: "Repository README",
    projectStack: ["Python 3.11–3.13", "IBM Db2", "Docker Compose", "uvicorn (ASGI)", "pytest"],
    architecture: [
      { label: "Engine", value: "Deterministic optimisation + evidence trail, runnable without a live Db2" },
      { label: "API", value: "ASGI service served by uvicorn, API-key authenticated, audit key for evidence" },
      { label: "Stack", value: "Docker Compose: Db2-backed backend (:8000) + frontend (:3000)" },
      { label: "Quality", value: "Phase-gated audits and pytest validation suites documented in the repo" },
    ],
    contribution: {
      category: "Self-declared · unverified",
      summary:
        "The developer lists this project on his GitHub profile as one he has worked on. No commit, pull request or issue by karun2707 appears in the repository's public history, so no specific work is attributed here.",
      technologies: [],
      implementation: [],
      staticActivity: [],
      declared: true,
      note: "Listed on the developer's GitHub profile README under “projects I've actively contributed to”. The scope of his work is not specified there and cannot be confirmed from commit history.",
    },
    art: "chronosdb",
    accent: "#5B8CFF",
  },
  {
    id: "lumen",
    index: "06",
    name: "Lumen",
    owner: "bhuwanb23",
    repo: "lumen",
    repoUrl: "https://github.com/bhuwanb23/lumen",
    ownership: "Collaborative",
    primaryLanguage: "Python",
    tagline: "Explain the wording. Never guess the meaning.",
    overview:
      "A cautious, source-linked, evidence-locked prototype for explaining wording in cancer pathology reports and preparing neutral questions for a care team. Claims are extracted under strict contracts, checked by a separate verifier model, and validated against exact source quotes. The README is explicit that it is a prototype with no clinical validation.",
    overviewSource: "Repository README",
    projectStack: ["Python 3.12", "FastAPI", "Next.js", "Playwright", "Ollama / Anthropic / OpenRouter adapters"],
    architecture: [
      { label: "Safety", value: "Fixed refusals · deterministic source-quote validation · verifier model separate from generator" },
      { label: "Frontend", value: "Responsive text-only Next.js UI with a same-origin proxy to the API" },
      { label: "Tests (per README)", value: "10/10 Playwright demo-loop tests · 69 backend tests passing" },
    ],
    contribution: {
      category: "Self-declared · unverified",
      summary:
        "The developer lists this project on his GitHub profile as one he has worked on. No commit, pull request or issue by karun2707 appears in the repository's public history, so no specific work is attributed here.",
      technologies: [],
      implementation: [],
      staticActivity: [],
      declared: true,
      note: "Listed on the developer's GitHub profile README under “projects I've actively contributed to”. The scope of his work is not specified there and cannot be confirmed from commit history.",
    },
    art: "lumen",
    accent: "#B9B0FF",
  },
];

export const aliasCommitsUrl = (repo: string, login: string) =>
  `https://github.com/bhuwanb23/${repo}/commits/main/?author=${login}`;
