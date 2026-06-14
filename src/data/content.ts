// content.ts — the single source of truth, distilled from Anwesh Kabiraj's resume.
// Drives every visual, edge, label, and metric in the experience. Nothing on screen
// exists that is not traceable to a fact here (principle: semantic determinism).

export const profile = {
  name: "Anwesh Kabiraj",
  role: "AI engineer & applied researcher",
  location: "Kolkata, India",
  org: "TCS Innovation Labs",
  years: "3+ years",
  email: "anweshkabiraj@icloud.com",
  links: {
    linkedin: "https://www.linkedin.com/in/anwesh-kabiraj",
    github: "https://github.com/",
    scholar: "https://scholar.google.com/",
  },
  summary:
    "AI engineer and applied researcher with 3+ years at TCS Innovation Labs and 6 peer-reviewed publications across IEEE, Springer, and Elsevier. Research spans medical image analysis, weakly supervised deep learning, generative models, epidemiological modelling, and production LLM systems.",
  stats: [
    { label: "publications", value: "6" },
    { label: "patents (2026)", value: "2" },
    { label: "experience", value: "3+ yrs" },
    { label: "venues", value: "IEEE · Springer · Elsevier" },
  ],
} as const;

export type Domain = "medical" | "vision" | "epidemiology";

export interface Paper {
  id: string;
  short: string;
  title: string;
  authors: string;
  venue: string;
  year: number;
  ref: string;
  metric: string;
  domain: Domain;
  kind: "journal" | "conference";
  contribution: string;
}

// 6 peer-reviewed publications, in chronological lineage order.
export const papers: Paper[] = [
  {
    id: "sird",
    short: "SIRD · Lockdown",
    title: "How Successful is a Lockdown During a Pandemic?",
    authors: "Kabiraj, Pal, Bhattacherjee, Chatterjee, Majumdar, Ganguly",
    venue: "IEEE INDICON",
    year: 2020,
    ref: "IEEE 17th India Council Int'l Conference",
    metric: "SIRD · R₀ · 37 US states",
    domain: "epidemiology",
    kind: "conference",
    contribution:
      "Applied SIRD epidemiological modelling to COVID-19 data from 37 US states to quantify hard vs. soft lockdown effectiveness via the reproduction number R₀.",
  },
  {
    id: "cxultranet-c",
    short: "CX-Ultranet (origin)",
    title: "Detection and Classification of Lung Disease Using Deep Learning from X-ray Images",
    authors: "Kabiraj, Meena, Reddy, Roy",
    venue: "ISVC (Springer LNCS)",
    year: 2022,
    ref: "Int'l Symposium on Visual Computing, LNCS 13598",
    metric: "88% acc · reduced FLOPs · 13 classes",
    domain: "medical",
    kind: "conference",
    contribution:
      "Presented the original CX-Ultranet architecture for 13-class thoracic disease classification at 88% accuracy with significantly reduced FLOPs.",
  },
  {
    id: "srgan",
    short: "SR-GAN · ANPR",
    title: "Number plate recognition from enhanced super-resolution using GAN",
    authors: "Kabiraj, Pal, Ganguly, Chatterjee, Roy",
    venue: "Multimedia Tools & Applications (Springer)",
    year: 2023,
    ref: "vol. 82, no. 9, pp. 13837–13853",
    metric: "char detection 4–6% → 84–90%",
    domain: "vision",
    kind: "journal",
    contribution:
      "Modified SRGAN with Residual-in-Residual Dense Blocks for license-plate super-resolution + OCR; lifted character detection from 4–6% to 84–90% on degraded images.",
  },
  {
    id: "capcam-conf",
    short: "WS-CAP CAM",
    title:
      "Weakly Supervised Confidence Aware Probabilistic CAM multi-Thorax Anomaly Localization Network",
    authors: "Meena, Kabiraj, Reddy, Roy",
    venue: "IEEE IRI",
    year: 2023,
    ref: "IEEE 24th Int'l Conf. on Information Reuse & Integration, pp. 309–314",
    metric: "CAN + ADN · no localization labels",
    domain: "medical",
    kind: "conference",
    contribution:
      "Weakly supervised anomaly localization (Confidence-Aware Network + Anomaly Detection Network) trained without localization labels — the early framework later extended into CAPCAM.",
  },
  {
    id: "cxultranet-j",
    short: "CX-Ultranet",
    title: "Multiple thoracic diseases detection from X-rays using CX-Ultranet",
    authors: "Kabiraj, Meena, Reddy, Roy",
    venue: "Health and Technology (Springer)",
    year: 2024,
    ref: "vol. 14, pp. 291–303",
    metric: "88% acc · +15% SOTA · −30% train time",
    domain: "medical",
    kind: "journal",
    contribution:
      "EfficientNet-based compound-scaling architecture with channel shuffling and skip connections for simultaneous classification of 13 thoracic disorders; outperformed SOTA by up to 15%.",
  },
  {
    id: "capcam",
    short: "CAPCAM",
    title:
      "An explainable weakly supervised model for multi-disease detection and localization from thoracic X-rays",
    authors: "Kabiraj, Meena, Tadepalli, Roy",
    venue: "Applied Soft Computing (Elsevier)",
    year: 2024,
    ref: "vol. 166, art. 112139",
    metric: "94% IoBB · 90% Dice · 13 diseases",
    domain: "medical",
    kind: "journal",
    contribution:
      "CAPCAM — a Confidence-Aware Probabilistic Class Activation Map for multi-disease localization in chest X-rays without annotated localization labels; SOTA 94% IoBB / 90% Dice across 13 diseases on NIH & CheXpert.",
  },
];

export type EdgeKind = "lineage" | "kin";

export interface Edge {
  source: string;
  target: string;
  kind: EdgeKind; // lineage = conference grew into journal (strong); kin = shared domain/authors
}

// Real intellectual genealogy from the resume.
export const edges: Edge[] = [
  { source: "cxultranet-c", target: "cxultranet-j", kind: "lineage" }, // ISVC 2022 → Health & Tech 2024
  { source: "capcam-conf", target: "capcam", kind: "lineage" }, // IEEE IRI 2023 → Applied Soft Computing 2024
  { source: "cxultranet-c", target: "capcam-conf", kind: "kin" }, // shared medical-imaging lineage
  { source: "cxultranet-j", target: "capcam", kind: "kin" },
  { source: "capcam-conf", target: "cxultranet-j", kind: "kin" },
];

export const domainColor: Record<Domain, string> = {
  medical: "#48e6ff", // cyan — the core thoracic line
  vision: "#1e8c7e", // teal — generative / super-resolution
  epidemiology: "#ffe6b0", // amber — networks & contagion
};

// Scene 3 — Engineering lab. Each industrial system becomes a procedural artifact
// whose FORM encodes its FUNCTION. `mode` selects the shader motion archetype;
// `color` encodes meaning (amber = patent-track / under evaluation).
export type ArtifactMode = "flow" | "collapse" | "peel" | "pulse" | "link" | "wave";

export interface Project {
  id: string;
  name: string;
  category: string;
  stack: string;
  metric: string;
  blurb: string;
  patent: boolean;
  mode: ArtifactMode;
  speed: number;
  color: string;
  pos: [number, number, number];
}

export const labCenter: [number, number, number] = [0, -14, 0];

export const projects: Project[] = [
  {
    id: "rag",
    name: "Hybrid RAG — Passport Seva",
    category: "GenAI · retrieval",
    stack: "GPT-5.4 Pro / DeepSeek-V3 · NV-Embed-v2 · Qdrant · Qwen3-Reranker-8B",
    metric: "contextual chunking · metadata-aware rerank",
    blurb:
      "Enterprise hybrid RAG for passport policy intelligence: contextual semantic chunking and metadata-aware retrieval with reranking, cutting hallucinations in long-context policy queries. Hardened with Lakera Guard, FSDP2 sharding, and vLLM PagedAttention.",
    patent: false,
    mode: "flow",
    speed: 0.25,
    color: "#48e6ff",
    pos: [-7, -12.4, 0.4],
  },
  {
    id: "agentic",
    name: "Agentic form automation",
    category: "GenAI · agents",
    stack: "Tool calling · Zod schema · React Hook Form",
    metric: "User + RAG → reasoning → JSON → form",
    blurb:
      "Agentic LLM pipeline that turns reasoning into schema-valid, database-ready output: User input + RAG → LLM reasoning → JSON (Zod) → React Hook Form, with minimal manual intervention.",
    patent: false,
    mode: "collapse",
    speed: 0.5,
    color: "#1e8c7e",
    pos: [0, -12.4, -0.4],
  },
  {
    id: "seg",
    name: "Boundary-aware segmentation",
    category: "Computer vision · patent",
    stack: "Encoder-decoder · custom boundary-aware loss",
    metric: "91% mIoU · generalised to 4 domains",
    blurb:
      "Lightweight encoder-decoder segmentation with a custom boundary-aware loss; 91% mIoU on internal facial-region benchmarks, generalised to three additional domains. Under patent evaluation (TCS, 2026).",
    patent: true,
    mode: "peel",
    speed: 0.6,
    color: "#ffe6b0",
    pos: [7, -12.4, 0.4],
  },
  {
    id: "ner",
    name: "Edge NER",
    category: "NLP · edge · patent",
    stack: "SpaCy · 120K+ docs · quantized x86 export",
    metric: "89% F1 · 8 entities · 180ms → 10ms",
    blurb:
      "Custom SpaCy NER trained on 120K+ logistics documents (89% F1 across 8 entity types), then quantized and exported to x86 edge hardware — 18× latency reduction, eliminating server API dependency. Under patent evaluation (TCS, 2026).",
    patent: true,
    mode: "pulse",
    speed: 2.0,
    color: "#ffe6b0",
    pos: [-7, -15.6, -0.4],
  },
  {
    id: "biometric",
    name: "Biometric / DigiYatra",
    category: "Biometrics · gov platforms",
    stack: "Fingerprint · signature · face · UIDAI/Aadhaar",
    metric: "tokenization · exact matching at scale",
    blurb:
      "Multimodal biometric capture and tokenization across Passport Seva and DigiYatra, cross-verified against Aadhaar/UIDAI for real-time identity authentication and seamless facial airport check-in.",
    patent: false,
    mode: "link",
    speed: 1.0,
    color: "#48e6ff",
    pos: [0, -15.6, 0.4],
  },
  {
    id: "sarima",
    name: "SARIMA forecasting",
    category: "Time series · systems",
    stack: "10+ yrs billing data · real-time monitor",
    metric: "tiered alerts — 10L warning · 50L critical",
    blurb:
      "SARIMA time-series forecasting over 10+ years of billing data with a real-time anomaly monitor and tiered alerting for proactive, enterprise-scale financial deviation detection.",
    patent: false,
    mode: "wave",
    speed: 1.0,
    color: "#1e8c7e",
    pos: [7, -15.6, -0.4],
  },
];

export const honours = [
  "2× Gold Medallist — NSTSE (Class 7 & 9)",
  "IBM Master the Mainframe 2020 — Wall of Fame (top 100 global)",
] as const;
