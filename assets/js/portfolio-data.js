/**
 * Aaditya Uniyal — curated portfolio content.
 * Project details are summarized from the linked public GitHub repositories.
 */
window.PORTFOLIO_DATA = {
  personal: {
    name: "Aaditya Uniyal",
    title: "Software Engineer",
    email: "aaditya.uniyal22@gmail.com",
    location: "Dehradun, India",
    bio: "Computer Science student at Graphic Era Deemed to be University. I build software across AI-assisted products, backend systems, cloud infrastructure, and applied machine learning.",
    social: {
      github: "https://github.com/AadityaUniyal",
      linkedin: "https://www.linkedin.com/in/aaditya-uniyal-48ab7b342/",
      leetcode: "https://leetcode.com/u/Aaditya_Cheeks/",
      email: "mailto:aaditya.uniyal22@gmail.com"
    },
    roles: ["AI-assisted products", "Backend systems", "Cloud infrastructure", "Applied machine learning"]
  },
  metrics: [
    { number: "05", label: "Selected projects", sub: "Source and implementation notes on GitHub" },
    { number: "02", label: "Live demos", sub: "DarkStori · Quorum OS" },
    { number: "AI", label: "Applied across products", sub: "Agents · pricing · verification" },
    { number: "AWS", label: "Student Builder Group", sub: "Graphic Era University" }
  ],
  projects: [
    {
      id: "barrier-lens", index: "01", featured: true, title: "BarrierLens",
      tagline: "Finds accessibility barriers by using the page with only a keyboard",
      shortDesc: "Drives a website in headless Chromium with only the keyboard and flags traps, disordered tab order and silent updates.",
      description: "BarrierLens operates a page instead of only reading its markup. A bounded agent presses one key per step, and detectors watch what each key press actually did.",
      problem: "Static linters inspect markup at load time. They miss a modal that traps focus once it opens, an error toast that appears silently, or a tab order that jumps around the screen.",
      solution: "A keyboard-only agent in Playwright, with an observer injected into the page. Tarjan's strongly-connected components find keyboard traps, Kendall τ compares tab order with visual order, and an announcement-gap detector checks each visible change against live regions and focus. Findings carry WCAG tags and are exported as a conformance report.",
      impact: "Catches interaction-time barriers that block keyboard and screen-reader users. Each detector is tested against a seeded fixture page in CI.",
      architecture: "Target URL → guardrails → Chromium + page observer → keyboard step loop (ranker, LLM fallback) → focus graph · axe-core · announcement gap → Postgres → report",
      tech: ["Next.js 15", "TypeScript", "Playwright", "Chrome DevTools Protocol", "Postgres", "WCAG"],
      category: ["ai", "social"], color: "#f59e0b", colorDark: "#92400e", colorLight: "#fef3c7",
      github: "https://github.com/AadityaUniyal/BarrierLens", demo: null,
      diagramNodes: [{ label: "Target App", type: "input" }, { label: "Keyboard Agent", type: "process", pulse: true }, { label: "Detectors", type: "ai" }, { label: "Findings", type: "output" }]
    },
    {
      id: "fitness-smarty", index: "02", featured: true, title: "Smarty (Fitness_Smarty)",
      tagline: "An Indian food log you type like you talk, with a calorie target learned from your own data",
      shortDesc: "Parses Hinglish meal descriptions against the Indian Nutrient Databank and resets the calorie target weekly from the user's own weigh-ins and logs.",
      description: "A React PWA with offline logging and a FastAPI backend. A deterministic parser and a trigram BM25 index match typed meals to 1,050 foods; an adaptive coach estimates each user's real energy burn.",
      problem: "Calorie apps don't know Indian home food, and their targets come from a formula that can be off by hundreds of calories for one person.",
      solution: "A rule-based parser reads Hindi and English amounts and household units; a trigram index picks 30 candidates for a hand-tuned scorer. Each Monday the coach blends a Mifflin-St Jeor prior with a 28-day regression of weigh-ins against logged intake, then applies safety caps. Meals go through an IndexedDB outbox with client ids, so they arrive exactly once.",
      impact: "94% of foods matched on test meals (76% from the alias table alone); 6.4x faster matching with identical answers; in simulation the adaptive target cut the miss vs goal from 0.444 to 0.205 kg/week, though a weight-only controller did better (0.157). A learned ranker and a Kalman filter were not shipped because they lost on test data.",
      architecture: "React PWA (service worker, IndexedDB outbox) → FastAPI (JWT, rate limits) → parser · trigram index · food catalog | burn estimate → weekly target → SQLAlchemy on SQLite or Postgres",
      tech: ["Python", "FastAPI", "React", "TypeScript", "IndexedDB", "SQLAlchemy", "Statistics"],
      category: ["ai", "ml"], color: "#10b981", colorDark: "#064e3b", colorLight: "#d1fae5",
      github: "https://github.com/AadityaUniyal/Fitness_Smarty", demo: "https://smarty-fawn-ten.vercel.app",
      diagramNodes: [{ label: "Typed Meal", type: "input" }, { label: "Parser + Index", type: "process", pulse: true }, { label: "Adaptive Coach", type: "ai" }, { label: "Weekly Target", type: "output" }]
    },
    {
      id: "quorum", index: "03", featured: true, title: "Quorum OS",
      tagline: "An invoice checker that doesn't take a model's word for it",
      shortDesc: "Re-does invoice arithmetic in exact decimals, finds every value on the page, and auto-approves only when every check passes.",
      description: "Quorum reads an invoice with a rule-based, layout-aware extractor, runs checking agents that each have a deterministic version, and sends anything uncertain to a person with the evidence boxed on the page.",
      problem: "A model can return a plausible total that is wrong. Reviewers need recomputed arithmetic and the place on the page each value came from.",
      solution: "Arithmetic is checked in Python Decimal with tolerance bands, values are located on the page, and calibrated per-field confidence decides what is auto-approved. Models (Gemini → Groq → Ollama) are an optional fallback.",
      impact: "On a held-out SROIE set (n=326), 90.9% of auto-approvals were fully correct, and date accuracy rose from 32.5% to 92.3% after extraction fixes.",
      architecture: "Upload → extraction → checking agents → Decimal checks + confidence → evidence on the page → approve or human review",
      tech: ["Next.js 16", "FastAPI", "Postgres", "Python Decimal", "Gemini", "Groq"],
      category: ["ai", "distributed", "cloud"], color: "#6366f1", colorDark: "#312e81", colorLight: "#e0e7ff",
      github: "https://github.com/AadityaUniyal/Quorum-", demo: "https://quorum-os.vercel.app",
      diagramNodes: [{ label: "Invoice", type: "input" }, { label: "Exact Checks", type: "ai", pulse: true }, { label: "Confidence Gate", type: "process" }, { label: "Approve / Review", type: "output" }]
    },
    {
      id: "darkstori", index: "04", featured: true, title: "DarkStori",
      tagline: "Nightly markdown pricing for near-expiry perishables",
      shortDesc: "Tells a dark-store manager which perishables to mark down, to what price and why, then delivers the approved price exactly once.",
      description: "DarkStori estimates demand, plans a discount, has a manager approve it, pushes it to the storefront through an outbox, and records what sold so the next estimate is better informed.",
      problem: "Perishables near expiry are either discounted too late and wasted, or discounted too deeply. A sell-out also hides how much demand there really was.",
      solution: "A censored Poisson demand model that accounts for sell-outs, a dynamic program over hours × units for the discount, a simple freshness rule as the default with the other policy logged as a shadow, idempotent delivery, and off-policy evaluation from logs.",
      impact: "On FreshRetailNet-50K, the sell-out-aware model cut deviance by 21.9%. In simulation, the dynamic program's median regret was 1.4% against 16.8% for the rule.",
      architecture: "Stock + sales → demand estimate → pricing policy → manager approval → outbox → storefront → outcomes → next estimate",
      tech: ["Python", "FastAPI", "React", "PostgreSQL", "LightGBM", "Dynamic programming"],
      category: ["ml", "data"], color: "#f97316", colorDark: "#7c2d12", colorLight: "#ffedd5",
      github: "https://github.com/AadityaUniyal/Darkstori", demo: "https://darkstori.vercel.app",
      diagramNodes: [{ label: "Stock + Sales", type: "input" }, { label: "Demand + Price", type: "ai", pulse: true }, { label: "Approval", type: "process" }, { label: "Markdown", type: "output" }]
    },
    {
      id: "mini-aws", index: "05", featured: true, title: "MiniCloud",
      tagline: "Core AWS workflows on a laptop, in one Spring Boot application",
      shortDesc: "Imitates IAM, EC2, S3, Lambda, VPC and RDS locally, with a desktop UI, REST API and CLI.",
      description: "MiniCloud imitates AWS-style compute, storage, functions and IAM on a laptop, so you can upload to a bucket and watch a function fire on that upload, with no account and no bill.",
      problem: "Trying out how cloud services interact costs money and needs credentials when every experiment runs against a real account.",
      solution: "AWS-style IAM policies checked on every service call, EC2 instances as Docker containers sized by their instance type, S3 uploads that trigger Lambda functions in sandboxed language containers behind a concurrency cap, retry and per-function circuit breaker, and Auto Scaling that replaces instances Chaos Monkey kills.",
      impact: "Makes service boundaries, event flow and failure handling inspectable on one machine. 282 JUnit tests run in CI, including tests against a real Docker daemon.",
      architecture: "Swing / CLI / REST → gateway (JWT) → IAM · EC2 · S3 · Lambda · VPC → triggers → function runtime → WebSocket progress",
      tech: ["Java 17", "Spring Boot", "Docker", "Resilience4j", "Java Swing", "picocli CLI"],
      category: ["cloud", "infrastructure"], color: "#0ea5e9", colorDark: "#0c4a6e", colorLight: "#e0f2fe",
      github: "https://github.com/AadityaUniyal/Mini-AWS", demo: null,
      diagramNodes: [{ label: "Desktop / CLI", type: "input" }, { label: "Gateway + IAM", type: "process" }, { label: "Cloud Services", type: "cloud", pulse: true }, { label: "Events + Progress", type: "output" }]
    }
  ],
  experience: [
    {
      role: "Artificial Intelligence Intern", company: "ANSWRS by Cenlub Systems", type: "Internship", duration: "May 2026 – Jul 2026", location: "Remote",
      bullets: [
        "Worked on an AI-assisted document workflow for engineering RFQs, structuring source information for review.",
        "Built an extraction and validation flow with a human review step for fields that need confirmation.",
        "Focused on traceability from extracted values back to the source document."
      ],
      tech: ["Python", "LLM workflows", "Document processing", "Validation"]
    }
  ],
  education: [{
    institution: "Graphic Era Deemed to be University", degree: "B.Tech, Computer Science Engineering", duration: "2024 – 2028", location: "Dehradun, India"
  }],
  achievements: [
    { title: "Microsoft Certified: Azure Fundamentals", issuer: "Microsoft", category: "certification", year: "2025" },
    { title: "GitHub Copilot Fundamentals", issuer: "Microsoft", category: "training", year: "2025" },
    { title: "AWS Cloud Quest: Cloud Practitioner", issuer: "Amazon Web Services", category: "training badge", year: "2025" },
    { title: "AWS Knowledge: Cloud Essentials", issuer: "Amazon Web Services", category: "training badge", year: "2025" },
    { title: "Artificial Intelligence", issuer: "DeepLearning.AI", category: "course certificate", year: "2025" },
    { title: "Artificial Intelligence", issuer: "Teachnook", category: "course certificate", year: "2025" },
    { title: "Deloitte Australia Data Analytics Job Simulation", issuer: "Forage", category: "job simulation", year: "2025" },
    { title: "Google Play Academy: Store Listing Certificate", issuer: "Google Play Academy", category: "certificate", year: "2025" },
    { title: "DSA in Python Quiz", issuer: "Elite Coders", category: "certificate", year: "2025" },
    { title: "Elite Quiz 3.0", issuer: "Elite Coders", category: "certificate", year: "2025" }
  ],
  skills: {
    languages: { title: "Languages", icon: "⌘", color: "#00d4ff", items: ["Java", "Python", "C++", "JavaScript", "TypeScript", "SQL"] },
    ai: { title: "AI & Applied ML", icon: "✳", color: "#a855f7", items: ["Agentic workflows", "LLM applications", "YOLOv8", "Gemini", "Groq", "LightGBM"] },
    backend: { title: "Backend & Infrastructure", icon: "⌂", color: "#0ea5e9", items: ["Spring Boot", "FastAPI", "REST APIs", "Docker", "AWS service concepts"] },
    databases: { title: "Data", icon: "▤", color: "#10b981", items: ["PostgreSQL", "Neon", "Redis", "SQLAlchemy"] },
    frontend: { title: "Frontend", icon: "◫", color: "#f59e0b", items: ["Next.js", "React", "TypeScript", "Tailwind CSS"] },
    devops: { title: "Tools", icon: "⚙", color: "#f97316", items: ["Git / GitHub", "GitHub Actions", "Maven", "Docker Compose"] }
  },
  leetcode: { username: "Aaditya_Cheeks", profileUrl: "https://leetcode.com/u/Aaditya_Cheeks/" }
};
