import leitFlashcards from "@/assets/leit-flashcards.png";
import chatgtImage from "@/assets/chatgt.png";
import atlmetrovisImage from "@/assets/atlmetrovis.png";

export type Project = {
  id: number;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  imageClassName?: string;
  imageHoverClassName?: string;
  description: string;
  problem?: string;
  impact: string;
  highlights: string[];
  metrics: string[];
  tags: string[];
  category: "AI" | "Data" | "HCI" | "Viz" | "Systems";
  featured?: boolean;
  links: Record<string, string>;
};

export const projects: Project[] = [
  {
    id: 1,
    title: "Emergency Response CAV Analytics",
    subtitle: "ITS & CAV Lab",
    image: "/lovable-uploads/BSMSC.png",
    imageAlt:
      "Visualization of emergency vehicle trajectories over North Avenue Bridge",
    description:
      "Large-scale data pipelines and dashboards for connected vehicle telemetry that support real-time emergency response decisions.",
    problem:
      "Response teams needed real-time vehicle data for routing, but raw telemetry was too massive and complex for instant analysis.",
    impact:
      "Reduced emergency decision time by about 30 percent with reliable, analysis-ready data products.",
    highlights: [
      "Converted live PCAP streams into multi-terabyte, versioned datasets.",
      "Built PyDeck and Altair dashboards for situational awareness.",
      "Designed anomaly detection for emergency routing optimization.",
    ],
    metrics: ["100M+ BSMs", "30% faster decisions", "Multi-TB pipeline"],
    tags: ["Python", "Pandas", "PyDeck", "Altair", "HPC"],
    links: {
      repo: "https://github.com/asaha96/BSM-Research/tree/main",
    },
    category: "Data",
    featured: true,
  },
  {
    id: 2,
    title: "Leit - Canvas LTI Flashcards",
    subtitle: "EdTech Research",
    image: leitFlashcards,
    imageAlt:
      "AI-powered spaced repetition flashcard interface showing a study question and feedback options.",
    description:
      "Canvas LTI 1.3 study system with AI-driven flashcards, quizzes, and rubric-guided evaluation.",
    problem:
      "Students needed Canvas-integrated study tools, while instructors required AI grading that matched their standards without manual overhead.",
    impact:
      "Achieved 85 percent agreement with instructor grading and prepared for scale across 5,000+ students.",
    highlights: [
      "Delivered LTI 1.3 app with 1,000+ flashcards and quizzes.",
      "Built a Python + PostgreSQL backend for robust data management.",
      "Optimized APIs to stay under 200ms p95 latency.",
    ],
    metrics: ["5K+ students", "85% agreement", "<200ms p95"],
    tags: ["Python", "React", "PostgreSQL", "Canvas LTI"],
    links: {
      demo: "https://drive.google.com/file/d/1VbbJK7WuFmNf7sG2uch6thGEfBHOcD1d/view?usp=sharing",
      repo: "https://github.com/asaha96/Leit",
    },
    category: "HCI",
  },
  {
    id: 5,
    title: "Layout AI",
    subtitle: "Layout, Professional Floor Plan Design Platform",
    image: "/lovable-uploads/original.jpg",
    imageClassName: "sm:scale-[1.12]",
    imageHoverClassName: "sm:group-hover:scale-[1.18]",
    imageAlt: "Layout AI web-based floor plan editor interface",
    description:
      "A collaborative AI floor plan editor blending CAD precision with Figma-style interactions.",
    problem:
      "Designers needed CAD-level precision for floor plans without the steep learning curve or collaboration limits of existing tools.",
    impact:
      "Helps architects and designers create detailed layouts faster with guided placement, automated generation, and collaborative editing.",
    highlights: [
      "Built a Konva powered 2D canvas with smooth zoom, pan, multi select, and snapping.",
      "Implemented CAD like tools for walls, dimensions, and precise placement with a snap manager.",
      "Added an AI assistant with natural language commands, suggestions, and automated layout generation.",
      "Enabled real time collaboration with live updates, roles, and shareable links using Supabase.",
      "Shipped plan management with versioning and revision history.",
    ],
    metrics: ["HackGT", "Real time collab", "AI assisted layout"],
    tags: [
      "Next.js 15",
      "React 19",
      "TypeScript",
      "Tailwind",
      "Konva",
      "Supabase",
      "OpenAI",
      "Mastra",
      "SQLite",
      "Zod",
    ],
    links: {
      demo: "https://drive.google.com/file/d/1EijsEQ0MvyZTbC2yIkp7yWwKjCDIaR8N/view?usp=sharing",
      devpost: "https://devpost.com/software/layout-ai",
      repo: "https://github.com/Sectonic/Layout",
    },
    category: "Systems",
  },
  {
    id: 3,
    title: "ChatGT - Local AI Study Assistant",
    subtitle: "Privacy-first AI",
    image: chatgtImage,
    imageAlt: "ChatGT privacy-first AI study assistant interface",
    description:
      "On-device study assistant with dual-mode chat, local RAG, and PDF-to-flashcard workflows.",
    problem:
      "Students wanted ChatGPT-style assistance but required total academic privacy, prioritizing local processing over cloud convenience.",
    impact:
      "It has been deployed to 5000+ GT Students, enabling private study support with zero data egress.",
    highlights: [
      "Built streaming chat with page-level citations for RAG sessions.",
      "Integrated local models via Ollama for 100 percent privacy.",
      "Shipped flashcard pipelines with Anki exports for learners.",
    ],
    metrics: ["5K+ students", "100% local", "Streaming RAG"],
    tags: ["React", "TypeScript", "Ollama", "PDF.js", "Supabase", "Local RAG"],
    links: {
      demo: "https://drive.google.com/file/d/1Wc8allTp_IdQYf6Okii8t2Y0ZReQ2wXJ/view?usp=sharing",
    },
    category: "AI",
  },
  {
    id: 4,
    title: "ATLMetroVis - Mobility Inequity Explorer",
    subtitle: "Data Visualization",
    image: atlmetrovisImage,
    imageAlt:
      "ATLMetroVis dashboard showing Atlanta commute and crash data visualization",
    description:
      "Interactive dashboard that merges commute burdens with crash patterns across the Atlanta metro region.",
    problem:
      "Planners needed a unified view of mobility inequities and safety hotspots to prioritize infrastructure and resource allocation.",
    impact:
      "Gives planners and community groups a shared map of inequities and safety hotspots.",
    highlights: [
      "Integrated commute and crash data across 538 cities.",
      "Built linked choropleth, symbol map, and scatterplot views.",
      "Designed tasks for region-level scanning and city drilldowns.",
    ],
    metrics: ["538 cities", "5 years data", "2 datasets"],
    tags: ["Tableau", "Python", "Pandas", "Geospatial Analysis"],
    links: {
      dashboard:
        "https://drive.google.com/file/d/1eGMIeuGIRABQVb8C2lTqlN2vMjkucv29/view?usp=sharing",
      demo: "https://drive.google.com/file/d/1JIbJbD8Is26EcSnW3WfA1zLrAnCyGgE7/view?usp=sharing",
      writeup:
        "https://docs.google.com/document/d/14j6O590rOv84XYtV5HQhU37G1FThFgIaNa9CXxckbX8/edit?usp=sharing",
    },
    category: "Viz",
  },
  {
    id: 6,
    title: "SafeSheet - SQL Safety Analysis & Rollback Generator",
    subtitle: "SQL Safety Tool",
    image: "/lovable-uploads/SSLogoApp.png",
    imageAlt:
      "SafeSheet SQL safety analysis interface with risk assessment and rollback script generation.",
    description:
      "SQL safety tool with automated risk assessment and AI-powered rollback script generation.",
    problem:
      "Data engineers needed a safeguard against destructive SQL queries that could delete or modify critical data without a recovery path.",
    impact:
      "Prevents costly database mistakes by analyzing SQL before execution and generating idempotent rollback scripts for data engineers.",
    highlights: [
      "Built FastAPI backend with dual analysis modes: rule-based parsing and LangChain LCEL chains for AI-powered validation.",
      "Integrated DuckDB sandbox for SQL syntax validation and dry-run simulation before LLM processing.",
      "Shipped React frontend with Monaco SQL editor, real-time safety reports, and visual risk indicators.",
    ],
    metrics: [
      "Dual analysis modes",
      "AI-powered rollback generation",
      "Real-time validation",
    ],
    tags: [
      "React",
      "TypeScript",
      "Python",
      "FastAPI",
      "LangChain",
      "DuckDB",
      "sqlglot",
      "OpenAI API",
      "Anthropic API",
    ],
    links: {
      repo: "https://github.com/asaha96/SafeSheet",
    },
    category: "Systems",
  },
  {
    id: 7,
    title: "Playproof",
    subtitle: "Game-Based Human Verification",
    image: "/lovable-uploads/Playprooflogo.png",
    imageAlt:
      "Playproof dashboard showing deployments overview and bubble pop verification game preview",
    description:
      "Plug-and-play SDK for human verification through AI-generated mini-games and ML-powered behavioral detection.",
    problem:
      'Traditional CAPTCHAs are being beaten by models at 90% accuracy. The "dead internet" of bot activity drives billions in wasted spend and fraud; human verification had to change.',
    impact:
      "Defends against 99.9% of attacks in testing, with a universal SDK and full end-to-end system so organizations can deploy branded, game-based verification in minutes.",
    highlights: [
      "Fast-paced mini-games (Bubble Pop, Archery) built with Three.js that require human-like reaction time and movement.",
      "ML-powered detection via Woodwide using movement features (velocity, jerk, path efficiency) to distinguish humans from bots.",
      "Smart observability: monitors gameplay and regenerates games on suspicious patterns, with live telemetry dashboard.",
      "Seamless branding: customize colors, sprites, and visuals so verification feels native to the product.",
      "Full stack: TypeScript + Three.js SDK, Next.js backend with Woodwide ML, Convex, and admin dashboard.",
    ],
    metrics: ["99.9% defense", "10s max game", "Universal SDK"],
    tags: [
      "TypeScript",
      "Three.js",
      "Next.js",
      "Convex",
      "LiveKit",
      "Woodwide",
    ],
    links: {
      demo: "https://www.youtube.com/watch?v=2GKhTWCBUb4&t=43s",
      devpost:
        "https://devpost.com/software/playproof?ref_content=my-projects-tab&ref_feature=my_projects",
      repo: "https://github.com/asaha96/Playproof",
    },
    category: "AI",
  },
  {
    id: 8,
    title: "TerraWatt",
    subtitle: "Solar Planning for Farms",
    image: "/lovable-uploads/terawattlogo.png",
    imageAlt:
      "TerraWatt landing page: See What Your Land Can Power with Start Planning and Learn More buttons",
    description:
      "Solar simulator for farms: draw your field, set a budget, and get site-specific crop + solar layouts with payback in minutes.",
    problem:
      "Farmers pay $10k–$50k and wait weeks for feasibility studies to learn if solar makes sense on their land.",
    impact:
      "Farmers go from sketch to crop + solar layout with payback in one sitting, with voice-first analytics for tradeoffs.",
    highlights: [
      "Digital Twin: Earth Engine + NASA POWER + RAG for elevation, irradiance, and zoning.",
      "3D simulator: React + Three.js canvas where crops and solar arrays coexist.",
      "Energy Architect: heuristic optimization for crop + solar layouts under budget and terrain constraints.",
      "Voice layer (ElevenLabs): spoken questions drive scenario changes with audio explanations.",
      "Farmer in control: lock regions for crops and compare Max Output vs Cost Optimized scenarios.",
    ],
    metrics: [
      "2nd Place EnergyHack@GT",
      "Minutes not months",
      "Voice-first analytics",
    ],
    tags: [
      "React",
      "Next.js",
      "TypeScript",
      "Google Earth Engine",
      "NASA POWER",
      "ElevenLabs",
      "RAG",
    ],
    links: {
      demo: "https://www.youtube.com/watch?v=tDP2SVwtaeI",
      devpost: "https://devpost.com/software/the-test-test",
      repo: "https://github.com/asaha96/EnergyHacks2026",
    },
    category: "AI",
  },
  {
    id: 9,
    title: "Conduit",
    subtitle: "Wastewater Intelligence Platform",
    image: "/lovable-uploads/conduit-hero.png",
    imageAlt:
      "Conduit real-time wastewater treatment monitoring dashboard with 3D waste visualization",
    description:
      "Full-stack operations platform for wastewater treatment plants with real-time monitoring, AI copilot, semantic search, and immersive 3D waste visualization.",
    problem:
      "Plant operators juggle disconnected legacy systems and paper logs, missing the integrated tooling modern software teams take for granted.",
    impact:
      "Unifies monitoring, compliance, AI assistance, and field operations with semantic search across all historical plant data.",
    highlights: [
      "Built real-time dashboard with live KPI cards and animated sensor gauges for plant health.",
      "Added AI copilot with semantic search across logs, alerts, and work orders via vector embeddings.",
      "Created 3D waste visualization with procedural PBR textures and real-time YOLO debris classification.",
      "Deployed YOLOv8 edge inference on Vultr GPUs for 1080p video stream analysis.",
      "Shipped Expo React Native field app with offline-first architecture and LiDAR scanner.",
    ],
    metrics: ["Real-time monitoring", "Semantic search", "Edge ML inference"],
    tags: [
      "Next.js",
      "TypeScript",
      "React Three Fiber",
      "FastAPI",
      "YOLOv8",
      "Actian Cortex",
      "ElevenLabs",
      "Expo",
    ],
    links: {
      demo: "https://youtu.be/0Bd1VIuyFuI?si=tixjo3879lzGVPGJ",
      devpost: "https://devpost.com/software/conduit-8bhgt4",
    },
    category: "Systems",
  },
  {
    id: 10,
    title: "Orca",
    subtitle: "AI Agent Network for Emergency Response",
    image: "/lovable-uploads/orca-hero.png",
    imageAlt:
      "Orca dashboard with Mapbox building selection and 3D Gaussian splat fire simulation",
    description:
      "AI agent orchestration network that lets anyone simulate a natural disaster on any building on Earth using 3D Gaussian splat world models and multi-agent consensus analysis.",
    problem:
      "Firefighters can't practice on the real buildings where tragedies happen, making life-or-death decisions with incomplete information.",
    impact:
      "Generates AI-annotated 3D world models of any building with consensus-driven labels for severity, evacuation, and deployment.",
    highlights: [
      "Built world model pipeline from Street View imagery to AI-enhanced 3D Gaussian splat reconstructions.",
      "Deployed multi-agent orchestration with Llama Vision and GPT-5 Mini synthesizing consensus via Redis.",
      "Rendered interactive 3D scenes with real-time WebSocket-streamed agent annotations.",
      "Generated annotated world models with actionable labels for fire severity and evacuation routing.",
      "Integrated Solana incentive layer via OpenClaw for agent network participation.",
    ],
    metrics: [
      "Any building on Earth",
      "Multi-agent consensus",
      "3D Gaussian splats",
    ],
    tags: [
      "Next.js",
      "TypeScript",
      "React Three Fiber",
      "FastAPI",
      "Modal",
      "Redis",
      "Mapbox",
      "Solana",
      "Python",
    ],
    links: {
      demo: "https://youtu.be/OFuL2hlm1cc?si=Jut6wa40Qo-u3Mur",
      devpost:
        "https://devpost.com/software/orca-net?ref_content=my-projects-tab&ref_feature=my_projects",
    },
    category: "AI",
  },
  {
    id: 11,
    title: "Praxis",
    subtitle: "Personalized Surgical Rehearsal",
    image: "/lovable-uploads/praxis-hero.png",
    imageAlt:
      "Praxis 3D surgical simulation with hand-tracked interaction on patient-specific anatomy",
    description:
      "Surgical rehearsal platform that turns a patient's CT scan into a personalized 3D reconstruction, with hand-tracked simulation, AI narration, and risk analysis.",
    problem:
      "Over 10% of surgeries have errors from insufficient anatomical familiarity, and cadaver labs and high-fidelity simulators are increasingly inaccessible.",
    impact:
      "Lets surgeons rehearse procedures on their specific patient's 3D anatomy with AI narration and risk analysis.",
    highlights: [
      "Built CT-to-3D pipeline with marching cubes extraction and World Labs Gaussian splat generation.",
      "Implemented MediaPipe hand tracking for pointing, pinching, and tracing incisions without hardware.",
      "Added AI surgical assistant with Kimi K2 for risk analysis, narration, and post-session summaries.",
      "Rendered personalized simulations with annotated risk zones on the patient's actual anatomy.",
      "Supported both DICOM and NIfTI scan inputs with mesh and Gaussian splat outputs.",
    ],
    metrics: ["Patient-specific 3D", "Hand tracking", "AI surgical copilot"],
    tags: [
      "React",
      "TypeScript",
      "Three.js",
      "FastAPI",
      "Python",
      "MediaPipe",
      "Kimi K2",
      "World Labs",
    ],
    links: {
      demo: "https://youtu.be/NUmlmm_xXpI?si=g5_OCtOJH9ZOuPFI",
      devpost:
        "https://devpost.com/software/praxis-sjr8qf?ref_content=my-projects-tab&ref_feature=my_projects",
      repo: "https://github.com/asaha96/YHack2026",
    },
    category: "AI",
  },
];
