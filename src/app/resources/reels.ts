// Data for the "scroll it instead" reels mode, in timeline order (oldest first).
// Copy here is draft/placeholder — edit freely. `visual` picks the abstract animation
// drawn by src/components/reels/ReelVisual.tsx.

export type ReelVisualKind =
  | "documents" // text lines being scanned (RAG over long docs)
  | "sentiment" // a live green/red signal wave
  | "forecast" // a grid of nodes rippling (stores x departments)
  | "outliers" // a calm cluster with flagged outliers (OOD detection)
  | "budgets" // concentric gauges draining and refilling (agent budgets)
  | "tests" // rows of checks lighting up (test automation)
  | "static"; // placeholder noise for "coming soon"

export type Reel = {
  id: string;
  company: string;
  role: string;
  timeframe: string;
  location?: string;
  hook: string; // one-line caption, the "reel" headline
  stats: { value: string; label: string }[];
  tags: string[];
  hue: [number, number]; // two hues (0–360) for the border and visual
  visual: ReelVisualKind;
  href?: string; // "read more" target
};

export const reels: Reel[] = [
  {
    id: "indegene",
    company: "Indegene",
    role: "Software Engineering Intern, Chief Technology Operations",
    timeframe: "Summer 2024",
    location: "Karnataka, India",
    hook: "Taught a RAG pipeline to read multi-hundred-page pharma regulatory docs.",
    stats: [
      { value: "100s", label: "pages per doc" },
      { value: "RAG", label: "compliance review" },
    ],
    tags: ["Python", "NLP", "OpenAI"],
    hue: [200, 250],
    visual: "documents",
    href: "/about#Indegene",
  },
  {
    id: "hypetrade",
    company: "HypeTrade",
    role: "Scrum Master & Cloud Architect",
    timeframe: "2025",
    hook: "Real-time stock sentiment for 500+ concurrent users.",
    stats: [
      { value: "500+", label: "concurrent users" },
      { value: "−56%", label: "serving cost" },
      { value: "−90%", label: "build time" },
    ],
    tags: ["FastAPI", "GCP Cloud Run", "FinBERT"],
    hue: [140, 350],
    visual: "sentiment",
    href: "/work/hypetrade-project-page",
  },
  {
    id: "retailmind",
    company: "Retailmind",
    role: "Software Engineering Intern, Distributed Systems",
    timeframe: "Summer 2025",
    hook: "Forecasting 4,500+ store-department combos, and answering questions about them in plain English.",
    stats: [
      { value: "4,500+", label: "entities" },
      { value: "+60%", label: "forecast accuracy" },
      { value: "<300ms", label: "latency" },
    ],
    tags: ["MinT", "Prophet", "AutoGluon"],
    hue: [30, 330],
    visual: "forecast",
    href: "/work/retailmind-project-page",
  },
  {
    id: "ppml",
    company: "Privacy-Preserving ML Lab",
    role: "Undergraduate Researcher",
    timeframe: "Fall 2025",
    location: "Purdue University",
    hook: "Teaching models to notice when the data stops looking familiar.",
    stats: [
      { value: "OOD", label: "detection" },
      { value: "25+", label: "reproducible builds" },
    ],
    tags: ["PyTorch", "Conformal prediction", "Apptainer"],
    hue: [270, 190],
    visual: "outliers",
    href: "/about#Privacy-Preserving Machine Learning Lab",
  },
  {
    id: "duality",
    company: "Duality Lab",
    role: "Undergraduate Researcher, ML Systems",
    timeframe: "Spring 2026",
    location: "Purdue University",
    hook: "An agent runtime that keeps going when it runs low on tokens, tool calls and time.",
    stats: [
      { value: "12+", label: "failure categories" },
      { value: "5", label: "person team" },
    ],
    tags: ["OpenSWE", "Model routing", "Telemetry"],
    hue: [170, 280],
    visual: "budgets",
    href: "/about#Duality Lab",
  },
  {
    id: "amazon",
    company: "Amazon",
    role: "Software Development Engineer Intern",
    timeframe: "Summer 2026",
    location: "Bellevue, WA",
    hook: "Took an 8-hour manual test cycle down to 20 minutes.",
    stats: [
      { value: "105+", label: "Kotlin UI tests" },
      { value: "400K+", label: "users" },
      { value: "8h → 20m", label: "validation" },
    ],
    tags: ["Kotlin", "UI testing", "Agents"],
    hue: [35, 200],
    visual: "tests",
    href: "/about#Amazon",
  },
  {
    id: "lab-again",
    company: "Back in the lab",
    role: "Placeholder: role TBD",
    timeframe: "Fall 2026",
    hook: "Placeholder: what's next goes here.",
    stats: [{ value: "?", label: "coming soon" }],
    tags: ["TBD"],
    hue: [300, 180],
    visual: "static",
  },
];
