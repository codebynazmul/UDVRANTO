import {
  Code2,
  Smartphone,
  Cloud,
  Brain,
  Palette,
  ShieldCheck,
  LineChart,
  Boxes,
  Sparkles,
  Workflow,
  Rocket,
  Search,
  PenTool,
  Server,
  GitBranch,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
};

export const SITE = {
  name: "UDVRANTO",
  legalName: "UDVRANTO",
  tagline: "Crazy enough to build the impossible",
  email: "hello@udvranto.com",
  facebook: "https://www.facebook.com/profile.php?id=61576888220439",
  description:
    "UDVRANTO is a product-engineering studio crazy enough to build the impossible — we design, build and scale modern web, mobile, AI and cloud applications for ambitious teams who refuse to settle for the possible.",
  logoUrl: "/logos/udvranto-logo.png",
  logoSquareUrl: "/logos/udvranto-logo-square.png",
};

export const NAV_ITEMS: NavItem[] = [
  { label: "Services", href: "#services" },
  { label: "Industries", href: "#industries" },
  { label: "About", href: "#about" },
  { label: "Process", href: "#process" },
  { label: "Work", href: "#work" },
  { label: "Insights", href: "#insights" },
];

export type Service = {
  id: string;
  title: string;
  summary: string;
  description: string;
  icon: LucideIcon;
  bullets: string[];
};

export const SERVICES: Service[] = [
  {
    id: "web",
    title: "Web Application Development",
    summary:
      "Production-grade web apps built on Next.js, React, and modern edge runtimes.",
    description:
      "From idea to launch, we ship resilient web platforms engineered for performance, accessibility and scale. Our teams treat the codebase like a product — clean architecture, automated testing, CI/CD and observability baked in from day one.",
    icon: Code2,
    bullets: [
      "Next.js 16, React 19 & TypeScript",
      "Edge rendering & ISR for sub-second loads",
      "Stripe, Auth, Prisma & API integrations",
      "Lighthouse 95+ guaranteed",
    ],
  },
  {
    id: "mobile",
    title: "Mobile App Development",
    summary:
      "Cross-platform iOS & Android apps with React Native and Flutter.",
    description:
      "We design and ship mobile experiences that feel native on every device. Whether you need an MVP in eight weeks or a multi-region consumer app, our mobile practice blends design, engineering and analytics to deliver measurable outcomes.",
    icon: Smartphone,
    bullets: [
      "React Native & Flutter",
      "Offline-first architecture",
      "App Store & Play Store deployment",
      "Push notifications & analytics",
    ],
  },
  {
    id: "ai",
    title: "AI & Machine Learning",
    summary:
      "LLM apps, RAG pipelines and computer-vision systems that ship to production.",
    description:
      "We turn AI from a slide-deck promise into a measurable business outcome. From retrieval-augmented chatbots and agentic workflows to forecasting models and on-device inference, our AI engineers focus on reliability, cost and guardrails.",
    icon: Brain,
    bullets: [
      "LLM apps with RAG & agents",
      "Custom model fine-tuning",
      "Vector search & embeddings",
      "MLOps, evals & observability",
    ],
  },
  {
    id: "cloud",
    title: "Cloud & DevOps",
    summary:
      "AWS, GCP and Vercel infrastructure with security and cost baked in.",
    description:
      "We architect cloud platforms that don't wake you up at night. Infrastructure as code, autoscaling, observability and progressive delivery let your team ship multiple times a day with confidence and rollback safety.",
    icon: Cloud,
    bullets: [
      "AWS, GCP & Vercel architecture",
      "Terraform & Pulumi IaC",
      "Zero-downtime CI/CD pipelines",
      "Observability with Grafana & Sentry",
    ],
  },
  {
    id: "design",
    title: "Product & UI/UX Design",
    summary:
      "Design systems, prototyping and research that move metrics — not just pixels.",
    description:
      "Design is decision-making, not decoration. Our product designers partner with founders and product teams to define journeys, build design systems, and validate ideas with real users before a single line of code is written.",
    icon: Palette,
    bullets: [
      "Discovery, journey maps & research",
      "Design systems in Figma & Tailwind",
      "High-fidelity interactive prototypes",
      "Usability testing & analytics",
    ],
  },
  {
    id: "qa",
    title: "QA, Security & Support",
    summary:
      "Continuous testing, audits and 24/7 monitoring so you can ship without fear.",
    description:
      "Quality is a feature. We embed QA and security engineers into every sprint — running automated tests, OWASP-aligned audits, load tests and proactive monitoring so production stays calm and your customers stay happy.",
    icon: ShieldCheck,
    bullets: [
      "Automated E2E & unit testing",
      "OWASP & penetration testing",
      "Performance & load testing",
      "24/7 monitoring & on-call support",
    ],
  },
];

export type Industry = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

export const INDUSTRIES: Industry[] = [
  {
    id: "fintech",
    title: "FinTech & Banking",
    description:
      "Compliant payments, digital wallets, lending platforms and trading dashboards engineered to pass SOC 2 and PCI audits.",
    icon: LineChart,
  },
  {
    id: "health",
    title: "Healthcare & Life Sciences",
    description:
      "HIPAA-ready telehealth, EHR integrations, clinical dashboards and patient apps that clinicians actually enjoy using.",
    icon: ShieldCheck,
  },
  {
    id: "retail",
    title: "Retail & E-commerce",
    description:
      "Headless storefronts on Next.js, omnichannel inventory, AI-powered search and checkout flows that lift conversion.",
    icon: Boxes,
  },
  {
    id: "saas",
    title: "SaaS & Platforms",
    description:
      "Multi-tenant B2B platforms with metered billing, role-based access and analytics that scale to millions of rows.",
    icon: Workflow,
  },
  {
    id: "education",
    title: "Education & EdTech",
    description:
      "LMS platforms, live classrooms, AI tutors and adaptive learning engines that work for students at every scale.",
    icon: Sparkles,
  },
  {
    id: "logistics",
    title: "Logistics & Mobility",
    description:
      "Real-time fleet tracking, route optimisation, warehouse management and field-service apps with offline sync.",
    icon: Rocket,
  },
];

export type Stat = {
  value: string;
  label: string;
  description: string;
};

export const STATS: Stat[] = [
  {
    value: "120+",
    label: "Products shipped",
    description:
      "From MVPs to enterprise platforms running in production across 18 countries.",
  },
  {
    value: "8 yrs",
    label: "Average team experience",
    description:
      "Senior engineers and designers with backgrounds at product-led startups and global firms.",
  },
  {
    value: "40+",
    label: "Active engineers",
    description:
      "A bench of vetted specialists in web, mobile, AI, cloud and product design.",
  },
  {
    value: "98%",
    label: "Client retention",
    description:
      "Most of our clients come back for their next product — and bring their friends along.",
  },
];

export type ProcessStep = {
  id: string;
  step: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

export const PROCESS_STEPS: ProcessStep[] = [
  {
    id: "discover",
    step: "01",
    title: "Discovery & Strategy",
    description:
      "We start by understanding the problem, not the spec. Workshops, user research and technical discovery define the smallest valuable slice — the foundation that de-risks everything that follows.",
    icon: Search,
  },
  {
    id: "design",
    step: "02",
    title: "Design & Prototyping",
    description:
      "Information architecture, journeys and high-fidelity prototypes are validated with real users before code. Design systems built here become the single source of truth for engineering.",
    icon: PenTool,
  },
  {
    id: "build",
    step: "03",
    title: "Engineering & Iteration",
    description:
      "Two-week sprints, demoable increments, and a clean trunk-based Git history. Automated tests, code reviews and progressive deploys keep quality high while we move fast.",
    icon: Code2,
  },
  {
    id: "launch",
    step: "04",
    title: "Launch & Scale",
    description:
      "We ship to production early — behind feature flags, dark launches and progressive rollouts — so the first real customer experiences the same product the team has been polishing.",
    icon: Rocket,
  },
  {
    id: "support",
    step: "05",
    title: "Support & Evolution",
    description:
      "Software is never done. We monitor, measure, and iterate based on real usage — adding capabilities, optimising costs and scaling the platform as the business grows.",
    icon: Server,
  },
];

export type CaseStudy = {
  id: string;
  client: string;
  industry: string;
  title: string;
  summary: string;
  tags: string[];
  metric: { value: string; label: string };
  accent: "purple" | "blue" | "teal";
};

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: "fintech-wallet",
    client: "Stealth FinTech",
    industry: "FinTech",
    title: "A digital wallet that onboarded 80K users in 90 days",
    summary:
      "We architected a PCI-DSS-ready wallet with KYC, instant transfers and a merchant dashboard — shipped from zero to public launch in twelve weeks.",
    tags: ["Next.js", "Stripe", "Postgres", "AWS"],
    metric: { value: "80K", label: "Users in 90 days" },
    accent: "purple",
  },
  {
    id: "health-telemed",
    client: "Regional Hospital Network",
    industry: "Healthcare",
    title: "Telehealth platform that cut appointment wait times by 62%",
    summary:
      "A HIPAA-aligned telehealth experience with EHR integration, video consultations, e-prescriptions and a patient mobile app for both iOS and Android.",
    tags: ["React Native", "WebRTC", "FHIR", "GCP"],
    metric: { value: "62%", label: "Wait time reduction" },
    accent: "blue",
  },
  {
    id: "retail-headless",
    client: "DTC Fashion Brand",
    industry: "E-commerce",
    title: "Headless storefront that grew conversion by 38%",
    summary:
      "A composable commerce stack on Next.js with personalised search, AI recommendations and an admin that lets merchandisers ship campaigns in minutes.",
    tags: ["Next.js", "Shopify", "Algolia", "Vercel"],
    metric: { value: "+38%", label: "Conversion uplift" },
    accent: "teal",
  },
  {
    id: "saas-platform",
    client: "B2B Analytics Startup",
    industry: "SaaS",
    title: "Multi-tenant analytics platform from MVP to 1.2M events/day",
    summary:
      "We owned the full stack — ingestion pipeline, multi-tenant dashboard, billing and SOC 2 readiness — taking the founders from seed round to Series A in fourteen months.",
    tags: ["TypeScript", "ClickHouse", "Kubernetes", "Stripe"],
    metric: { value: "1.2M", label: "Events per day" },
    accent: "purple",
  },
];

export type Insight = {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  readTime: string;
  date: string;
};

export const INSIGHTS: Insight[] = [
  {
    id: "nextjs-16",
    title: "Shipping to the edge: what we learned migrating to Next.js 16",
    category: "Engineering",
    excerpt:
      "A field report from migrating a multi-tenant SaaS to Next.js 16 — PPR, the new caching model, and the gotchas nobody warned us about.",
    readTime: "8 min read",
    date: "2026-09-12",
  },
  {
    id: "rag-production",
    title: "Taking RAG from demo to production: evals, cost and guardrails",
    category: "AI Engineering",
    excerpt:
      "Retrieval-augmented chatbots fail in production for the same few reasons. Here is the playbook we use to make them trustworthy enough for real customers.",
    readTime: "11 min read",
    date: "2026-08-28",
  },
  {
    id: "design-systems",
    title: "Design systems that survive contact with engineering",
    category: "Design",
    excerpt:
      "Most design systems die quietly inside Figma. We share the operating model that keeps ours alive — and useful — across product, brand and marketing.",
    readTime: "6 min read",
    date: "2026-08-05",
  },
];

export const TECH_STACK: string[] = [
  "Next.js",
  "React",
  "TypeScript",
  "React Native",
  "Flutter",
  "Node.js",
  "Python",
  "Go",
  "PostgreSQL",
  "Redis",
  "Prisma",
  "GraphQL",
  "AWS",
  "Google Cloud",
  "Vercel",
  "Kubernetes",
  "Terraform",
  "OpenAI",
  "LangChain",
  "Pinecone",
  "Stripe",
  "Figma",
];

export type Testimonial = {
  quote: string;
  name: string;
  title: string;
  company: string;
};

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "UDVRANTO felt less like a vendor and more like our own senior engineering team. They shipped our MVP in eight weeks and stayed with us through Series A.",
    name: "Daniel Rahman",
    title: "Founder & CEO",
    company: "Stealth FinTech",
  },
  {
    quote:
      "The attention to detail — from architecture to accessibility — was outstanding. Our conversion went up 38% in the quarter after launch, and the codebase is still a joy to maintain.",
    name: "Priya Nair",
    title: "VP Product",
    company: "DTC Fashion Brand",
  },
  {
    quote:
      "We had tried two agencies before. UDVRANTO was the first team that actually pushed back on our roadmap and helped us ship the right product, not just the requested one.",
    name: "Marcus Lindqvist",
    title: "CTO",
    company: "B2B Analytics Startup",
  },
];

export type FooterColumn = {
  title: string;
  links: NavItem[];
};

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: "Services",
    links: [
      { label: "Web Development", href: "#services" },
      { label: "Mobile Apps", href: "#services" },
      { label: "AI & Machine Learning", href: "#services" },
      { label: "Cloud & DevOps", href: "#services" },
      { label: "Product Design", href: "#services" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#about" },
      { label: "Our Work", href: "#work" },
      { label: "Process", href: "#process" },
      { label: "Insights", href: "#insights" },
      { label: "Contact", href: "#contact" },
    ],
  },
  {
    title: "Industries",
    links: [
      { label: "FinTech", href: "#industries" },
      { label: "Healthcare", href: "#industries" },
      { label: "E-commerce", href: "#industries" },
      { label: "SaaS", href: "#industries" },
      { label: "Education", href: "#industries" },
    ],
  },
];
