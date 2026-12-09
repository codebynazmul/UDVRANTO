export type RecruitmentStatus = "ACTIVELY_HIRING" | "TALENT_POOL" | "CLOSED";

export type PipelineStatus =
  | "APPLICATION_RECEIVED"
  | "HR_SCREENING"
  | "SHORTLISTED"
  | "TECHNICAL_ASSESSMENT"
  | "DEPARTMENT_LEAD_INTERVIEW"
  | "FOUNDER_REVIEW"
  | "OFFER_EXTENDED"
  | "HIRED"
  | "REJECTED"
  | "TALENT_POOL";

export type AdminRole = "FOUNDER" | "HR_ADMIN" | "DEPARTMENT_LEAD";

export type ProposedPhaseId = "PHASE_1" | "PHASE_2" | "PHASE_3";

export interface SeedDepartment {
  code: string;
  slug: string;
  name: string;
  description: string;
  iconName: string;
  sortOrder: number;
}

export interface SeedJobPosition {
  roleNumber: number;
  slug: string;
  title: string;
  departmentSlug: string;
  recruitmentStatus: RecruitmentStatus;
  approvedVacancies: number;
  proposedPhase: ProposedPhaseId | null;
  proposedVacancies: number;
  sharedVacancyGroup: string | null;
  employmentType: string | null;
  experienceLevel: string | null;
  workArrangement: string | null;
  applicationDeadline: string | null;
  shortDescription: string;
  overview: string;
  expectedContribution: string;
  experienceRequirements: string;
  skillTags: string[];
  toolsAndTech: string[];
  responsibilities: string[];
  technicalSkills: string[];
  preferredQualifications: string[];
  customScreeningQuestions: string[];
  isPublished: boolean;
}

export const PIPELINE_STAGES: {
  id: PipelineStatus;
  label: string;
  step: number;
  description: string;
}[] = [
  {
    id: "APPLICATION_RECEIVED",
    label: "Application Received",
    step: 1,
    description: "Initial application logged and awaiting HR review.",
  },
  {
    id: "HR_SCREENING",
    label: "HR Screening",
    step: 2,
    description: "Reviewing completeness, portfolio links, and alignment.",
  },
  {
    id: "SHORTLISTED",
    label: "Shortlisted",
    step: 3,
    description: "Selected to advance into technical evaluation.",
  },
  {
    id: "TECHNICAL_ASSESSMENT",
    label: "Technical Assessment",
    step: 4,
    description: "Role-specific practical task or architecture evaluation.",
  },
  {
    id: "DEPARTMENT_LEAD_INTERVIEW",
    label: "Department Lead Interview",
    step: 5,
    description: "In-depth technical and domain discussion with department lead.",
  },
  {
    id: "FOUNDER_REVIEW",
    label: "Founder Review",
    step: 6,
    description: "Final alignment review on vision, ownership, and product fit.",
  },
  {
    id: "OFFER_EXTENDED",
    label: "Offer Extended",
    step: 7,
    description: "Formal offer issued and awaiting candidate confirmation.",
  },
  {
    id: "HIRED",
    label: "Hired",
    step: 8,
    description: "Candidate accepted offer and entered onboarding.",
  },
  {
    id: "REJECTED",
    label: "Rejected",
    step: 9,
    description: "Application concluded for the current cycle.",
  },
  {
    id: "TALENT_POOL",
    label: "Talent Pool",
    step: 10,
    description: "Retained with candidate consent for upcoming studio openings.",
  },
];

export const DEFAULT_SCREENING_QUESTIONS: {
  id: string;
  prompt: string;
  isRequired: boolean;
}[] = [
  {
    id: "sq-why-udvranto",
    prompt: "Why do you want to join UDVRANTO?",
    isRequired: true,
  },
  {
    id: "sq-relevant-skills",
    prompt: "What relevant skills can you contribute?",
    isRequired: true,
  },
  {
    id: "sq-completed-project",
    prompt: "Describe one project you have completed.",
    isRequired: true,
  },
  {
    id: "sq-weekly-hours",
    prompt: "How many hours per week can you commit?",
    isRequired: true,
  },
];

export const PROPOSED_RECRUITMENT_PHASES: {
  id: ProposedPhaseId;
  title: string;
  subtitle: string;
  totalVacancies: number;
  items: {
    label: string;
    slugs: string[];
    vacancies: number;
    isShared?: boolean;
  }[];
}[] = [
  {
    id: "PHASE_1",
    title: "Phase 1 — Immediate Recruitment",
    subtitle: "Core product design, mobile/browser game development, and media production.",
    totalVacancies: 4,
    items: [
      { label: "UI/UX Designer", slugs: ["ui-ux-designer"], vacancies: 1 },
      { label: "Unity Game Developer", slugs: ["unity-game-developer"], vacancies: 1 },
      { label: "HTML5 Game Developer", slugs: ["html5-game-developer"], vacancies: 1 },
      { label: "Video Editor", slugs: ["video-editor"], vacancies: 1 },
    ],
  },
  {
    id: "PHASE_2",
    title: "Phase 2 — Technical Expansion",
    subtitle: "Software engineering capacity and proprietary AI agent development.",
    totalVacancies: 4,
    items: [
      { label: "Junior Software Developer", slugs: ["junior-software-developer"], vacancies: 2 },
      { label: "Full-Stack Developer", slugs: ["full-stack-developer"], vacancies: 1 },
      {
        label: "AI/ML Engineer or AI Agent Developer",
        slugs: ["ai-ml-engineer", "ai-agent-developer"],
        vacancies: 1,
        isShared: true,
      },
    ],
  },
  {
    id: "PHASE_3",
    title: "Phase 3 — Commercial Expansion",
    subtitle: "Brand visual identity, store optimization, and organic search discoverability.",
    totalVacancies: 2,
    items: [
      { label: "Graphic Designer", slugs: ["graphic-designer"], vacancies: 1 },
      { label: "ASO & SEO Specialist", slugs: ["aso-seo-specialist"], vacancies: 1 },
    ],
  },
];

export const SEED_DEPARTMENTS: SeedDepartment[] = [
  {
    code: "01",
    slug: "research-and-development",
    name: "Research & Development",
    description:
      "Transform ideas into actionable technology solutions through research, feasibility analysis, requirements engineering and system architecture.",
    iconName: "Compass",
    sortOrder: 1,
  },
  {
    code: "02",
    slug: "software-engineering",
    name: "Software Engineering",
    description:
      "Build scalable, reliable and innovative software products, mobile applications and web platforms.",
    iconName: "Code2",
    sortOrder: 2,
  },
  {
    code: "03",
    slug: "ai-and-machine-learning",
    name: "Artificial Intelligence & Machine Learning",
    description:
      "Develop intelligent applications, proprietary AI agents, automation systems and next-generation AI-powered products.",
    iconName: "Brain",
    sortOrder: 3,
  },
  {
    code: "04",
    slug: "game-development",
    name: "Game Development",
    description:
      "Create engaging mobile games, immersive interactive experiences and browser-based games for UDVRANTO and GameKhelbo.",
    iconName: "Gamepad2",
    sortOrder: 4,
  },
  {
    code: "05",
    slug: "product-design-and-ux",
    name: "Product Design & User Experience",
    description:
      "Design distinctive, intuitive and visually compelling digital experiences for our applications, games and platforms.",
    iconName: "Palette",
    sortOrder: 5,
  },
  {
    code: "06",
    slug: "software-quality-assurance",
    name: "Software Quality Assurance",
    description:
      "Ensure our software meets high standards of reliability, usability, performance and functionality before reaching global users.",
    iconName: "ShieldCheck",
    sortOrder: 6,
  },
  {
    code: "07",
    slug: "media-marketing-and-growth",
    name: "Media, Marketing & Growth",
    description:
      "Build our digital identity, create engaging content, grow our audiences and support the commercial success of our products.",
    iconName: "Megaphone",
    sortOrder: 7,
  },
];

export const SEED_JOB_POSITIONS: SeedJobPosition[] = [
  // =========================================================
  // Department 01: Research & Development (Roles 1–5)
  // =========================================================
  {
    roleNumber: 1,
    slug: "product-researcher",
    title: "Product Researcher",
    departmentSlug: "research-and-development",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: null,
    proposedVacancies: 0,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Investigate emerging product concepts, evaluate technical and market feasibility, and author structured product proposals for Android apps, games, and AI tools.",
    overview:
      "As a Product Researcher at UDVRANTO Studio, you sit at the earliest stage of our product lifecycle—evaluating whether a new Android utility, browser game on GameKhelbo, or proprietary AI workflow solves a real user problem before engineering begins.",
    expectedContribution:
      "Deliver clear, evidence-backed feasibility studies and structured product proposals that guide what UDVRANTO builds next and prevent wasted engineering cycles.",
    experienceRequirements:
      "Demonstrated experience conducting product discovery, competitive tear-downs, or structured user research for digital products, software tools, or mobile applications.",
    skillTags: [
      "Product Discovery",
      "Feasibility Analysis",
      "User Research",
      "Proposal Writing",
      "Competitive Intelligence",
    ],
    toolsAndTech: [
      "Notion",
      "Figma FigJam",
      "Google Play Console Research",
      "Spreadsheet Modeling",
      "Markdown / Technical Docs",
    ],
    responsibilities: [
      "Conduct structured market and competitor research across mobile apps, browser gaming, and AI utilities.",
      "Perform product feasibility analysis in collaboration with software, game, and AI engineers.",
      "Identify core user requirements, pain points, and minimum viable product boundaries.",
      "Maintain organized research documentation, benchmark matrices, and user journey hypotheses.",
      "Prepare clear product proposals ready for founder and architecture review.",
    ],
    technicalSkills: [
      "Market and competitor research",
      "Product feasibility analysis",
      "User requirement identification",
      "Research documentation",
      "Product proposal preparation",
      "Basic understanding of software development",
    ],
    preferredQualifications: [
      "Experience researching mobile app ecosystems (Google Play) or web gaming platforms.",
      "Ability to synthesize qualitative user feedback and quantitative usage trends into actionable insights.",
      "Familiarity with wireframing or conceptual flow diagramming.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },
  {
    roleNumber: 2,
    slug: "market-research-analyst",
    title: "Market Research Analyst",
    departmentSlug: "research-and-development",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: null,
    proposedVacancies: 0,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Analyze mobile application categories, gaming audience trends, and digital product demand to inform studio positioning and product roadmaps.",
    overview:
      "The Market Research Analyst examines global demand patterns across Google Play categories, browser gaming communities on GameKhelbo, and emerging AI software segments to help UDVRANTO position its product portfolio effectively.",
    expectedContribution:
      "Provide data-informed market sizing, category gap assessments, and audience segmentation reports that support product approval and go-to-market planning.",
    experienceRequirements:
      "Background in market analysis, app store intelligence, digital product analytics, or technology sector research.",
    skillTags: [
      "Market Analysis",
      "App Store Intelligence",
      "Audience Segmentation",
      "Trend Forecasting",
      "Data Synthesis",
    ],
    toolsAndTech: [
      "Google Trends",
      "App Store / Play Store Analytics",
      "Excel / Google Sheets",
      "Data Visualization Tools",
      "Research Databases",
    ],
    responsibilities: [
      "Track category growth, user acquisition trends, and retention benchmarks across Android apps and casual games.",
      "Evaluate competitor feature sets, monetization models, and user sentiment in target verticals.",
      "Compile concise market briefs and opportunity assessments for new studio initiatives.",
      "Collaborate with the Media, Marketing & Growth team to align product positioning with audience demand.",
      "Monitor shifts in mobile platform policies and user behavior across target geographies.",
    ],
    technicalSkills: [
      "Quantitative and qualitative market analysis",
      "Competitive landscape mapping",
      "App ecosystem and category benchmarking",
      "Survey design and user feedback analysis",
      "Structured analytical reporting",
      "Data interpretation and spreadsheet proficiency",
    ],
    preferredQualifications: [
      "Prior experience analyzing mobile utility apps, wallpaper/personalization apps, or casual games.",
      "Familiarity with ASO/SEO keyword demand research.",
      "Strong written communication for executive summaries.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },
  {
    roleNumber: 3,
    slug: "software-requirements-engineer",
    title: "Software Requirements Engineer",
    departmentSlug: "research-and-development",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: null,
    proposedVacancies: 0,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Author formal Software Requirements Specifications (SRS), acceptance criteria, and functional workflows that bridge product approval and engineering.",
    overview:
      "At UDVRANTO Studio, every approved proposal passes through rigorous SRS documentation before system architecture and coding begin. As a Software Requirements Engineer, you translate approved product concepts into unambiguous functional and non-functional specifications.",
    expectedContribution:
      "Eliminate ambiguity for developers, designers, and QA engineers by producing thorough, testable SRS documents and traceability matrices across our apps and platforms.",
    experienceRequirements:
      "Experience writing formal software requirements, user stories, functional specifications, or IEEE-style SRS documentation for web, mobile, or AI systems.",
    skillTags: [
      "SRS Documentation",
      "Requirements Engineering",
      "Use Case Modeling",
      "Acceptance Criteria",
      "UML & Flowcharts",
    ],
    toolsAndTech: [
      "UML / Mermaid.js",
      "Notion / Confluence",
      "Figma",
      "Git / Markdown",
      "Issue Tracking Systems",
    ],
    responsibilities: [
      "Elicit, analyze, and document functional and non-functional requirements for approved studio products.",
      "Author comprehensive Software Requirements Specifications (SRS) with clear edge-case coverage.",
      "Define user stories, state transitions, API contracts, and testable acceptance criteria.",
      "Work closely with System Analysts, UI/UX Designers, and SQA Engineers to validate requirement completeness.",
      "Manage requirement revisions and maintain traceability throughout the development lifecycle.",
    ],
    technicalSkills: [
      "Software Requirements Specification (SRS) authoring",
      "Functional and non-functional requirement specification",
      "Use-case, sequence, and state-machine diagramming",
      "Acceptance criteria and edge-case definition",
      "Requirement traceability and change management",
      "Cross-functional technical communication",
    ],
    preferredQualifications: [
      "Academic or practical background in Software Engineering or Computer Science.",
      "Experience specifying requirements for Android applications or real-time networked features.",
      "Familiarity with QA test plan alignment.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },
  {
    roleNumber: 4,
    slug: "software-system-analyst",
    title: "Software System Analyst",
    departmentSlug: "research-and-development",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: null,
    proposedVacancies: 0,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Design system architectures, data flows, and component interfaces that turn SRS documentation into resilient engineering blueprints.",
    overview:
      "The Software System Analyst bridges requirements engineering and software implementation—evaluating system constraints, data schemas, integration boundaries, and performance trade-offs across UDVRANTO's web, Android, and AI platforms.",
    expectedContribution:
      "Produce clear architectural diagrams, data models, and subsystem specifications that enable our engineering teams to build reliable, maintainable software.",
    experienceRequirements:
      "Practical experience in system analysis, database schema design, API contract specification, or software architecture modeling.",
    skillTags: [
      "System Architecture",
      "Data Modeling",
      "API Design",
      "Technical Specification",
      "Performance Analysis",
    ],
    toolsAndTech: [
      "ERD & Architecture Diagrams",
      "REST / WebSocket Specs",
      "SQL & NoSQL Modeling",
      "Git",
      "Mermaid / Draw.io",
    ],
    responsibilities: [
      "Translate SRS documents into modular system architecture diagrams and component specifications.",
      "Design relational and document database schemas, API payloads, and synchronization protocols.",
      "Analyze system bottlenecks, security boundaries, and failure recovery paths prior to implementation.",
      "Collaborate with Frontend, Backend, Android, and AI engineers to review technical feasibility.",
      "Document integration workflows and technical standards for long-term maintainability.",
    ],
    technicalSkills: [
      "System architecture and component modeling",
      "Database schema design and data-flow mapping",
      "API contract and protocol specification",
      "Non-functional analysis (latency, security, scalability)",
      "Technical documentation and diagramming",
      "Full-stack software lifecycle understanding",
    ],
    preferredQualifications: [
      "Hands-on coding background in TypeScript, Kotlin, or Python.",
      "Understanding of local-network synchronization, mobile offline state, or cloud deployment.",
      "Experience reviewing security and privacy constraints in consumer applications.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },
  {
    roleNumber: 5,
    slug: "rnd-software-engineer",
    title: "R&D Software Engineer",
    departmentSlug: "research-and-development",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: null,
    proposedVacancies: 0,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Build rapid technical prototypes, proof-of-concept algorithms, and experimental systems to validate high-risk engineering ideas.",
    overview:
      "Whether synchronizing audio playback across phones over local Wi-Fi in SyncMusic or testing novel AI agent execution loops, our R&D Software Engineers build working proofs of concept to validate what is technically possible.",
    expectedContribution:
      "De-risk ambitious product ideas early by building fast, measurable prototypes and benchmarking technical approaches before full production development.",
    experienceRequirements:
      "Strong programming fundamentals and a track record of prototyping experimental software, networking protocols, media pipelines, or applied AI tools.",
    skillTags: [
      "Rapid Prototyping",
      "Algorithm Design",
      "Systems Programming",
      "Proof of Concept",
      "Technical Benchmarking",
    ],
    toolsAndTech: [
      "TypeScript / Node.js",
      "Python",
      "Kotlin / Android SDK",
      "WebSockets / UDP / WebRTC",
      "Git",
    ],
    responsibilities: [
      "Build working proof-of-concept prototypes for new Android, web, game, and AI product proposals.",
      "Experiment with networking protocols, audio/media synchronization, and low-latency architectures.",
      "Benchmark candidate libraries, SDKs, and algorithms for performance, memory, and battery impact.",
      "Document technical findings, trade-offs, and recommended architectures for the core engineering team.",
      "Collaborate directly with Product Researchers and System Analysts during the discovery phase.",
    ],
    technicalSkills: [
      "Rapid software prototyping across multiple languages",
      "Algorithmic problem solving and performance profiling",
      "Network programming and real-time synchronization fundamentals",
      "SDK evaluation and experimental integration",
      "Technical feasibility reporting",
      "Clean, reproducible prototype code",
    ],
    preferredQualifications: [
      "Experience with Android low-level APIs, audio/media frameworks, or real-time multiplayer networking.",
      "Curiosity for exploring unfamiliar technical domains quickly.",
      "Portfolio of experimental side projects, open-source tools, or technical prototypes.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },

  // =========================================================
  // Department 02: Software Engineering (Roles 6–11)
  // =========================================================
  {
    roleNumber: 6,
    slug: "junior-software-developer",
    title: "Junior Software Developer",
    departmentSlug: "software-engineering",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: "PHASE_2",
    proposedVacancies: 2,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Write clean, well-tested application code across our web and mobile products while growing within a structured engineering workflow.",
    overview:
      "As a Junior Software Developer at UDVRANTO Studio, you will contribute directly to real production codebases—implementing features from SRS documents, fixing bugs surfaced during SQA testing, and learning modern full-stack and mobile engineering practices.",
    expectedContribution:
      "Deliver reliable feature implementations, unit tests, and UI/API enhancements while collaborating closely with senior developers and QA engineers.",
    experienceRequirements:
      "Solid foundation in computer science fundamentals, data structures, and practical project experience in TypeScript/JavaScript, Python, or Kotlin/Java.",
    skillTags: [
      "TypeScript",
      "JavaScript",
      "React / Next.js",
      "Git",
      "Problem Solving",
    ],
    toolsAndTech: [
      "TypeScript",
      "React & Next.js",
      "Node.js",
      "Git & GitHub",
      "Tailwind CSS",
    ],
    responsibilities: [
      "Implement well-structured UI components, API endpoints, and application modules from technical specifications.",
      "Write and maintain unit and integration tests to verify feature behavior.",
      "Participate in code reviews, sprint demos, and technical discussions.",
      "Diagnose and resolve defects identified during SQA testing and closed testing cycles.",
      "Maintain clear code documentation and adhere to studio security and coding standards.",
    ],
    technicalSkills: [
      "JavaScript or TypeScript programming fundamentals",
      "Modern web or mobile application development basics",
      "RESTful API consumption and JSON data handling",
      "Version control with Git and collaborative branching workflows",
      "Debugging and root-cause analysis",
      "Understanding of data structures and object-oriented/functional programming",
    ],
    preferredQualifications: [
      "Completed personal, academic, or open-source software projects demonstrating end-to-end execution.",
      "Familiarity with React, Next.js, or Android development.",
      "Strong eagerness to learn and receive constructive code review feedback.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },
  {
    roleNumber: 7,
    slug: "full-stack-developer",
    title: "Full-Stack Developer",
    departmentSlug: "software-engineering",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: "PHASE_2",
    proposedVacancies: 1,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Architect and ship end-to-end web platforms, backend APIs, and database systems powering UDVRANTO Studio and GameKhelbo.",
    overview:
      "Our Full-Stack Developers own features from database schema and server-side API security all the way to responsive, high-performance React and Next.js interfaces across udvranto.com, GameKhelbo, and internal studio platforms.",
    expectedContribution:
      "Own end-to-end feature delivery across frontend interfaces, backend services, and relational/document databases with strong security and performance standards.",
    experienceRequirements:
      "Proven experience building and deploying production full-stack web applications using TypeScript, React/Next.js, Node.js, and modern relational databases.",
    skillTags: [
      "Next.js",
      "React",
      "TypeScript",
      "Node.js",
      "Database Design",
      "API Security",
    ],
    toolsAndTech: [
      "Next.js (App Router)",
      "React 19 & TypeScript",
      "Prisma / SQL",
      "Tailwind CSS",
      "REST APIs & Server Actions",
    ],
    responsibilities: [
      "Design and implement full-stack features across Next.js frontends, server API routes, and database layers.",
      "Enforce server-side authentication, role-based access control, input validation, and query parameterization.",
      "Optimize core web vitals, server-side rendering, caching, and API response times.",
      "Integrate backend services supporting our web platforms, gaming portals, and mobile application backends.",
      "Collaborate with Product Design and SQA to ship accessible, defect-free releases.",
    ],
    technicalSkills: [
      "TypeScript, React, and Next.js App Router architecture",
      "Backend API development with Node.js",
      "Relational database modeling, indexing, and ORM usage (Prisma / SQL)",
      "Authentication, RBAC authorization, and web application security (XSS/CSRF/injection prevention)",
      "Responsive UI engineering with Tailwind CSS",
      "Automated testing, debugging, and production performance tuning",
    ],
    preferredQualifications: [
      "Experience deploying and operating full-stack apps on Vercel or containerized cloud environments.",
      "Familiarity with real-time protocols (WebSockets/SSE) or AI SDK integrations.",
      "Track record of maintaining clean, modular TypeScript codebases.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },
  {
    roleNumber: 8,
    slug: "android-app-developer",
    title: "Android App Developer",
    departmentSlug: "software-engineering",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: null,
    proposedVacancies: 0,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Engineer fast, reliable native Android applications—from 4K Aesthetic Walls and SyncMusic to upcoming mobile utilities.",
    overview:
      "Android application development is a core pillar of UDVRANTO Studio. As an Android App Developer, you will build, optimize, and maintain our portfolio of Android apps—ranging from high-resolution media apps like 4K Aesthetic Walls to local-network audio synchronization in SyncMusic.",
    expectedContribution:
      "Deliver polished, crash-free Android applications that pass Google Play closed testing and perform smoothly across diverse Android devices.",
    experienceRequirements:
      "Hands-on experience developing native Android applications in Kotlin (or Java/Flutter where applicable) and navigating the Google Play release lifecycle.",
    skillTags: [
      "Android SDK",
      "Kotlin",
      "Jetpack Compose",
      "Local Networking",
      "Google Play Console",
    ],
    toolsAndTech: [
      "Kotlin",
      "Android Studio",
      "Jetpack Compose / XML",
      "Coroutines & Flow",
      "Retrofit / Room / ExoPlayer",
    ],
    responsibilities: [
      "Develop and maintain native Android applications using modern Kotlin and Jetpack architecture components.",
      "Implement responsive mobile interfaces, efficient image/media caching, and local Wi-Fi/hotspot networking features.",
      "Optimize battery usage, memory footprint, startup time, and frame rates across varied Android hardware.",
      "Prepare release builds, manage signing configurations, and resolve issues found during Google Play closed testing.",
      "Collaborate with UI/UX designers and SQA engineers to uphold high usability and stability standards.",
    ],
    technicalSkills: [
      "Kotlin programming and Android SDK fundamentals",
      "Jetpack Compose and modern Android architecture (MVVM, Coroutines, StateFlow)",
      "Background tasks, media playback, and high-resolution image memory management",
      "Local network discovery, socket communication, and QR/code pairing workflows",
      "Android Studio profiling, ANR/crash diagnostics, and ProGuard/R8 optimization",
      "Google Play Console compliance, permissions handling, and closed-testing workflows",
    ],
    preferredQualifications: [
      "Published one or more Android apps on the Google Play Store.",
      "Experience with media/audio synchronization or custom wallpaper/personalization APIs.",
      "Understanding of Android privacy guidelines and runtime permission best practices.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },
  {
    roleNumber: 9,
    slug: "frontend-developer",
    title: "Frontend Developer",
    departmentSlug: "software-engineering",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: null,
    proposedVacancies: 0,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Craft responsive, accessible, high-precision web interfaces for UDVRANTO Studio, product marketing portals, and GameKhelbo.",
    overview:
      "The Frontend Developer transforms design systems and wireframes into fast, accessible, and visually refined web applications using React, Next.js, TypeScript, and Tailwind CSS.",
    expectedContribution:
      "Build pixel-accurate, keyboard-accessible, and performant frontend experiences that achieve high Lighthouse scores across desktop and mobile viewports.",
    experienceRequirements:
      "Strong practical experience building modern component-driven web interfaces with React, TypeScript, and CSS/Tailwind.",
    skillTags: [
      "React",
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "WCAG Accessibility",
    ],
    toolsAndTech: [
      "React 19",
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Radix UI / Framer Motion",
    ],
    responsibilities: [
      "Build reusable, accessible UI components and responsive page layouts in React and Next.js.",
      "Collaborate with UI/UX Designers to translate Figma prototypes into production code with faithful typography and spacing.",
      "Ensure WCAG 2.2 AA accessibility compliance, keyboard navigation, and reduced-motion support.",
      "Optimize frontend bundle size, image loading, and rendering performance to prevent layout shifts.",
      "Integrate cleanly with backend REST APIs and handle loading, error, and empty states gracefully.",
    ],
    technicalSkills: [
      "Semantic HTML5, modern CSS, and Tailwind CSS",
      "React and Next.js component architecture",
      "TypeScript type safety in frontend state and API contracts",
      "Web accessibility (ARIA attributes, focus management, contrast compliance)",
      "Core Web Vitals optimization (LCP, CLS, INP)",
      "Cross-browser and mobile-first responsive debugging",
    ],
    preferredQualifications: [
      "Experience with Radix UI primitives and subtle, compositor-friendly CSS/Framer Motion transitions.",
      "Strong eye for typographic hierarchy and spatial alignment.",
      "Familiarity with SEO metadata and structured data markup.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },
  {
    roleNumber: 10,
    slug: "backend-developer",
    title: "Backend Developer",
    departmentSlug: "software-engineering",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: null,
    proposedVacancies: 0,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Design secure APIs, relational data layers, authentication services, and resilient backend systems for our apps and platforms.",
    overview:
      "As a Backend Developer at UDVRANTO Studio, you build the server-side backbone for our web platforms, mobile apps, and AI services—focusing on data integrity, API security, rate limiting, and predictable performance.",
    expectedContribution:
      "Deliver well-documented, secure, and tested backend services that protect user data and scale reliably with studio products.",
    experienceRequirements:
      "Experience developing server-side APIs, relational database schemas, and authentication/authorization flows in Node.js/TypeScript, Python, or Go.",
    skillTags: [
      "Node.js",
      "TypeScript",
      "REST APIs",
      "SQL / Prisma",
      "Application Security",
    ],
    toolsAndTech: [
      "Node.js & TypeScript",
      "PostgreSQL / SQLite / Prisma",
      "REST & WebSockets",
      "Cryptographic Auth & RBAC",
      "Docker / Linux",
    ],
    responsibilities: [
      "Architect and implement server-side API endpoints, background workers, and database access layers.",
      "Enforce strict input validation, parameterized queries, rate limiting, and role-based access control.",
      "Design normalized database schemas, migrations, indexes, and audit logging mechanisms.",
      "Implement secure file upload validation, private storage confinement, and transactional email triggers.",
      "Monitor API reliability, error logs, and query performance.",
    ],
    technicalSkills: [
      "Server-side development in Node.js/TypeScript or Python",
      "Relational database design, SQL optimization, and ORM tooling",
      "Authentication, session security, and server-side RBAC enforcement",
      "OWASP web security practices (preventing injection, SSRF, path traversal, and XSS)",
      "API rate limiting, error handling, and structured logging",
      "Automated API and integration testing",
    ],
    preferredQualifications: [
      "Experience supporting mobile app backends or browser gaming services.",
      "Familiarity with transactional email services (Resend/SMTP) and webhook security.",
      "Understanding of data privacy and retention controls.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },
  {
    roleNumber: 11,
    slug: "devops-engineer",
    title: "DevOps Engineer",
    departmentSlug: "software-engineering",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: null,
    proposedVacancies: 0,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Automate CI/CD pipelines, manage cloud and edge deployments, harden Cloudflare security rules, and maintain studio observability.",
    overview:
      "The DevOps Engineer ensures that UDVRANTO Studio's web platforms, APIs, and Android build pipelines ship reliably, stay protected behind Cloudflare and modern cloud infrastructure, and recover quickly from faults.",
    expectedContribution:
      "Build reproducible build-and-deploy pipelines, enforce secret and environment hygiene, and maintain high availability across studio properties.",
    experienceRequirements:
      "Practical experience with CI/CD automation, Linux server administration, containerization, and cloud/CDN platforms such as Vercel, Cloudflare, AWS, or GCP.",
    skillTags: [
      "CI/CD",
      "Cloudflare",
      "Docker",
      "Linux",
      "Observability",
    ],
    toolsAndTech: [
      "GitHub Actions",
      "Docker",
      "Cloudflare DNS / WAF",
      "Vercel / Cloud Run",
      "Linux & Bash",
    ],
    responsibilities: [
      "Maintain automated CI/CD pipelines for web deployments and Android release artifacts.",
      "Configure and audit Cloudflare DNS, SSL/TLS, WAF rules, and crawler-safe bot protection policies.",
      "Manage environment variable security, secrets rotation, and zero-downtime deployment workflows.",
      "Set up uptime monitoring, error alerting, and backup procedures for studio databases.",
      "Collaborate with developers to optimize build times and container footprints.",
    ],
    technicalSkills: [
      "CI/CD pipeline automation (GitHub Actions or equivalent)",
      "Docker containerization and Linux system administration",
      "CDN, DNS, and WAF configuration (Cloudflare)",
      "Cloud hosting and serverless/container deployment (Vercel, GCP, or AWS)",
      "Secrets management and infrastructure security hardening",
      "Log aggregation, uptime monitoring, and incident response",
    ],
    preferredQualifications: [
      "Experience automating Android Gradle builds and signing workflows in CI.",
      "Knowledge of database backup and disaster-recovery verification.",
      "Familiarity with Next.js standalone deployment architectures.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },

  // =========================================================
  // Department 03: Artificial Intelligence & Machine Learning (Roles 12–15)
  // =========================================================
  {
    roleNumber: 12,
    slug: "ai-ml-engineer",
    title: "AI/ML Engineer",
    departmentSlug: "ai-and-machine-learning",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: "PHASE_2",
    proposedVacancies: 1,
    sharedVacancyGroup: "PHASE_2_AI_SHARED_1",
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Build, evaluate, and deploy machine learning models and intelligent product features across UDVRANTO's software and mobile ecosystem.",
    overview:
      "As an AI/ML Engineer at UDVRANTO Studio, you design and integrate practical machine learning pipelines—ranging from intelligent recommendation and classification systems to on-device or cloud inference APIs that enhance our applications.",
    expectedContribution:
      "Deliver reliable, latency-conscious ML services and evaluation harnesses that turn raw models into dependable product features.",
    experienceRequirements:
      "Solid foundation in machine learning fundamentals, Python/TypeScript engineering, and deploying or integrating ML models in real applications.",
    skillTags: [
      "Python",
      "Machine Learning",
      "Model Evaluation",
      "Inference APIs",
      "Embeddings",
    ],
    toolsAndTech: [
      "Python",
      "PyTorch / scikit-learn",
      "Gemini API / OpenAI SDK",
      "Vector Databases",
      "FastAPI / Node.js",
    ],
    responsibilities: [
      "Design, train, or fine-tune machine learning models and embedding pipelines for studio products.",
      "Build low-latency inference services and integrate them cleanly with web and Android applications.",
      "Establish automated evaluation benchmarks to measure accuracy, latency, and token/compute costs.",
      "Implement input/output guardrails, fallback handling, and safety checks.",
      "Collaborate with R&D and Product teams to identify high-impact AI use cases.",
    ],
    technicalSkills: [
      "Python and modern machine learning frameworks (PyTorch, scikit-learn, Hugging Face)",
      "Embedding generation, semantic similarity, and vector search",
      "Model evaluation metrics, offline testing, and error analysis",
      "Inference optimization, quantization, or API cost/latency tuning",
      "Data preprocessing and feature engineering",
      "REST API integration for ML services",
    ],
    preferredQualifications: [
      "Experience with on-device mobile ML (TensorFlow Lite / ONNX) or multimodal models.",
      "Strong software engineering habits (version control, reproducible experiments, unit testing).",
      "Portfolio of applied ML projects running in production or verifiable demos.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },
  {
    roleNumber: 13,
    slug: "ai-agent-developer",
    title: "AI Agent Developer",
    departmentSlug: "ai-and-machine-learning",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: "PHASE_2",
    proposedVacancies: 1,
    sharedVacancyGroup: "PHASE_2_AI_SHARED_1",
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Engineer proprietary AI agents with tool-calling, structured memory, retrieval-augmented generation, and deterministic guardrails.",
    overview:
      "UDVRANTO Studio is actively developing proprietary AI agents under development. As an AI Agent Developer, you will architect multi-step agentic workflows, tool-calling interfaces, RAG pipelines, and rigorous evaluation suites that keep autonomous workflows accurate and safe.",
    expectedContribution:
      "Build and harden UDVRANTO's proprietary AI agent architectures from prototype to production-grade reliability.",
    experienceRequirements:
      "Hands-on experience building LLM-based agents, tool-calling workflows, and retrieval-augmented systems in Python or TypeScript.",
    skillTags: [
      "AI Agents",
      "Tool Calling",
      "RAG",
      "TypeScript / Python",
      "LLM Evals",
    ],
    toolsAndTech: [
      "Python & TypeScript",
      "@google/genai SDK",
      "Function Calling & Structured Outputs",
      "Vector Search & RAG",
      "Evaluation Harnesses",
    ],
    responsibilities: [
      "Architect and implement proprietary AI agent loops with planning, tool execution, and state management.",
      "Design type-safe function-calling interfaces and external API integrations with strict permission boundaries.",
      "Build retrieval-augmented generation (RAG) pipelines with chunking, hybrid search, and citation grounding.",
      "Author systematic evaluation datasets to test agent reliability, hallucination resistance, and prompt-injection defenses.",
      "Optimize token usage, streaming latency, and multi-model fallback strategies.",
    ],
    technicalSkills: [
      "Python or TypeScript",
      "LLM integration",
      "AI agent architectures",
      "Tool calling and API integration",
      "Retrieval-augmented generation",
      "Prompt engineering",
      "AI evaluation and responsible deployment",
    ],
    preferredQualifications: [
      "Experience with the @google/genai SDK, structured JSON schemas, and multi-turn agent state.",
      "Understanding of security risks in agentic systems (prompt injection, unauthorized tool invocation).",
      "Demonstrated agent or RAG project with measurable evaluation results.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },
  {
    roleNumber: 14,
    slug: "llm-application-engineer",
    title: "LLM Application Engineer",
    departmentSlug: "ai-and-machine-learning",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: null,
    proposedVacancies: 0,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Build full-stack AI-powered user experiences—combining streaming LLM backends, structured outputs, and intuitive product interfaces.",
    overview:
      "The LLM Application Engineer bridges full-stack product engineering and generative AI—turning language and multimodal models into fast, dependable user-facing features inside UDVRANTO's web and mobile products.",
    expectedContribution:
      "Ship responsive, resilient AI application features with streaming UX, graceful fallback handling, and strict server-side key protection.",
    experienceRequirements:
      "Experience building full-stack web or mobile applications that integrate LLM APIs (Gemini, OpenAI, Anthropic) in production.",
    skillTags: [
      "LLM Integration",
      "Streaming UX",
      "TypeScript",
      "Next.js",
      "Structured Outputs",
    ],
    toolsAndTech: [
      "TypeScript & Next.js",
      "@google/genai",
      "Server-Sent Events / Streams",
      "JSON Schema Validation",
      "Node.js",
    ],
    responsibilities: [
      "Build server-side LLM proxy routes with streaming responses, rate limiting, and model fallback chains.",
      "Design structured JSON output schemas to power deterministic UI components and workflows.",
      "Create responsive chat, copilot, and content-assistance interfaces with low perceived latency.",
      "Implement context-window management, conversation summarization, and caching.",
      "Monitor API errors, quota usage, and user feedback to refine prompts and system instructions.",
    ],
    technicalSkills: [
      "Full-stack TypeScript/JavaScript and Next.js API route engineering",
      "Streaming LLM responses (ReadableStream / SSE) and progressive UI rendering",
      "Structured output enforcement using JSON Schema",
      "System instruction design and context management",
      "Server-side API security, rate limiting, and error recovery",
      "End-to-end testing of AI-assisted user flows",
    ],
    preferredQualifications: [
      "Experience with multimodal inputs (image, audio, document understanding).",
      "Familiarity with cost and latency trade-offs across model tiers.",
      "Strong UI/UX sensibility for human-in-the-loop AI interactions.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },
  {
    roleNumber: 15,
    slug: "data-scientist",
    title: "Data Scientist",
    departmentSlug: "ai-and-machine-learning",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: null,
    proposedVacancies: 0,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Turn product telemetry, gameplay metrics, and experiment data into statistical insights and predictive models.",
    overview:
      "As a Data Scientist at UDVRANTO Studio, you analyze user engagement across our Android apps and GameKhelbo browser games, design rigorous A/B experiments, and build predictive models that guide product and AI improvements.",
    expectedContribution:
      "Provide clean data pipelines, trustworthy product metrics, and statistical models that help teams make evidence-based product decisions.",
    experienceRequirements:
      "Strong background in statistics, SQL, Python data analysis, and product experimentation.",
    skillTags: [
      "Python",
      "SQL",
      "Statistical Modeling",
      "Product Analytics",
      "Experimentation",
    ],
    toolsAndTech: [
      "Python (pandas, NumPy, statsmodels)",
      "SQL",
      "Jupyter / Reproducible Notebooks",
      "BI & Visualization Tools",
      "Git",
    ],
    responsibilities: [
      "Analyze user retention, session flows, and feature adoption across studio apps and gaming platforms.",
      "Design and evaluate product experiments and hypothesis tests with statistical rigor.",
      "Build clean, privacy-respecting analytics schemas and automated reporting dashboards.",
      "Partner with AI/ML Engineers to curate training and evaluation datasets.",
      "Communicate actionable findings clearly to product leads and founders.",
    ],
    technicalSkills: [
      "Exploratory data analysis and statistical hypothesis testing",
      "Advanced SQL querying and data modeling",
      "Python data stack (pandas, NumPy, scikit-learn, visualization libraries)",
      "Cohort retention, funnel analysis, and product telemetry design",
      "Data cleaning, anomaly detection, and pipeline validation",
      "Clear data storytelling and visualization",
    ],
    preferredQualifications: [
      "Experience analyzing mobile app or casual game retention and engagement metrics.",
      "Understanding of privacy-first analytics (avoiding unnecessary PII collection).",
      "Degree or equivalent practical training in Data Science, Statistics, CS, or Mathematics.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },

  // =========================================================
  // Department 04: Game Development (Roles 16–20)
  // =========================================================
  {
    roleNumber: 16,
    slug: "unity-game-developer",
    title: "Unity Game Developer",
    departmentSlug: "game-development",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: "PHASE_1",
    proposedVacancies: 1,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Build responsive 2D and mobile games in Unity and C#—including projects like GhostRise (our 2D retro mobile game under development).",
    overview:
      "As a Unity Game Developer at UDVRANTO Studio, you will engineer gameplay systems, physics, character controllers, UI, and Android build optimizations for our mobile game titles, including GhostRise (a 2D retro mobile game currently under development) and upcoming studio releases.",
    expectedContribution:
      "Deliver smooth 60 FPS gameplay, responsive touch controls, and memory-efficient Android game builds ready for closed testing and global release.",
    experienceRequirements:
      "Practical experience developing 2D or 3D mobile games in Unity with C#, including building and profiling for Android devices.",
    skillTags: [
      "Unity Engine",
      "C#",
      "2D Mobile Games",
      "Game Physics",
      "Android Optimization",
    ],
    toolsAndTech: [
      "Unity Engine (2D & Universal Render Pipeline)",
      "C#",
      "Unity Profiler & Android Logcat",
      "Tilemaps, Sprite Atlas & Animator",
      "Git / Git LFS",
    ],
    responsibilities: [
      "Implement core gameplay mechanics, player controllers, enemy AI behaviors, and level progression in Unity using C#.",
      "Integrate 2D sprite sheets, tilemaps, particle effects, audio triggers, and responsive mobile HUDs.",
      "Optimize draw calls, sprite atlases, garbage collection, and memory usage for mid-range and entry-level Android phones.",
      "Collaborate with Game Designers, 2D Artists, and SQA Engineers to tune game feel and squash gameplay bugs.",
      "Prepare signed Android AAB/APK builds and support Google Play closed testing iterations.",
    ],
    technicalSkills: [
      "Unity Engine",
      "C# programming",
      "2D and mobile game development",
      "Game physics and animation",
      "Android build optimization",
      "Debugging and performance optimization",
    ],
    preferredQualifications: [
      "Shipped or completed playable 2D platformer, action, or arcade mobile games in Unity.",
      "Experience with mobile touch input ergonomics, object pooling, and save-state serialization.",
      "Passion for retro 2D game mechanics and tight frame-accurate controls.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },
  {
    roleNumber: 17,
    slug: "html5-game-developer",
    title: "HTML5 Game Developer",
    departmentSlug: "game-development",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: "PHASE_1",
    proposedVacancies: 1,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Create fast-loading, responsive browser games using HTML5 Canvas, WebGL, and TypeScript/JavaScript for our GameKhelbo (gamekhelbo.vip) platform.",
    overview:
      "GameKhelbo (gamekhelbo.vip) is UDVRANTO's online browser gaming platform. As an HTML5 Game Developer, you will build instant-play browser games that load in seconds, support both desktop keyboard/mouse and mobile touch screens, and run at smooth frame rates across modern browsers.",
    expectedContribution:
      "Expand the GameKhelbo catalog with engaging, lightweight, and cross-device compatible HTML5 games.",
    experienceRequirements:
      "Hands-on experience building browser-based 2D/casual games using HTML5 Canvas, WebGL, Phaser.js, PixiJS, or custom JavaScript/TypeScript game loops.",
    skillTags: [
      "HTML5 Canvas",
      "Phaser.js / PixiJS",
      "TypeScript / JS",
      "WebGL",
      "Browser Games",
    ],
    toolsAndTech: [
      "HTML5 Canvas & WebGL",
      "TypeScript / JavaScript",
      "Phaser.js / PixiJS",
      "Web Audio API",
      "Vite / Asset Bundlers",
    ],
    responsibilities: [
      "Develop instant-play 2D and casual browser games for GameKhelbo (gamekhelbo.vip) using HTML5, Canvas/WebGL, and JavaScript/TypeScript.",
      "Implement dual input handling (touch gestures for mobile browsers and keyboard/mouse for desktop).",
      "Optimize asset preloading, sprite compression, and bundle sizes for fast initial load over mobile data connections.",
      "Ensure consistent rendering, audio playback, and aspect-ratio scaling across Chrome, Safari, Firefox, and mobile webviews.",
      "Work with Game Designers and QA to polish gameplay loops, scoring systems, and UI feedback.",
    ],
    technicalSkills: [
      "HTML5, CSS and JavaScript or TypeScript",
      "Canvas and WebGL fundamentals",
      "Phaser.js or similar game frameworks",
      "Responsive browser game development",
      "Browser compatibility",
      "Web game performance optimization",
    ],
    preferredQualifications: [
      "Portfolio of live, playable HTML5/web games (itch.io, personal site, or web portals).",
      "Understanding of Web Audio API autoplay unlocking and mobile viewport orientation handling.",
      "Clean, modular game state management.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },
  {
    roleNumber: 18,
    slug: "unreal-engine-developer",
    title: "Unreal Engine Developer",
    departmentSlug: "game-development",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: null,
    proposedVacancies: 0,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Prototype and engineer high-fidelity 3D interactive experiences and future game titles using Unreal Engine and C++/Blueprints.",
    overview:
      "As UDVRANTO Studio explores rich 3D interactive worlds and future cross-platform game titles, our Unreal Engine Developers architect gameplay systems, Blueprints/C++ modules, and rendering optimizations.",
    expectedContribution:
      "Build scalable gameplay frameworks, performant shaders/lighting setups, and well-structured C++/Blueprint systems for future 3D studio projects.",
    experienceRequirements:
      "Experience developing gameplay systems, interactive prototypes, or games in Unreal Engine 5 using C++ and Blueprints.",
    skillTags: [
      "Unreal Engine 5",
      "C++",
      "Blueprints",
      "3D Gameplay Systems",
      "Performance Profiling",
    ],
    toolsAndTech: [
      "Unreal Engine 5",
      "C++ & Blueprints",
      "Enhanced Input & Gameplay Ability System",
      "Unreal Insights",
      "Git / Perforce",
    ],
    responsibilities: [
      "Develop core gameplay mechanics, character locomotion, camera systems, and interactive environments in Unreal Engine.",
      "Balance C++ base classes with designer-friendly Blueprint extensions.",
      "Profile CPU, GPU, and memory usage to maintain target frame rates across supported hardware.",
      "Collaborate with Game Designers and artists to integrate animations, physics, and UI widgets (UMG).",
      "Document technical workflows and reusable plugin/module patterns.",
    ],
    technicalSkills: [
      "Unreal Engine 5 architecture and gameplay framework",
      "C++ programming and Blueprint visual scripting",
      "3D math, physics, collision, and animation state machines",
      "UMG UI implementation and input binding",
      "Performance profiling and rendering optimization",
      "Version control for large binary game assets",
    ],
    preferredQualifications: [
      "Experience optimizing Unreal Engine builds for mobile (Android) or mid-range hardware.",
      "Familiarity with the Gameplay Ability System (GAS) or networked replication.",
      "Playable Unreal Engine prototype or shipped title in portfolio.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },
  {
    roleNumber: 19,
    slug: "game-designer",
    title: "Game Designer",
    departmentSlug: "game-development",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: null,
    proposedVacancies: 0,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Design core gameplay loops, level layouts, progression balance, and Game Design Documents (GDDs) for mobile and browser games.",
    overview:
      "The Game Designer crafts the rules, pacing, level mechanics, and player feedback loops that make our mobile titles (such as GhostRise) and GameKhelbo browser games rewarding to play from the first thirty seconds.",
    expectedContribution:
      "Author clear Game Design Documents (GDDs), design balanced levels and progression curves, and iterate based on playtest feedback.",
    experienceRequirements:
      "Demonstrated experience designing game mechanics, levels, and progression systems for 2D, mobile, or browser-based games.",
    skillTags: [
      "Game Design (GDD)",
      "Level Design",
      "Core Loops & Balancing",
      "2D & Casual Games",
      "Playtesting",
    ],
    toolsAndTech: [
      "Game Design Documentation",
      "Tiled / Unity Tilemap",
      "Spreadsheet Economy & Balance Models",
      "Figma / Wireframing",
      "Playtest Telemetry",
    ],
    responsibilities: [
      "Author concise, actionable Game Design Documents (GDDs) covering core loops, controls, win/loss states, and progression.",
      "Design and gray-box 2D levels, enemy placement, obstacle pacing, and difficulty curves.",
      "Balance in-game scoring, timers, physics parameters, and reward schedules using structured spreadsheets.",
      "Work alongside Unity and HTML5 developers to tune movement feel, hitboxes, and visual/audio feedback.",
      "Run internal and closed playtests, analyze player drop-off points, and refine mechanics.",
    ],
    technicalSkills: [
      "Core gameplay loop and systems design",
      "2D level design and pacing",
      "Game balancing and spreadsheet modeling",
      "Clear Game Design Document (GDD) specification",
      "Mobile touch and browser casual UX design",
      "Playtest observation and iterative tuning",
    ],
    preferredQualifications: [
      "Hands-on familiarity with Unity Editor, Tiled, or HTML5 game engines to tweak level data directly.",
      "Portfolio of designed games, level packs, or detailed GDDs.",
      "Deep appreciation for retro 2D platformers/action games and instant-play arcade loops.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },
  {
    roleNumber: 20,
    slug: "2d-game-artist-and-animator",
    title: "2D Game Artist & Animator",
    departmentSlug: "game-development",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: null,
    proposedVacancies: 0,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Create expressive characters, pixel/vector environments, tilemaps, UI assets, and fluid 2D animations for our mobile and browser games.",
    overview:
      "From retro 2D sprite work in GhostRise to crisp, lightweight game art for GameKhelbo, our 2D Game Artist & Animator gives UDVRANTO's games their visual personality, readability, and motion.",
    expectedContribution:
      "Deliver production-ready sprite sheets, tilemaps, character animations, and game UI assets exported cleanly for Unity and HTML5 engines.",
    experienceRequirements:
      "Strong portfolio of 2D game art, pixel art or stylized vector illustration, and frame-by-frame or skeletal 2D animation.",
    skillTags: [
      "2D Game Art",
      "Pixel & Vector Art",
      "Sprite Animation",
      "Tilemaps",
      "Game UI Assets",
    ],
    toolsAndTech: [
      "Aseprite / Photoshop / Illustrator",
      "Spine 2D / Unity Animator",
      "TexturePacker / Sprite Atlases",
      "Tiled",
      "Figma",
    ],
    responsibilities: [
      "Create character sprites, environmental tilesets, parallax backgrounds, props, and game HUD elements.",
      "Produce fluid 2D animations (idle, run, jump, attack, hit-react, and VFX) with clear silhouettes and timing.",
      "Prepare optimized sprite sheets, power-of-two atlases, and pivot-aligned exports for Unity and HTML5 Canvas.",
      "Collaborate with Game Designers and Developers to ensure visual clarity between foreground hazards and backgrounds.",
      "Maintain consistent art direction across game promotions, icons, and store banners.",
    ],
    technicalSkills: [
      "2D digital illustration, pixel art, and stylized game asset creation",
      "Frame-by-frame and/or 2D skeletal character animation",
      "Modular tileset and parallax background construction",
      "Game UI/HUD iconography and visual feedback design",
      "Sprite sheet packing, naming conventions, and engine export optimization",
      "Color theory and silhouette readability on small mobile screens",
    ],
    preferredQualifications: [
      "Experience importing and testing sprites and animations directly inside Unity or Phaser.",
      "Strong portfolio demonstrating both retro pixel art and modern crisp 2D game styles.",
      "Ability to create lightweight particle or VFX flipbooks.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },

  // =========================================================
  // Department 05: Product Design & User Experience (Roles 21–23)
  // =========================================================
  {
    roleNumber: 21,
    slug: "ui-ux-designer",
    title: "UI/UX Designer",
    departmentSlug: "product-design-and-ux",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: "PHASE_1",
    proposedVacancies: 1,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Design intuitive user journeys, mobile app interfaces, web platforms, and structured Figma design systems across UDVRANTO's product ecosystem.",
    overview:
      "As a UI/UX Designer at UDVRANTO Studio, you shape how users experience our Android applications (such as 4K Aesthetic Walls, SyncMusic, and upcoming apps), our GameKhelbo web portal, and our studio platforms—turning complex technical workflows into effortless interfaces.",
    expectedContribution:
      "Deliver user-centered wireframes, interactive Figma prototypes, and developer-ready design systems that elevate usability and visual polish across all studio products.",
    experienceRequirements:
      "Strong portfolio demonstrating end-to-end UI/UX design for mobile applications (Android/Material Design) and responsive web applications in Figma.",
    skillTags: [
      "Figma",
      "Mobile App UI/UX",
      "Wireframing & Prototyping",
      "Design Systems",
      "Accessibility",
    ],
    toolsAndTech: [
      "Figma (Auto Layout, Variables, Components)",
      "Interactive Prototyping",
      "Material Design 3 & Web Guidelines",
      "WCAG Contrast & Accessibility Tools",
      "Design-to-Dev Handoff",
    ],
    responsibilities: [
      "Translate SRS requirements and user research into clear information architectures, user flows, and wireframes.",
      "Design high-fidelity screens for Android applications, responsive web platforms, and game menus in Figma.",
      "Build and maintain reusable component libraries, typography tokens, and dark/light theme systems.",
      "Ensure accessibility, touch-target ergonomics, and clear empty/loading/error states across every screen.",
      "Partner closely with Android and Frontend engineers during handoff and visual QA reviews.",
    ],
    technicalSkills: [
      "Figma",
      "Wireframing and prototyping",
      "Mobile application design",
      "Design systems",
      "User-centered design",
      "Accessibility and usability",
      "Developer handoff",
    ],
    preferredQualifications: [
      "Experience designing Android apps following Material Design principles alongside custom brand identities.",
      "Understanding of CSS/Tailwind layout constraints and mobile screen density variations.",
      "Portfolio showing clear problem-solving, before/after reasoning, and real user flows.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },
  {
    roleNumber: 22,
    slug: "product-designer",
    title: "Product Designer",
    departmentSlug: "product-design-and-ux",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: null,
    proposedVacancies: 0,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Own end-to-end product design from early problem framing and workflow architecture through final interface craft and post-launch iteration.",
    overview:
      "The Product Designer partners with R&D researchers, founders, and engineers to bridge product strategy and interaction design—ensuring every feature we build solves a clear user need with minimal friction.",
    expectedContribution:
      "Lead product design from initial concept validation and workflow mapping through high-fidelity execution and usability testing.",
    experienceRequirements:
      "Experience owning end-to-end product design for consumer mobile apps, SaaS tools, or interactive digital platforms.",
    skillTags: [
      "Product Strategy",
      "Interaction Design",
      "User Flows",
      "Figma",
      "Usability Testing",
    ],
    toolsAndTech: [
      "Figma",
      "FigJam",
      "Prototyping & User Testing",
      "Design Tokens",
      "Product Analytics",
    ],
    responsibilities: [
      "Collaborate with Product Researchers and Requirements Engineers to define user journeys and MVP feature scope.",
      "Prototype and test critical product flows (such as multi-device QR pairing or AI agent workspaces) before engineering begins.",
      "Design cohesive multi-platform experiences that feel native on Android and responsive on the web.",
      "Review live builds during SQA and closed testing to refine usability details based on real tester behavior.",
      "Evolve the UDVRANTO visual language across new product categories.",
    ],
    technicalSkills: [
      "End-to-end product thinking and user journey architecture",
      "High-fidelity UI design and interactive prototyping in Figma",
      "Usability testing and qualitative feedback synthesis",
      "Design system architecture and cross-platform consistency",
      "Information hierarchy and complex state design",
      "Cross-functional collaboration with engineering and QA",
    ],
    preferredQualifications: [
      "Track record of shipping consumer Android apps or interactive web products.",
      "Ability to write crisp, helpful microcopy and onboarding flows.",
      "Familiarity with frontend or mobile implementation fundamentals.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },
  {
    roleNumber: 23,
    slug: "motion-and-interaction-designer",
    title: "Motion & Interaction Designer",
    departmentSlug: "product-design-and-ux",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: null,
    proposedVacancies: 0,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Craft purposeful micro-interactions, Lottie animations, state transitions, and tactile UI feedback for our apps, games, and web platforms.",
    overview:
      "Motion at UDVRANTO is never decorative clutter—it communicates state changes, guides spatial attention, and makes interfaces feel responsive. As a Motion & Interaction Designer, you create lightweight, performant animations for Android, web, and game UIs.",
    expectedContribution:
      "Deliver smooth, low-overhead UI animations and interaction specs (Lottie, Rive, CSS/Framer Motion) that respect reduced-motion accessibility.",
    experienceRequirements:
      "Portfolio demonstrating functional UI micro-interactions, onboarding animations, and vector motion assets exported for mobile or web.",
    skillTags: [
      "Micro-Interactions",
      "Lottie / Rive",
      "UI Motion",
      "After Effects",
      "Interactive Prototypes",
    ],
    toolsAndTech: [
      "Rive / Lottie",
      "Adobe After Effects",
      "Figma Smart Animate",
      "CSS / Framer Motion Specs",
      "SVG Animation",
    ],
    responsibilities: [
      "Design functional micro-interactions for button states, audio sync indicators, loading skeletons, and gesture transitions.",
      "Create lightweight Lottie or Rive vector animations for Android onboarding and in-app feedback.",
      "Specify exact easing curves, durations (under 200ms for routine feedback), and reduced-motion fallbacks for developers.",
      "Collaborate with Game and UI/UX Designers to polish menu transitions and HUD feedback.",
      "Verify animation frame rates and file sizes on real mobile devices.",
    ],
    technicalSkills: [
      "UI interaction choreography and timing/easing principles",
      "Vector animation production using Rive, Lottie, or After Effects",
      "Lightweight asset optimization for Android and web runtimes",
      "Interactive prototyping in Figma or code",
      "Accessibility compliance for prefers-reduced-motion",
      "Developer handoff of motion tokens and parameters",
    ],
    preferredQualifications: [
      "Familiarity with CSS transitions, Framer Motion, or Android Compose animations.",
      "Understanding of compositor-only animation performance (transform and opacity).",
      "Strong portfolio of shipped in-product interaction design.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },

  // =========================================================
  // Department 06: Software Quality Assurance (Roles 24–25)
  // =========================================================
  {
    roleNumber: 24,
    slug: "software-quality-assurance-engineer",
    title: "Software Quality Assurance Engineer",
    departmentSlug: "software-quality-assurance",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: null,
    proposedVacancies: 0,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Execute systematic test plans, regression suites, and Google Play closed testing across our Android apps, web platforms, and games.",
    overview:
      "In UDVRANTO's engineering lifecycle, no product advances from development to Google Play Closed Testing or Production Approval without passing rigorous SQA verification. As a Software Quality Assurance Engineer, you are the guardian of product reliability and user trust.",
    expectedContribution:
      "Prevent regressions and critical defects from reaching users by authoring thorough test cases against SRS documents and executing disciplined verification across devices.",
    experienceRequirements:
      "Practical experience in manual software testing, test case authoring, bug tracking, and mobile/web application QA.",
    skillTags: [
      "Manual Testing",
      "Test Case Design",
      "Android QA",
      "Regression Testing",
      "Bug Reporting",
    ],
    toolsAndTech: [
      "Test Management Suites",
      "Android Studio Logcat / ADB",
      "Google Play Console Closed Testing",
      "Browser DevTools",
      "Issue Trackers (GitHub / Jira)",
    ],
    responsibilities: [
      "Derive comprehensive test plans and test cases directly from SRS documentation and acceptance criteria.",
      "Execute functional, usability, compatibility, and regression testing across Android apps, web platforms, and games.",
      "Coordinate and validate builds during Google Play Closed Testing across diverse Android OS versions and screen sizes.",
      "Write clear, reproducible bug reports with exact steps, device logs, screenshots, and severity classifications.",
      "Verify bug fixes and sign off on release candidates prior to production approval.",
    ],
    technicalSkills: [
      "Manual software testing",
      "Test case development",
      "Bug reporting",
      "Regression testing",
      "Android application testing",
      "Software development lifecycle fundamentals",
    ],
    preferredQualifications: [
      "Experience testing Android apps under varied network conditions (offline, hotspot, weak Wi-Fi) and permission states.",
      "Familiarity with ADB commands, crash log capture, and API testing with Postman.",
      "Experience testing 2D mobile or browser games.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },
  {
    roleNumber: 25,
    slug: "qa-automation-engineer",
    title: "QA Automation Engineer",
    departmentSlug: "software-quality-assurance",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: null,
    proposedVacancies: 0,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Build automated end-to-end, API, and mobile UI test suites that catch regressions continuously in CI/CD.",
    overview:
      "The QA Automation Engineer builds reliable automated test harnesses for our web platforms, backend APIs, and Android applications—freeing the team to ship faster while increasing confidence in every commit.",
    expectedContribution:
      "Establish maintainable E2E and API automation suites integrated into CI/CD with low flakiness and fast feedback.",
    experienceRequirements:
      "Experience writing automated tests using Playwright, Cypress, Appium/Espresso, or API testing frameworks in TypeScript or Python.",
    skillTags: [
      "Playwright / Cypress",
      "API Automation",
      "Android UI Testing",
      "TypeScript / Python",
      "CI/CD Testing",
    ],
    toolsAndTech: [
      "Playwright",
      "Vitest / Jest",
      "Android Espresso / UI Automator",
      "GitHub Actions CI",
      "Postman / REST Assured",
    ],
    responsibilities: [
      "Develop and maintain automated end-to-end browser tests for UDVRANTO web platforms and GameKhelbo.",
      "Write automated API contract, security boundary, and regression tests for backend endpoints.",
      "Build repeatable Android UI and instrumentation smoke tests for core mobile app flows.",
      "Integrate automated test suites into CI/CD pipelines to block broken builds before merge.",
      "Partner with SQA and software engineers to identify high-value automation targets.",
    ],
    technicalSkills: [
      "End-to-end web test automation (Playwright or Cypress)",
      "TypeScript, JavaScript, or Python test scripting",
      "Automated REST API and schema validation testing",
      "Android instrumentation or mobile UI automation fundamentals",
      "CI/CD test pipeline integration and flake reduction",
      "Performance and load testing basics",
    ],
    preferredQualifications: [
      "Experience testing Next.js applications and accessibility assertions (axe-core).",
      "Familiarity with mobile device farms or emulator automation in CI.",
      "Strong software engineering habits for clean, modular test code.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },

  // =========================================================
  // Department 07: Media, Marketing & Growth (Roles 26–30)
  // =========================================================
  {
    roleNumber: 26,
    slug: "graphic-designer",
    title: "Graphic Designer",
    departmentSlug: "media-marketing-and-growth",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: "PHASE_3",
    proposedVacancies: 1,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Create high-impact brand visuals, Google Play store graphics, social media creatives, and digital artwork aligned with UDVRANTO's identity.",
    overview:
      "As a Graphic Designer at UDVRANTO Studio, you craft the visual presentation of our brand and products—designing Google Play feature graphics, promotional store screenshots, social media campaigns, and bespoke visual assets.",
    expectedContribution:
      "Elevate UDVRANTO's visual presence across app stores, social channels, and web properties with cohesive, high-conversion graphic design.",
    experienceRequirements:
      "Strong graphic design portfolio showcasing brand identity work, digital marketing creatives, typography, and app/product showcase visuals.",
    skillTags: [
      "Brand Visuals",
      "Play Store Graphics",
      "Adobe Creative Suite",
      "Figma",
      "Typography & Layout",
    ],
    toolsAndTech: [
      "Adobe Illustrator & Photoshop",
      "Figma",
      "Image Optimization Tools",
      "Brand Style Guides",
      "Print & Digital Layout",
    ],
    responsibilities: [
      "Design Google Play Store feature graphics, app icons, promotional screenshot frames, and banner assets.",
      "Create cohesive social media visuals, launch announcements, and brand collateral matching UDVRANTO's deep navy, cyan, and royal blue palette.",
      "Collaborate with the ASO & SEO Specialist to test visual variants that improve store listing conversion.",
      "Support product and game teams with marketing artwork and key visuals.",
      "Maintain organized asset libraries and export specifications across platforms.",
    ],
    technicalSkills: [
      "Proficiency in Adobe Illustrator, Photoshop, and Figma",
      "Visual hierarchy, typography, and color composition",
      "App store asset design (icons, feature graphics, screenshot storytelling)",
      "Social media and digital campaign creative production",
      "Multi-format asset export and compression optimization",
      "Brand identity consistency",
    ],
    preferredQualifications: [
      "Experience designing store listings for Android apps or mobile games.",
      "Eye for modern technology-brand aesthetics without generic stock clichés.",
      "Basic motion graphics or short-form visual loop creation skills.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },
  {
    roleNumber: 27,
    slug: "video-editor",
    title: "Video Editor",
    departmentSlug: "media-marketing-and-growth",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: "PHASE_1",
    proposedVacancies: 1,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Produce compelling app promo videos, gameplay trailers, Google Play preview videos, and short-form social content for UDVRANTO products.",
    overview:
      "Video is how users experience apps like SyncMusic, 4K Aesthetic Walls, and games on GameKhelbo before downloading or playing. As a Video Editor at UDVRANTO Studio, you turn screen recordings, gameplay captures, and motion graphics into crisp trailers and social reels.",
    expectedContribution:
      "Deliver high-retention product trailers, Play Store promo videos, and short-form vertical videos that clearly demonstrate our apps and games in action.",
    experienceRequirements:
      "Portfolio of edited product showcases, app/game trailers, motion-graphic explainers, or high-engagement short-form video content.",
    skillTags: [
      "Video Editing",
      "App & Game Trailers",
      "Motion Graphics",
      "Sound Design",
      "Short-Form Reels",
    ],
    toolsAndTech: [
      "Adobe Premiere Pro / DaVinci Resolve",
      "Adobe After Effects",
      "Audio Mixing & SFX",
      "Mobile Screen & Gameplay Capture",
      "Multi-Aspect Export (16:9, 9:16, 1:1)",
    ],
    responsibilities: [
      "Edit official Google Play promo videos, gameplay trailers, and product walkthroughs for UDVRANTO apps and games.",
      "Produce punchy vertical (9:16) short-form videos for social media channels showcasing real app features.",
      "Incorporate clean kinetic typography, device mockups, transitions, and synchronized sound effects.",
      "Collaborate with developers and designers to capture high-frame-rate screen and gameplay footage.",
      "Deliver platform-optimized video masters meeting exact bitrate, resolution, and aspect-ratio specs.",
    ],
    technicalSkills: [
      "Non-linear video editing (Premiere Pro, DaVinci Resolve, or Final Cut Pro)",
      "Motion graphics, titles, and UI callout compositing (After Effects)",
      "Pacing, storytelling, and visual hook construction",
      "Audio leveling, music synchronization, and sound effect design",
      "Color correction and multi-format export optimization",
      "High-FPS gameplay and mobile screen capture workflows",
    ],
    preferredQualifications: [
      "Experience editing mobile app promos or video game trailers.",
      "Ability to animate clean 2D motion callouts and device frames in After Effects.",
      "Strong sense of rhythm and audio-visual sync.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },
  {
    roleNumber: 28,
    slug: "social-media-executive",
    title: "Social Media Executive",
    departmentSlug: "media-marketing-and-growth",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: null,
    proposedVacancies: 0,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Manage UDVRANTO's official social channels, community engagement, product launch calendars, and authentic studio storytelling.",
    overview:
      "The Social Media Executive represents UDVRANTO Studio's voice across social platforms—sharing real product updates, behind-the-scenes engineering progress, game previews, and community interactions without hype or fabricated claims.",
    expectedContribution:
      "Build an engaged, authentic community around UDVRANTO's apps, games, and engineering culture through consistent, well-crafted social content.",
    experienceRequirements:
      "Experience managing brand social media accounts, content calendars, and community engagement for technology, gaming, or digital brands.",
    skillTags: [
      "Social Media Management",
      "Content Calendars",
      "Community Engagement",
      "Copywriting",
      "Social Analytics",
    ],
    toolsAndTech: [
      "Meta Business Suite",
      "LinkedIn / X / YouTube / TikTok",
      "Content Scheduling Tools",
      "Social Analytics",
      "Notion",
    ],
    responsibilities: [
      "Plan and execute structured content calendars across UDVRANTO's social channels (Facebook, LinkedIn, YouTube, and community platforms).",
      "Write clear, engaging post copy that accurately highlights released products and transparently frames projects under development.",
      "Coordinate with Graphic Designers and Video Editors to publish trailers, feature spotlights, and release notes.",
      "Respond thoughtfully to user comments, community questions, and feedback.",
      "Track post performance, audience growth, and referral traffic to udvranto.com, GameKhelbo, and Google Play listings.",
    ],
    technicalSkills: [
      "Multi-platform social media management and scheduling",
      "Concise, brand-aligned technology copywriting",
      "Community moderation and user feedback routing",
      "Social media analytics and engagement reporting",
      "Campaign coordination for app and game launches",
      "Visual content briefing",
    ],
    preferredQualifications: [
      "Familiarity with mobile app communities, indie game audiences, or developer ecosystems.",
      "Strong English and Bengali written communication skills.",
      "Discipline to uphold truthful product messaging.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },
  {
    roleNumber: 29,
    slug: "digital-marketing-specialist",
    title: "Digital Marketing Specialist",
    departmentSlug: "media-marketing-and-growth",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: null,
    proposedVacancies: 0,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Plan and execute user acquisition campaigns, product launch funnels, and conversion-focused growth experiments across our product portfolio.",
    overview:
      "The Digital Marketing Specialist drives measurable user growth for UDVRANTO's Android applications, GameKhelbo browser gaming portal, and B2B studio services through disciplined acquisition channels and conversion analysis.",
    expectedContribution:
      "Design and optimize sustainable user acquisition and product launch campaigns with transparent attribution and ROI tracking.",
    experienceRequirements:
      "Practical experience running digital marketing campaigns, user acquisition funnels, and web/app analytics.",
    skillTags: [
      "Digital Marketing",
      "User Acquisition",
      "Google Ads / Meta Ads",
      "Conversion Optimization",
      "Marketing Analytics",
    ],
    toolsAndTech: [
      "Google Ads (App Campaigns)",
      "Meta Ads Manager",
      "Google Analytics 4",
      "Google Play Console Acquisition Reports",
      "UTM & Funnel Tracking",
    ],
    responsibilities: [
      "Plan and execute digital marketing campaigns for Android app launches, GameKhelbo releases, and studio visibility.",
      "Manage and optimize paid and organic acquisition experiments with strict budget discipline.",
      "Analyze install funnels, retention cohorts, and landing page conversion rates.",
      "Partner with Graphic Designers, Video Editors, and ASO/SEO Specialists to test creative variations.",
      "Report campaign metrics, cost-per-install (CPI), and channel effectiveness clearly.",
    ],
    technicalSkills: [
      "Digital campaign planning and execution across Google and social networks",
      "Mobile app user acquisition (Google App Campaigns) and web funnel optimization",
      "Marketing analytics, UTM attribution, and conversion tracking",
      "A/B testing of ad creatives and landing pages",
      "Audience targeting and budget allocation",
      "Data-driven performance reporting",
    ],
    preferredQualifications: [
      "Experience promoting Android utility apps or casual web/mobile games.",
      "Strong analytical mindset and spreadsheet modeling skills.",
      "Understanding of privacy-compliant marketing measurement.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },
  {
    roleNumber: 30,
    slug: "aso-seo-specialist",
    title: "ASO & SEO Specialist",
    departmentSlug: "media-marketing-and-growth",
    recruitmentStatus: "TALENT_POOL",
    approvedVacancies: 0,
    proposedPhase: "PHASE_3",
    proposedVacancies: 1,
    sharedVacancyGroup: null,
    employmentType: null,
    experienceLevel: null,
    workArrangement: null,
    applicationDeadline: null,
    shortDescription:
      "Optimize Google Play Store listings (ASO) and web search visibility (SEO) to drive sustainable organic discovery for UDVRANTO apps and platforms.",
    overview:
      "Organic discovery is critical for our Android apps on Google Play and our web platforms (udvranto.com and gamekhelbo.vip). As an ASO & SEO Specialist, you lead keyword strategy, store listing experiments, technical SEO audits, and structured data optimization.",
    expectedContribution:
      "Increase organic search rankings, impressions-to-install conversion rates on Google Play, and technical SEO health across all UDVRANTO web properties.",
    experienceRequirements:
      "Demonstrated experience in Google Play App Store Optimization (ASO) and technical/on-page Search Engine Optimization (SEO).",
    skillTags: [
      "Google Play ASO",
      "Technical SEO",
      "Keyword Research",
      "Store Listing Experiments",
      "Schema.org JSON-LD",
    ],
    toolsAndTech: [
      "Google Play Console (Store Listing Experiments)",
      "Google Search Console",
      "Ahrefs / SEMrush / ASO Tools",
      "Schema.org / Structured Data",
      "Lighthouse & Core Web Vitals",
    ],
    responsibilities: [
      "Conduct keyword research and optimize titles, short descriptions, and full descriptions for UDVRANTO's Google Play Store listings.",
      "Run A/B store listing experiments on icons, feature graphics, and screenshots in Google Play Console.",
      "Audit and improve technical SEO across udvranto.com and GameKhelbo—including sitemaps, canonical tags, robots rules, and Schema.org JSON-LD.",
      "Monitor search rankings, organic install velocity, and crawl health in Google Search Console and Play Console.",
      "Collaborate with developers and content creators to ensure new pages and app releases follow SEO/ASO best practices from day one.",
    ],
    technicalSkills: [
      "Google Play App Store Optimization (keyword research, metadata optimization, A/B testing)",
      "Technical and on-page SEO (meta tags, canonicals, sitemaps, internal linking, JSON-LD structured data)",
      "Google Search Console and Google Play Console organic acquisition analytics",
      "Competitor keyword gap and SERP intent analysis",
      "Conversion rate optimization for app store product pages",
      "Ethical, white-hat search optimization practices",
    ],
    preferredQualifications: [
      "Proven track record of growing organic downloads for Android apps on Google Play.",
      "Familiarity with Next.js metadata APIs and Core Web Vitals.",
      "Experience optimizing gaming portals or software studio websites.",
    ],
    customScreeningQuestions: [],
    isPublished: true,
  },
];

export const WHY_JOIN_CARDS = [
  {
    title: "Build Real Products",
    description:
      "Contribute directly to Android applications, browser and mobile games, AI tools, and studio web platforms built for real users.",
    iconName: "Layers",
  },
  {
    title: "Innovation-Driven Culture",
    description:
      "Explore new technologies, prototype ambitious technical ideas, and solve non-trivial engineering and design problems.",
    iconName: "Cpu",
  },
  {
    title: "Cross-Functional Collaboration",
    description:
      "Work alongside product researchers, requirements engineers, designers, developers, and QA specialists in tight feedback loops.",
    iconName: "Users",
  },
  {
    title: "Continuous Learning",
    description:
      "Develop practical technical, architectural, and professional skills through code reviews, structured documentation, and hands-on shipping.",
    iconName: "BookOpen",
  },
  {
    title: "Meaningful Contribution",
    description:
      "Take clear ownership of real product modules where your engineering, research, or creative decisions directly shape the outcome.",
    iconName: "Target",
  },
  {
    title: "Growth Opportunities",
    description:
      "Develop your career and technical depth alongside an emerging technology, AI, and game development studio.",
    iconName: "TrendingUp",
  },
];

export const ENGINEERING_LIFECYCLE_STEPS = [
  {
    step: "01",
    title: "Research",
    description: "Problem discovery, market analysis, and technical feasibility.",
  },
  {
    step: "02",
    title: "Proposal Approval",
    description: "Structured product proposal reviewed for scope and studio alignment.",
  },
  {
    step: "03",
    title: "SRS Documentation",
    description: "Formal functional and non-functional requirements specification.",
  },
  {
    step: "04",
    title: "System Architecture",
    description: "Data modeling, API contracts, and modular subsystem design.",
  },
  {
    step: "05",
    title: "UI/UX Design",
    description: "User flows, interactive Figma prototypes, and design systems.",
  },
  {
    step: "06",
    title: "Software Development",
    description: "Iterative engineering across Android, web, game engines, and AI.",
  },
  {
    step: "07",
    title: "SQA Testing",
    description: "Comprehensive test case execution, bug reporting, and regression QA.",
  },
  {
    step: "08",
    title: "Google Play Closed Testing",
    description: "Real-device closed track verification and stability validation.",
  },
  {
    step: "09",
    title: "Production Approval",
    description: "Final quality, security, and privacy sign-off prior to release.",
  },
  {
    step: "10",
    title: "Global Release",
    description: "Public launch across Google Play, web platforms, or GameKhelbo.",
  },
  {
    step: "11",
    title: "Marketing & Continuous Improvement",
    description: "ASO/SEO, creative campaigns, telemetry monitoring, and iterative updates.",
  },
];

export const HIRING_PROCESS_STEPS = [
  {
    step: "01",
    title: "Submit Application",
    description:
      "Apply for an active vacancy or join our Talent Pool with your resume, portfolio links, and screening responses.",
    iconName: "FileText",
  },
  {
    step: "02",
    title: "HR Screening",
    description:
      "Our recruitment team reviews your application, project portfolio, and alignment with the role requirements.",
    iconName: "Search",
  },
  {
    step: "03",
    title: "Technical Assessment",
    description:
      "Shortlisted candidates complete a focused, role-relevant practical task or technical evaluation.",
    iconName: "Code2",
  },
  {
    step: "04",
    title: "Department Lead Interview",
    description:
      "Discuss your technical approach, problem-solving process, and domain craft with the department lead.",
    iconName: "MessagesSquare",
  },
  {
    step: "05",
    title: "Final Review",
    description:
      "Founder and leadership review focusing on product ownership, collaboration style, and long-term alignment.",
    iconName: "ShieldCheck",
  },
  {
    step: "06",
    title: "Offer & Onboarding",
    description:
      "Selected candidates receive a formal offer and onboard into UDVRANTO's product development workflow.",
    iconName: "Rocket",
  },
];

export const CAREERS_FAQS = [
  {
    question: "How can I apply to UDVRANTO?",
    answer:
      "Browse the career roles on this page, open the role that matches your skills, and click 'Apply Now' (for Actively Hiring positions) or 'Join Talent Pool' (for Talent Pool roles). Complete the application form, upload your resume (PDF or DOCX up to 5 MB), and submit to receive a unique application reference ID.",
  },
  {
    question: "Can students and fresh graduates apply?",
    answer:
      "Yes. We evaluate candidates based on demonstrated technical or creative ability, completed projects, and problem-solving skills. Students and fresh graduates with strong project portfolios are encouraged to apply for suitable roles or join our Talent Pool.",
  },
  {
    question: "Do you accept internship applications?",
    answer:
      "Candidate eligibility for internships or entry-level arrangements depends on the specific position and current project requirements. You can indicate your preferred employment type (such as Internship, Part-time, or Full-time) directly in the application form.",
  },
  {
    question: "Do you offer remote opportunities?",
    answer:
      "Work arrangements (such as Remote, Hybrid, or On-site) depend on the specific position and operational needs of the department. When a vacancy is actively published with a confirmed work arrangement, it is displayed directly on the job card and detail page.",
  },
  {
    question: "Can I apply for more than one position?",
    answer:
      "Yes, you may apply for more than one distinct position if your skills genuinely match multiple roles. However, our system prevents duplicate active applications for the exact same role using the same email address.",
  },
  {
    question: "What happens after submitting my application?",
    answer:
      "Upon submission, you receive an immediate confirmation with a unique Application Reference ID (and an email confirmation when email delivery is configured). Your application enters HR Screening; if shortlisted for an active vacancy, we will contact you regarding a technical assessment and department lead interview.",
  },
  {
    question: "Do I need previous professional experience?",
    answer:
      "Experience requirements vary by role. While specialist and lead roles require prior practical experience, entry-level roles focus heavily on your technical fundamentals, portfolio of self-directed or academic projects, and ability to learn within our structured workflow.",
  },
  {
    question: "Can I apply when a position is not actively hiring?",
    answer:
      "Yes. Roles marked as 'Talent Pool' are open for expressions of interest, and you can also submit a general application in the 'Don't See Your Perfect Role?' section. When a vacancy opens in your department, our recruitment team reviews Talent Pool candidates first. Please note that joining the Talent Pool does not guarantee employment.",
  },
  {
    question: "How is my personal information handled?",
    answer:
      "Your application details and uploaded CV are stored in private server-side storage accessible only to authorized UDVRANTO recruitment personnel. We never store CVs in public folders, and we only process your recruitment data with your explicit consent in accordance with our privacy policy and retention controls.",
  },
  {
    question: "Will I receive an application confirmation?",
    answer:
      "Yes. Immediately after submitting the form, the portal displays your unique Application Reference ID on screen. When our transactional email service is configured, you also receive a branded confirmation email at the address you provided.",
  },
];
