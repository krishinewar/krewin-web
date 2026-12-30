export type Squad = {
  slug: string;
  name: string;
  tagline: string;
  location: string;
  members: { name: string; role: string; initials: string }[];
  synergy: number;
  sprintPrice: number;
  duration: string;
  proof: string[];
  stack: string[];
  availability: "Immediate" | "Full-Time Sprint" | "Part-Time";
  completedSprints: number;
  responseTime: string;
};

export type SoloBuilder = {
  name: string;
  role: string;
  location: string;
  score: number;
  hourlyRate: number;
  initials: string;
  stack: string[];
};

export type OpenGig = {
  title: string;
  company: string;
  budget: number;
  duration: string;
  skills: string[];
};

export const squads: Squad[] = [
  {
    slug: "nullpointers",
    name: "NullPointers",
    tagline: "AI SaaS MVPs shipped from idea to production.",
    location: "Bengaluru · IST",
    members: [
      { name: "Aarav Shah", role: "Full-Stack", initials: "AS" },
      { name: "Riya Kapoor", role: "UI/UX", initials: "RK" },
      { name: "Kabir Iyer", role: "AI/ML", initials: "KI" },
    ],
    synergy: 96,
    sprintPrice: 45000,
    duration: "2 weeks",
    proof: ["SIH 2026 Finalist", "Shipped 4 SaaS products"],
    stack: ["Next.js", "Supabase", "OpenAI"],
    availability: "Immediate",
    completedSprints: 18,
    responseTime: "< 15 mins",
  },
  {
    slug: "shipyard",
    name: "Shipyard",
    tagline: "Production-grade fintech and commerce platforms.",
    location: "Mumbai · IST",
    members: [
      { name: "Neha Rao", role: "Backend", initials: "NR" },
      { name: "Dev Patel", role: "Frontend", initials: "DP" },
      { name: "Tara Menon", role: "DevOps", initials: "TM" },
    ],
    synergy: 94,
    sprintPrice: 60000,
    duration: "3 weeks",
    proof: ["YC Alumni", "12 live deployments"],
    stack: ["Node.js", "PostgreSQL", "AWS"],
    availability: "Full-Time Sprint",
    completedSprints: 14,
    responseTime: "< 30 mins",
  },
  {
    slug: "pixelpushers",
    name: "PixelPushers",
    tagline: "Polished web experiences for ambitious startups.",
    location: "Pune · IST",
    members: [
      { name: "Ishaan Bose", role: "UI/UX", initials: "IB" },
      { name: "Maya Sinha", role: "Frontend", initials: "MS" },
      { name: "Ojas Gupta", role: "Motion", initials: "OG" },
    ],
    synergy: 92,
    sprintPrice: 38000,
    duration: "2 weeks",
    proof: ["Smart India Hackathon", "Open-source maintainers"],
    stack: ["React", "Framer", "Figma"],
    availability: "Part-Time",
    completedSprints: 11,
    responseTime: "< 20 mins",
  },
  {
    slug: "tensortribe",
    name: "TensorTribe",
    tagline: "AI agents, RAG systems and intelligent workflows.",
    location: "Hyderabad · IST",
    members: [
      { name: "Ananya Rao", role: "AI/ML", initials: "AR" },
      { name: "Rohan Das", role: "Backend", initials: "RD" },
      { name: "Zoya Khan", role: "Frontend", initials: "ZK" },
    ],
    synergy: 95,
    sprintPrice: 72000,
    duration: "3 weeks",
    proof: ["OpenAI hackathon winners", "18k GitHub stars"],
    stack: ["Python", "LangChain", "FastAPI"],
    availability: "Immediate",
    completedSprints: 22,
    responseTime: "< 10 mins",
  },
  {
    slug: "cloudcrew",
    name: "CloudCrew",
    tagline: "Fast, observable infrastructure for growing products.",
    location: "Chennai · IST",
    members: [
      { name: "Siddharth Nair", role: "DevOps", initials: "SN" },
      { name: "Pooja Jain", role: "Backend", initials: "PJ" },
      { name: "Varun Mehta", role: "Platform", initials: "VM" },
    ],
    synergy: 91,
    sprintPrice: 55000,
    duration: "2 weeks",
    proof: ["AWS Community Builder", "Zero-downtime migrations"],
    stack: ["Docker", "Kubernetes", "Terraform"],
    availability: "Full-Time Sprint",
    completedSprints: 9,
    responseTime: "< 25 mins",
  },
  {
    slug: "buildmates",
    name: "BuildMates",
    tagline: "Cross-platform mobile apps built together.",
    location: "Delhi NCR · IST",
    members: [
      { name: "Aditya Verma", role: "Flutter", initials: "AV" },
      { name: "Kavya Mishra", role: "Backend", initials: "KM" },
      { name: "Nikhil Arora", role: "UI/UX", initials: "NA" },
    ],
    synergy: 93,
    sprintPrice: 52000,
    duration: "3 weeks",
    proof: ["Devfolio finalists", "App Store launches"],
    stack: ["Flutter", "Firebase", "Supabase"],
    availability: "Immediate",
    completedSprints: 16,
    responseTime: "< 15 mins",
  },
];

export const soloBuilders: SoloBuilder[] = [
  { name: "Priya Nair", role: "Senior Full-Stack Engineer", location: "Bengaluru", score: 97, hourlyRate: 1200, initials: "PN", stack: ["Next.js", "Node", "PostgreSQL"] },
  { name: "Arjun Kulkarni", role: "AI/LLM Engineer", location: "Pune", score: 95, hourlyRate: 1500, initials: "AK", stack: ["Python", "LangChain", "AWS"] },
  { name: "Sneha Reddy", role: "Product UI/UX Designer", location: "Hyderabad", score: 94, hourlyRate: 900, initials: "SR", stack: ["Figma", "React", "Design Systems"] },
  { name: "Mohit Sharma", role: "Backend & DevOps Engineer", location: "Delhi NCR", score: 93, hourlyRate: 1100, initials: "MS", stack: ["Go", "PostgreSQL", "Kubernetes"] },
  { name: "Fatima Siddiqui", role: "Mobile App Engineer", location: "Mumbai", score: 92, hourlyRate: 950, initials: "FS", stack: ["Flutter", "Firebase", "React Native"] },
  { name: "Vikram Joshi", role: "Frontend Engineer", location: "Jaipur", score: 91, hourlyRate: 850, initials: "VJ", stack: ["React", "TypeScript", "Motion"] },
  { name: "Meera Iyer", role: "Data & ML Engineer", location: "Chennai", score: 96, hourlyRate: 1400, initials: "MI", stack: ["Python", "PyTorch", "SQL"] },
  { name: "Rahul Banerjee", role: "Full-Stack Engineer", location: "Kolkata", score: 89, hourlyRate: 750, initials: "RB", stack: ["Svelte", "Supabase", "Stripe"] },
];

export const openGigs: OpenGig[] = [
  { title: "Build an AI document assistant", company: "Stealth SaaS", budget: 85000, duration: "4 weeks", skills: ["Next.js", "RAG", "PostgreSQL"] },
  { title: "Launch a D2C commerce storefront", company: "Tandem Labs", budget: 42000, duration: "2 weeks", skills: ["React", "Shopify", "Design"] },
  { title: "Automate logistics operations", company: "Freightly", budget: 65000, duration: "3 weeks", skills: ["Python", "FastAPI", "AWS"] },
  { title: "Ship a Flutter field-service app", company: "Workdesk India", budget: 58000, duration: "3 weeks", skills: ["Flutter", "Firebase", "Maps"] },
  { title: "Create a founder analytics dashboard", company: "VentureDesk", budget: 35000, duration: "10 days", skills: ["TypeScript", "Supabase", "Charts"] },
];

