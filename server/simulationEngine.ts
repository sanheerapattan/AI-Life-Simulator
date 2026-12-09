import type {
  AssumptionDriver,
  ComparisonResponse,
  DecisionComparisonMetrics,
  FinancialProjectionRequest,
  FinancialProjectionResponse,
  HabitConfig,
  RoadmapModule,
  ScenarioDetail,
  SimulationHorizon,
  SimulationResult,
  UserProfile,
  WhatIfResult,
  YearlyProgressionPoint,
} from '../src/types.ts';

interface PathSpec {
  name: string;
  requiredSkills: string[];
  difficulty: number; // 1-10
  monthsToJobReady: number;
  entrySalaryUsd: number;
  annualGrowthRate: number;
  demandScore: number; // 0-100
  growthScore: number; // 0-100
  opportunityScore: number; // 0-100
  roles: string[];
  challenges: string[];
  keyAdvantage: string;
  keyTradeoff: string;
  roadmap: Omit<RoadmapModule, 'completed'>[];
}

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Explorer',
  age: 21,
  country: 'United States',
  educationLevel: 'Undergraduate',
  currentAcademicYear: '3rd Year',
  degree: 'B.Tech / B.S.',
  branch: 'Computer Science',
  cgpa: '8.2',
  graduationYear: '2027',
  programmingLanguages: ['Python', 'JavaScript'],
  technicalSkills: ['SQL', 'Git'],
  communicationSkills: 7,
  otherSkills: ['Problem Solving'],
  dailyStudyHours: 1.5,
  dailyScreenTime: 6,
  learningConsistency: 55,
  projectExperienceCount: 2,
  onlineCourseCount: 3,
  careerGoal: 'AI & Software Engineering',
  expectedSalaryUsd: 85000,
  preferredIndustry: 'Technology & AI',
  careerInterests: ['Artificial Intelligence', 'Software Systems'],
};

const LOCATION_MULTIPLIERS: Record<string, number> = {
  'United States': 1.0,
  'United Kingdom': 0.78,
  'Canada': 0.82,
  'Germany': 0.76,
  'Australia': 0.84,
  'Singapore': 0.88,
  'India': 0.24,
  'Global Remote': 0.72,
};

export function getLocationMultiplier(country: string): number {
  const normalized = country.trim();
  if (LOCATION_MULTIPLIERS[normalized]) return LOCATION_MULTIPLIERS[normalized];
  const lower = normalized.toLowerCase();
  if (lower.includes('india')) return 0.24;
  if (lower.includes('uk') || lower.includes('britain') || lower.includes('england')) return 0.78;
  if (lower.includes('canada')) return 0.82;
  if (lower.includes('germany') || lower.includes('europe')) return 0.76;
  if (lower.includes('australia')) return 0.84;
  if (lower.includes('singapore')) return 0.88;
  return 0.72;
}

const PATH_SPECS: Record<string, PathSpec> = {
  'Learn Artificial Intelligence': {
    name: 'Learn Artificial Intelligence',
    requiredSkills: ['Python', 'NumPy & Pandas', 'Statistics & Linear Algebra', 'Machine Learning', 'Deep Learning', 'LLM Systems'],
    difficulty: 8.5,
    monthsToJobReady: 9,
    entrySalaryUsd: 92000,
    annualGrowthRate: 0.14,
    demandScore: 93,
    growthScore: 95,
    opportunityScore: 90,
    roles: ['Junior ML Engineer', 'Applied AI Engineer', 'AI Solutions Developer', 'Data & AI Specialist'],
    challenges: ['Steep mathematical and conceptual ramp-up', 'Fast-moving tooling requiring continuous upskilling', 'Strong competition for entry-level roles without portfolio projects'],
    keyAdvantage: 'High industry demand and strong multi-year compensation compounding.',
    keyTradeoff: 'Requires sustained deep study hours and solid math/coding fundamentals.',
    roadmap: [
      { id: 'ai-m1', month: 1, title: 'Python & Algorithmic Foundations', topics: ['Python data structures', 'Functions & OOP', 'Clean code & Git'], weeklyGoals: ['Solve 15 Python exercises weekly', 'Set up GitHub portfolio repository'], practicalProject: 'CLI Data Processing & Automation Tool', resources: ['Official Python Docs', 'CS50P OpenCourseWare'] },
      { id: 'ai-m2', month: 2, title: 'NumPy, Pandas & Data Wrangling', topics: ['Vectorized arrays', 'DataFrames & cleaning', 'Exploratory visualization'], weeklyGoals: ['Clean and analyze 2 public datasets', 'Document findings in notebooks'], practicalProject: 'Interactive Exploratory Data Analysis Notebook', resources: ['Pandas User Guide', 'Kaggle Learn'] },
      { id: 'ai-m3', month: 3, title: 'Probability, Statistics & Linear Algebra', topics: ['Distributions & hypothesis testing', 'Matrix operations', 'Gradient descent intuition'], weeklyGoals: ['Complete 4 core math problem sets', 'Implement linear regression from scratch'], practicalProject: 'From-Scratch Gradient Descent Visualizer', resources: ['3Blue1Brown Essence of Linear Algebra', 'StatQuest'] },
      { id: 'ai-m4', month: 4, title: 'Classical Machine Learning', topics: ['Regression & classification', 'Tree ensembles', 'Cross-validation & metrics'], weeklyGoals: ['Train & evaluate 3 scikit-learn pipelines', 'Avoid data leakage in preprocessing'], practicalProject: 'End-to-End Predictive Scoring Pipeline', resources: ['Scikit-learn Documentation', 'Hands-On ML'] },
      { id: 'ai-m5', month: 5, title: 'Deep Learning & Applied LLMs', topics: ['Neural networks & PyTorch', 'Embeddings & retrieval', 'Prompt & tool evaluation'], weeklyGoals: ['Build a neural classifier', 'Integrate structured LLM outputs with evaluation'], practicalProject: 'Domain Document Q&A System with Retrieval', resources: ['PyTorch Tutorials', 'Fast.ai Practical Deep Learning'] },
      { id: 'ai-m6', month: 6, title: 'Production AI Portfolio & Deployment', topics: ['FastAPI / REST serving', 'Model monitoring & guardrails', 'Technical storytelling'], weeklyGoals: ['Deploy 2 full-stack AI demos', 'Write architecture case studies'], practicalProject: 'Deployed End-to-End AI Application', resources: ['Full Stack Deep Learning', 'System Design Primer'] },
    ],
  },
  'Become a Data Analyst': {
    name: 'Become a Data Analyst',
    requiredSkills: ['SQL', 'Excel / Spreadsheets', 'Python or R', 'Data Visualization (Tableau/Power BI)', 'Statistics', 'Business Communication'],
    difficulty: 6.0,
    monthsToJobReady: 5,
    entrySalaryUsd: 70000,
    annualGrowthRate: 0.10,
    demandScore: 84,
    growthScore: 80,
    opportunityScore: 85,
    roles: ['Junior Data Analyst', 'Business Intelligence Analyst', 'Product Analyst', 'Operations Analyst'],
    challenges: ['Turning ambiguous business questions into clean metrics', 'Standing out among generalist spreadsheet applicants', 'Translating technical findings for non-technical stakeholders'],
    keyAdvantage: 'Accessible entry ramp with fast path to real business impact across industries.',
    keyTradeoff: 'Ceiling is lower than specialized ML unless progressing into analytics engineering.',
    roadmap: [
      { id: 'da-m1', month: 1, title: 'Spreadsheet Modeling & Analytical Thinking', topics: ['Pivot tables', 'Lookup & aggregation formulas', 'KPI framing'], weeklyGoals: ['Build 2 business KPI workbooks', 'Practice structured metric trees'], practicalProject: 'Retail Revenue & Retention Dashboard in Spreadsheets', resources: ['Google Data Analytics Certificate', 'ExcelJet'] },
      { id: 'da-m2', month: 2, title: 'SQL Mastery & Relational Databases', topics: ['Joins & CTEs', 'Window functions', 'Query optimization'], weeklyGoals: ['Solve 40 SQL analytical problems', 'Design a normalized sample schema'], practicalProject: 'E-Commerce Funnel & Cohort SQL Analysis', resources: ['Mode SQL Tutorial', 'PostgreSQL Docs'] },
      { id: 'da-m3', month: 3, title: 'Python for Data Analysis', topics: ['Pandas data cleaning', 'Missing data handling', 'Automated reporting scripts'], weeklyGoals: ['Automate weekly CSV cleaning', 'Write reproducible analysis notebooks'], practicalProject: 'Automated Customer Churn Diagnostic Script', resources: ['Pandas Docs', 'Kaggle Pandas Course'] },
      { id: 'da-m4', month: 4, title: 'BI Dashboards & Visual Storytelling', topics: ['Power BI / Tableau modeling', 'Chart selection', 'Executive summaries'], weeklyGoals: ['Publish 2 interactive dashboards', 'Practice 3-minute insight briefings'], practicalProject: 'Interactive Executive Operations Dashboard', resources: ['Storytelling with Data', 'Tableau Public'] },
      { id: 'da-m5', month: 5, title: 'Applied Statistics & A/B Testing', topics: ['Confidence intervals', 'Experiment design', 'Sample size & p-values'], weeklyGoals: ['Simulate 2 A/B test evaluations', 'Audit common experimentation pitfalls'], practicalProject: 'Product Experimentation & Conversion Report', resources: ['StatQuest', 'Evan Miller A/B Guide'] },
      { id: 'da-m6', month: 6, title: 'Capstone Case Studies & Interview Prep', topics: ['Portfolio curation', 'SQL live coding', 'Product sense cases'], weeklyGoals: ['Publish 3 end-to-end case studies', 'Run 4 mock analytical interviews'], practicalProject: 'Public Data Analytics Portfolio Website', resources: ['DataLemur', 'StrataScratch'] },
    ],
  },
  'Become a Full Stack Developer': {
    name: 'Become a Full Stack Developer',
    requiredSkills: ['HTML/CSS & Tailwind', 'JavaScript / TypeScript', 'React', 'Node.js / Express or Python APIs', 'SQL Databases', 'Git & Deployment'],
    difficulty: 7.2,
    monthsToJobReady: 7,
    entrySalaryUsd: 82000,
    annualGrowthRate: 0.12,
    demandScore: 88,
    growthScore: 86,
    opportunityScore: 89,
    roles: ['Full Stack Developer', 'Frontend Engineer', 'Backend Web Developer', 'Product Software Engineer'],
    challenges: ['Broad surface area spanning UI, APIs, databases, and DevOps', 'Debugging asynchronous state and security edge cases', 'Building production-grade projects beyond basic tutorials'],
    keyAdvantage: 'Highest versatility across startups, agencies, and product companies.',
    keyTradeoff: 'Requires balancing breadth across frontend and backend without staying shallow.',
    roadmap: [
      { id: 'fs-m1', month: 1, title: 'Modern Web Foundations & TypeScript', topics: ['Semantic HTML & CSS Grid/Flex', 'JavaScript ES6+', 'TypeScript fundamentals'], weeklyGoals: ['Build 3 responsive layouts', 'Complete TypeScript type exercises'], practicalProject: 'Responsive Interactive Portfolio & Component Kit', resources: ['MDN Web Docs', 'TypeScript Handbook'] },
      { id: 'fs-m2', month: 2, title: 'React & State Architecture', topics: ['Components & hooks', 'Data fetching & forms', 'Routing & accessibility'], weeklyGoals: ['Build a multi-view React app', 'Add keyboard navigation & form validation'], practicalProject: 'Personal Task & Habit Tracker SPA', resources: ['React Official Docs', 'Tailwind CSS Docs'] },
      { id: 'fs-m3', month: 3, title: 'Backend APIs & Authentication', topics: ['REST API design', 'Express / FastAPI', 'Password hashing & JWTs'], weeklyGoals: ['Build CRUD endpoints with validation', 'Write integration tests for auth routes'], practicalProject: 'Secure Multi-User REST API Service', resources: ['Express Docs', 'OWASP Auth Cheat Sheet'] },
      { id: 'fs-m4', month: 4, title: 'Relational Databases & Modeling', topics: ['PostgreSQL / SQLite', 'Schema normalization', 'Migrations & indexing'], weeklyGoals: ['Design 5-table relational schema', 'Practice parameterized queries'], practicalProject: 'Full-Stack Inventory & Order Ledger', resources: ['Use The Index Luke', 'PostgreSQL Tutorial'] },
      { id: 'fs-m5', month: 5, title: 'Testing, CI/CD & Cloud Deployment', topics: ['Automated tests', 'Environment configuration', 'Docker & cloud hosting'], weeklyGoals: ['Deploy full-stack app with live DB', 'Set up automated lint & build checks'], practicalProject: 'Production SaaS MVP with Live Deployment', resources: ['Render / Vercel Docs', 'Playwright Docs'] },
      { id: 'fs-m6', month: 6, title: 'System Design & Technical Interviews', topics: ['Caching & pagination', 'Data structures', 'Architecture walkthroughs'], weeklyGoals: ['Solve 20 coding patterns', 'Refine 2 flagship GitHub READMEs'], practicalProject: 'Documented Capstone Application & Case Study', resources: ['NeetCode', 'System Design Primer'] },
    ],
  },
  'Learn Cloud Computing': {
    name: 'Learn Cloud Computing',
    requiredSkills: ['Linux & Networking', 'AWS / GCP / Azure Core', 'Docker & Containers', 'Infrastructure as Code (Terraform)', 'CI/CD Pipelines', 'Monitoring & Security'],
    difficulty: 7.5,
    monthsToJobReady: 7,
    entrySalaryUsd: 86000,
    annualGrowthRate: 0.12,
    demandScore: 87,
    growthScore: 87,
    opportunityScore: 86,
    roles: ['Cloud Support Engineer', 'Junior DevOps Engineer', 'Cloud Infrastructure Associate', 'Site Reliability Trainee'],
    challenges: ['Managing cloud billing limits while practicing', 'High responsibility around uptime and IAM security', 'Often favors candidates with prior sysadmin or coding habits'],
    keyAdvantage: 'Strong enterprise resilience and high demand as companies modernize infrastructure.',
    keyTradeoff: 'Less visual feedback early on; heavily focused on configuration and reliability.',
    roadmap: [
      { id: 'cl-m1', month: 1, title: 'Linux, Shell & Networking Essentials', topics: ['Bash scripting', 'DNS, HTTP, TLS, Subnets', 'Process & permission management'], weeklyGoals: ['Configure SSH and firewall rules in VM', 'Automate backups with Bash'], practicalProject: 'Automated Linux Server Health Monitor Script', resources: ['Linux Journey', 'Cloudflare Learning Center'] },
      { id: 'cl-m2', month: 2, title: 'Core Cloud Platform & IAM', topics: ['Compute, storage, VPCs', 'Least-privilege IAM', 'Cost alerts & budgets'], weeklyGoals: ['Deploy a static + API stack in cloud', 'Audit IAM policies'], practicalProject: 'Multi-Tier Web Hosting Architecture with Budget Guardrails', resources: ['AWS Skill Builder', 'Google Cloud Skills Boost'] },
      { id: 'cl-m3', month: 3, title: 'Containers & Docker', topics: ['Dockerfiles & multi-stage builds', 'Docker Compose', 'Container networking'], weeklyGoals: ['Containerize a frontend + backend + DB app', 'Minimize image sizes'], practicalProject: 'Containerized Microservice Stack', resources: ['Docker Official Docs', 'Play with Docker'] },
      { id: 'cl-m4', month: 4, title: 'Infrastructure as Code (Terraform)', topics: ['Declarative state', 'Modules & variables', 'Reproducible environments'], weeklyGoals: ['Provision cloud resources with Terraform', 'Practice plan/apply/destroy lifecycle'], practicalProject: 'Terraform-Managed VPC & App Environment', resources: ['HashiCorp Learn', 'Terraform Registry'] },
      { id: 'cl-m5', month: 5, title: 'CI/CD, Logging & Observability', topics: ['GitHub Actions', 'Structured logging', 'Metrics & alerting'], weeklyGoals: ['Automate test-build-deploy pipeline', 'Configure health check alerts'], practicalProject: 'Zero-Downtime CI/CD Deployment Pipeline', resources: ['GitHub Actions Docs', 'Prometheus Docs'] },
      { id: 'cl-m6', month: 6, title: 'Certification & Architecture Labs', topics: ['High availability design', 'Disaster recovery drills', 'Cloud Solutions Architect prep'], weeklyGoals: ['Pass practice certification exams', 'Document 3 architecture diagrams'], practicalProject: 'Resilient Cloud Reference Architecture Portfolio', resources: ['AWS Certified Solutions Architect Guide', 'LearnCantrill'] },
    ],
  },
  'Learn Cybersecurity': {
    name: 'Learn Cybersecurity',
    requiredSkills: ['Networking & Protocols', 'Linux Internals', 'Web Security (OWASP)', 'Threat Detection & SIEM', 'Scripting (Python/Bash)', 'Incident Response'],
    difficulty: 8.0,
    monthsToJobReady: 8,
    entrySalaryUsd: 84000,
    annualGrowthRate: 0.13,
    demandScore: 89,
    growthScore: 88,
    opportunityScore: 85,
    roles: ['SOC Analyst (Tier 1)', 'Junior Security Analyst', 'Application Security Associate', 'Vulnerability Analyst'],
    challenges: ['True entry-level security roles often expect IT/networking foundations', 'Continuous threat landscape requires ongoing lab practice', 'High attention to detail and documentation discipline'],
    keyAdvantage: 'Mission-critical resilience across finance, healthcare, government, and tech.',
    keyTradeoff: 'Requires strong foundational IT & networking mastery before specialized security roles.',
    roadmap: [
      { id: 'cs-m1', month: 1, title: 'TCP/IP Networking & Operating Systems', topics: ['OSI model & packets', 'Wireshark analysis', 'Windows & Linux admin'], weeklyGoals: ['Inspect traffic captures', 'Harden a local Linux VM'], practicalProject: 'Network Traffic Baseline & Anomaly Lab', resources: ['Professor Messer Network+', 'Wireshark Docs'] },
      { id: 'cs-m2', month: 2, title: 'Security Fundamentals & Cryptography', topics: ['CIA triad', 'Hashing, TLS, PKI', 'Authentication protocols'], weeklyGoals: ['Complete cryptography labs', 'Audit password & token storage patterns'], practicalProject: 'TLS & Credential Security Audit Checklist', resources: ['CompTIA Security+ Objectives', 'CryptoHack'] },
      { id: 'cs-m3', month: 3, title: 'Web Application Security (OWASP Top 10)', topics: ['SQLi, XSS, CSRF, SSRF', 'Access control flaws', 'Secure code review'], weeklyGoals: ['Complete 10 ethical lab challenges', 'Patch vulnerabilities in sample apps'], practicalProject: 'Vulnerable Web App Remediation Report', resources: ['PortSwigger Web Security Academy', 'OWASP Top 10'] },
      { id: 'cs-m4', month: 4, title: 'Blue Team Monitoring & SIEM', topics: ['Log correlation', 'Alert triage', 'Detection rules'], weeklyGoals: ['Set up local Wazuh/ELK lab', 'Investigate simulated brute-force logs'], practicalProject: 'Home Lab SIEM Alerting & Triage Playbook', resources: ['LetsDefend', 'TryHackMe SOC Path'] },
      { id: 'cs-m5', month: 5, title: 'Python Security Automation', topics: ['Log parsing scripts', 'API security checks', 'Vulnerability report automation'], weeklyGoals: ['Write 2 security automation scripts', 'Parse JSON/syslog streams cleanly'], practicalProject: 'Automated Log Scanner & Alert Summarizer', resources: ['Automate the Boring Stuff', 'SANS Reading Room'] },
      { id: 'cs-m6', month: 6, title: 'Incident Response & Portfolio Labs', topics: ['Tabletop exercises', 'Executive reporting', 'Certification readiness'], weeklyGoals: ['Write 3 professional incident reports', 'Complete capstone CTF writeups'], practicalProject: 'Blue-Team Incident Investigation Dossier', resources: ['Blue Team Labs Online', 'NIST Incident Handling Guide'] },
    ],
  },
  'Pursue Higher Studies': {
    name: 'Pursue Higher Studies',
    requiredSkills: ['Academic Research & Writing', 'Domain Depth', 'Standardized Test Prep', 'Quantitative Reasoning', 'Project Leadership', 'Application Storytelling'],
    difficulty: 7.4,
    monthsToJobReady: 12,
    entrySalaryUsd: 95000,
    annualGrowthRate: 0.12,
    demandScore: 78,
    growthScore: 84,
    opportunityScore: 82,
    roles: ['Research Engineer', 'Specialist Graduate Engineer', 'Data Scientist (MS)', 'R&D Associate'],
    challenges: ['Tuition cost and 1.5–2 years of delayed full-time earnings', 'Competitive admissions and scholarship timelines', 'Risk of academic theory without practical industry internships'],
    keyAdvantage: 'Unlocks R&D roles, international mobility, and stronger long-term specialization.',
    keyTradeoff: 'Short-term opportunity cost in tuition and delayed salary inflows.',
    roadmap: [
      { id: 'hs-m1', month: 1, title: 'Program Shortlisting & Target Alignment', topics: ['MS/MTech/MBA goal mapping', 'ROI & funding analysis', 'Prerequisite audit'], weeklyGoals: ['Shortlist 10 target universities', 'Map deadlines and scholarship criteria'], practicalProject: 'Graduate Target & Financial ROI Matrix', resources: ['University Department Pages', 'Funding Databases'] },
      { id: 'hs-m2', month: 2, title: 'Standardized Exam Preparation (GRE/GATE/GMAT)', topics: ['Quantitative drills', 'Verbal reasoning', 'Timed mock pacing'], weeklyGoals: ['Take 2 diagnostic mocks', 'Log and review weak question patterns'], practicalProject: '8-Week Score Improvement Tracker', resources: ['Official ETS Prep', 'Khan Academy'] },
      { id: 'hs-m3', month: 3, title: 'Research / Capstone Portfolio Strengthening', topics: ['Literature review', 'Reproducible experiments', 'Technical paper writing'], weeklyGoals: ['Read 4 peer-reviewed papers', 'Build 1 research-grade project'], practicalProject: 'Technical Research Preprint or Capstone Study', resources: ['arXiv', 'Google Scholar'] },
      { id: 'hs-m4', month: 4, title: 'Statement of Purpose & Faculty Outreach', topics: ['Narrative cohesion', 'Research alignment', 'Recommender briefing'], weeklyGoals: ['Draft and iterate SOP 3 times', 'Prepare CV & recommender packets'], practicalProject: 'Tailored Application & SOP Portfolio', resources: ['Graduate Writing Centers', 'Faculty Lab Pages'] },
      { id: 'hs-m5', month: 5, title: 'Scholarship, Assistantship & Visa Planning', topics: ['TA/RA applications', 'Fellowship essays', 'Financial documentation'], weeklyGoals: ['Submit 5 scholarship applications', 'Prepare financial plan'], practicalProject: 'Funded Graduate Budget & Timeline', resources: ['University Financial Aid Offices'] },
      { id: 'hs-m6', month: 6, title: 'Pre-Graduate Technical Readiness', topics: ['Summer internship prep', 'Core math & coding bridge', 'Industry networking'], weeklyGoals: ['Connect with 5 alumni', 'Complete pre-term technical refresh'], practicalProject: 'Graduate Internship Readiness Dossier', resources: ['Alumni Networks', 'OpenCourseWare'] },
    ],
  },
  'Prepare for Government Jobs': {
    name: 'Prepare for Government Jobs',
    requiredSkills: ['Quantitative Aptitude', 'General Awareness & Policy', 'Analytical Reasoning', 'Structured Essay Writing', 'Time Management', 'Domain Core'],
    difficulty: 8.2,
    monthsToJobReady: 12,
    entrySalaryUsd: 54000,
    annualGrowthRate: 0.07,
    demandScore: 70,
    growthScore: 62,
    opportunityScore: 68,
    roles: ['Public Sector Officer', 'Civil / Administrative Trainee', 'Technical PSU Engineer', 'Policy & Operations Analyst'],
    challenges: ['Extremely high applicant-to-seat ratios', 'Multi-stage exam cycles spanning 12–24 months', 'Risk of skill stagnation if pivoting back to private industry later'],
    keyAdvantage: 'High job stability, structured benefits, and public-service impact.',
    keyTradeoff: 'Long uncertain exam cycles with lower early private-market portability.',
    roadmap: [
      { id: 'gv-m1', month: 1, title: 'Syllabus Mapping & Baseline Diagnostic', topics: ['Exam pattern audit', 'Previous 5-year paper analysis', 'Study schedule'], weeklyGoals: ['Solve 2 past papers timed', 'Identify high-weightage subjects'], practicalProject: 'Personal Exam Syllabus & Score Gap Tracker', resources: ['Official Exam Notifications', 'Standard Reference Texts'] },
      { id: 'gv-m2', month: 2, title: 'Core Foundation Subjects (Phase 1)', topics: ['Quantitative aptitude', 'Polity & economics basics', 'Daily current affairs'], weeklyGoals: ['Complete 200 practice questions/week', 'Maintain concise revision notes'], practicalProject: 'Structured Revision Compendium', resources: ['NCERT / Core Textbooks', 'Official Policy Briefs'] },
      { id: 'gv-m3', month: 3, title: 'Reasoning, Technical Core & Speed Drills', topics: ['Logical reasoning', 'Domain paper depth', 'Accuracy under pressure'], weeklyGoals: ['Run 3 timed sectional tests', 'Maintain error log'], practicalProject: 'Error-Log Mastery Workbook', resources: ['Test Series Banks', 'Standard Domain Guides'] },
      { id: 'gv-m4', month: 4, title: 'Descriptive Writing & Analytical Synthesis', topics: ['Structured essays', 'Policy evaluation', 'Data interpretation'], weeklyGoals: ['Write 4 timed essays/week', 'Peer or mentor review'], practicalProject: '20-Essay Policy & Governance Portfolio', resources: ['Editorial Archives', 'Official Reports'] },
      { id: 'gv-m5', month: 5, title: 'Full-Length Mock Cycles & Backup Skill Retention', topics: ['Full exam simulations', 'Revision sprints', 'Parallel transferable skill upkeep'], weeklyGoals: ['Take 2 full mocks weekly', 'Keep 3 hrs/wk for practical digital skills'], practicalProject: 'Mock Performance Analytics Sheet', resources: ['Mock Exam Portals'] },
      { id: 'gv-m6', month: 6, title: 'Interview / Personality Test Preparation', topics: ['Current policy defense', 'Situational judgment', 'Mock panels'], weeklyGoals: ['Complete 4 mock interviews', 'Review personal bio questions'], practicalProject: 'Interview Briefing & Current Affairs Binder', resources: ['Mock Interview Panels', 'Annual Economic Surveys'] },
    ],
  },
  'Start a Business': {
    name: 'Start a Business',
    requiredSkills: ['Customer Discovery', 'MVP Building', 'Unit Economics & Finance', 'Sales & Distribution', 'Product Iteration', 'Operations'],
    difficulty: 8.8,
    monthsToJobReady: 9,
    entrySalaryUsd: 48000,
    annualGrowthRate: 0.22,
    demandScore: 76,
    growthScore: 94,
    opportunityScore: 79,
    roles: ['Founder / Solo Entrepreneur', 'Micro-SaaS Builder', 'Technical Agency Lead', 'Product Founder'],
    challenges: ['High income volatility in Year 1–2', 'Wear-every-hat workload across sales, product, and support', 'High failure rate without disciplined customer validation'],
    keyAdvantage: 'Uncapped equity upside, autonomy, and accelerated real-world learning.',
    keyTradeoff: 'Substantial early income risk and zero guaranteed monthly salary.',
    roadmap: [
      { id: 'sb-m1', month: 1, title: 'Problem Discovery & Market Validation', topics: ['Customer interviews', 'Pain-point scoring', 'Competitor analysis'], weeklyGoals: ['Conduct 15 customer discovery calls', 'Validate willingness to pay'], practicalProject: 'Validated Problem & ICP Brief', resources: ['The Mom Test', 'Y Combinator Startup Library'] },
      { id: 'sb-m2', month: 2, title: 'Minimum Viable Offer & Landing Test', topics: ['Value proposition', 'Pricing experiments', 'Pre-orders / waitlist'], weeklyGoals: ['Launch a focused landing page', 'Acquire first 20 qualified leads'], practicalProject: 'Live Offer Page & Discovery Funnel', resources: ['Stripe Atlas Guides', 'Indie Hackers'] },
      { id: 'sb-m3', month: 3, title: 'MVP Build & First Paying Users', topics: ['Lean product scope', 'Onboarding flow', 'Direct user feedback'], weeklyGoals: ['Ship usable MVP in 3 weeks', 'Secure first 3–5 pilot users'], practicalProject: 'Working V1 Product or Service Delivery System', resources: ['Lean Startup', 'Product Hunt Ship'] },
      { id: 'sb-m4', month: 4, title: 'Sales, Distribution & Retention Loops', topics: ['Outbound & content', 'Conversion tracking', 'Customer support'], weeklyGoals: ['Test 2 repeatable acquisition channels', 'Fix top 3 churn reasons'], practicalProject: 'Repeatable Customer Acquisition Playbook', resources: ['Traction Book', 'YC Growth Lectures'] },
      { id: 'sb-m5', month: 5, title: 'Unit Economics, Legal & Financial Hygiene', topics: ['CAC vs LTV', 'Cash runway management', 'Contracts & compliance'], weeklyGoals: ['Build 12-month cashflow model', 'Establish clean invoicing & taxes'], practicalProject: '12-Month Unit Economics & Runway Model', resources: ['SBA Guides', 'YC Startup School'] },
      { id: 'sb-m6', month: 6, title: 'Scale Decisions & Systemization', topics: ['SOP documentation', 'Automation vs hiring', 'Partnership channels'], weeklyGoals: ['Document core delivery workflows', 'Evaluate profitability milestones'], practicalProject: '6-Month Growth & Operations Roadmap', resources: ['Founder Case Studies'] },
    ],
  },
  'Improve Communication Skills': {
    name: 'Improve Communication Skills',
    requiredSkills: ['Structured Speaking', 'Executive Writing', 'Active Listening', 'Storytelling & Persuasion', 'Technical Presentation', 'Interview Presence'],
    difficulty: 4.5,
    monthsToJobReady: 3,
    entrySalaryUsd: 74000,
    annualGrowthRate: 0.11,
    demandScore: 86,
    growthScore: 82,
    opportunityScore: 84,
    roles: ['Solutions Consultant', 'Product Specialist', 'Technical Account Manager', 'Team Lead Track'],
    challenges: ['Requires consistent live practice rather than passive reading', 'Harder to quantify on resumes without public artifacts', 'Must pair with core domain competence for maximum ROI'],
    keyAdvantage: 'Force-multiplier that accelerates promotions across every technical and business career.',
    keyTradeoff: 'Strongest when paired with a concrete technical or domain specialty.',
    roadmap: [
      { id: 'cm-m1', month: 1, title: 'Clarity & Structured Thinking', topics: ['Pyramid principle', 'Concise writing', 'Eliminating filler'], weeklyGoals: ['Write 3 structured 300-word briefs', 'Record and review 2-min talks'], practicalProject: '3 Concise Technical/Business Explainer Memos', resources: ['The Pyramid Principle', 'Toastmasters'] },
      { id: 'cm-m2', month: 2, title: 'Active Listening & Stakeholder Alignment', topics: ['Discovery questioning', 'Summarizing alignment', 'Handling objections'], weeklyGoals: ['Practice structured feedback in 3 meetings', 'Summarize complex discussions'], practicalProject: 'Stakeholder Interview & Synthesis Case', resources: ['Crucial Conversations', 'Harvard Business Review'] },
      { id: 'cm-m3', month: 3, title: 'Persuasive Presentations & Visual Storytelling', topics: ['Slide minimalism', 'Executive pacing', 'Data narrative'], weeklyGoals: ['Deliver a 10-minute presentation', 'Run Q&A rehearsal'], practicalProject: 'Recorded 10-Minute Capstone Talk', resources: ['Resonate by Nancy Duarte', 'TED Masterclass'] },
      { id: 'cm-m4', month: 4, title: 'Negotiation & Difficult Conversations', topics: ['BATNA & anchoring', 'Salary & scope negotiation', 'Constructive conflict'], weeklyGoals: ['Roleplay 2 negotiation scenarios', 'Document clear agreement criteria'], practicalProject: 'Career & Compensation Negotiation Playbook', resources: ['Never Split the Difference', 'PON Harvard'] },
      { id: 'cm-m5', month: 5, title: 'Interview & Leadership Presence', topics: ['STAR behavioral mastery', 'Cross-functional facilitation', 'Async clarity'], weeklyGoals: ['Complete 4 mock behavioral interviews', 'Lead a group project sync'], practicalProject: 'Curated Behavioral & Leadership Story Bank', resources: ['Mock Interview Guides'] },
      { id: 'cm-m6', month: 6, title: 'Public Writing & Professional Brand', topics: ['Publishing case studies', 'Community speaking', 'Mentoring juniors'], weeklyGoals: ['Publish 2 long-form articles', 'Give 1 lightning talk'], practicalProject: 'Public Thought-Leadership Portfolio', resources: ['Writing Well by Zinsser'] },
    ],
  },
  'Develop Programming Skills': {
    name: 'Develop Programming Skills',
    requiredSkills: ['Core Language Fluency (Python/TS)', 'Data Structures & Algorithms', 'Debugging & Testing', 'Git Collaboration', 'API Consumption', 'Clean Architecture'],
    difficulty: 6.5,
    monthsToJobReady: 6,
    entrySalaryUsd: 78000,
    annualGrowthRate: 0.12,
    demandScore: 87,
    growthScore: 86,
    opportunityScore: 88,
    roles: ['Junior Software Developer', 'Automation Engineer', 'QA / SDET Engineer', 'Backend Trainee'],
    challenges: ['Moving from syntax tutorials to solving blank-screen problems', 'Building debugging patience for real-world errors', 'Sustaining daily coding deliberate practice'],
    keyAdvantage: 'Foundational skill that opens doors into AI, web, cloud, and automation.',
    keyTradeoff: 'Needs specialization into a domain (web, AI, data, backend) by Month 4–6.',
    roadmap: [
      { id: 'pr-m1', month: 1, title: 'Syntax, Logic & Control Flow', topics: ['Variables, loops, functions', 'Debugging fundamentals', 'Git basics'], weeklyGoals: ['Code 60 mins daily', 'Solve 20 foundational problems'], practicalProject: 'Interactive Terminal Utility Suite', resources: ['CS50x', 'Exercism'] },
      { id: 'pr-m2', month: 2, title: 'Data Structures & Problem Solving', topics: ['Arrays, hash maps, sets', 'Stacks, queues, recursion', 'Time complexity'], weeklyGoals: ['Solve 15 medium pattern problems', 'Explain complexity out loud'], practicalProject: 'Algorithmic Puzzle Solver & Benchmark Tool', resources: ['NeetCode Roadmap', 'Visualgo'] },
      { id: 'pr-m3', month: 3, title: 'Object-Oriented & Modular Design', topics: ['Modules & interfaces', 'Error handling', 'Unit testing'], weeklyGoals: ['Write unit tests for every module', 'Refactor an earlier project'], practicalProject: 'Tested Personal Finance CLI Ledger', resources: ['Refactoring Guru', 'Pytest / Vitest Docs'] },
      { id: 'pr-m4', month: 4, title: 'Working with APIs, Files & Databases', topics: ['HTTP requests & JSON', 'SQLite persistence', 'Async programming'], weeklyGoals: ['Consume 2 public REST APIs', 'Persist state in SQLite'], practicalProject: 'API Aggregator with Local SQLite Cache', resources: ['MDN Fetch Guide', 'SQLite Docs'] },
      { id: 'pr-m5', month: 5, title: 'Collaborative Engineering & Code Review', topics: ['Branching & PRs', 'Linting & formatting', 'Documentation'], weeklyGoals: ['Contribute PRs or peer reviews', 'Automate test checks'], practicalProject: 'Open-Source Style Team Repository Project', resources: ['Conventional Commits', 'GitHub Flow'] },
      { id: 'pr-m6', month: 6, title: 'Specialization Bridge & Technical Interviews', topics: ['Track selection (AI/Web/Backend)', 'Live coding practice', 'Portfolio showcase'], weeklyGoals: ['Complete 4 timed coding interviews', 'Ship 1 flagship capstone'], practicalProject: 'Deployed Flagship Software Project', resources: ['LeetCode Patterns', 'Tech Interview Handbook'] },
    ],
  },
};

function buildCustomSpec(customTitle: string): PathSpec {
  const cleanTitle = customTitle.trim() || 'Custom Career & Skill Path';
  return {
    name: cleanTitle,
    requiredSkills: ['Core Domain Knowledge', 'Applied Technical Tooling', 'Portfolio Execution', 'Analytical Problem Solving', 'Communication & Synthesis'],
    difficulty: 7.0,
    monthsToJobReady: 6,
    entrySalaryUsd: 78000,
    annualGrowthRate: 0.11,
    demandScore: 82,
    growthScore: 84,
    opportunityScore: 82,
    roles: [`${cleanTitle} Specialist`, 'Associate Strategist / Builder', 'Domain Project Lead', 'Independent Consultant'],
    challenges: ['Defining clear milestones without a standardized syllabus', 'Validating real-world demand for the chosen niche', 'Maintaining steady weekly execution'],
    keyAdvantage: 'Tailored directly to your personal goals and differentiated positioning.',
    keyTradeoff: 'Requires self-directed structure and explicit milestone tracking.',
    roadmap: [
      { id: 'cu-m1', month: 1, title: 'Domain Mapping & Baseline Assessment', topics: ['Core terminology', 'Skill gap audit', 'Weekly routine design'], weeklyGoals: ['Interview or study 3 practitioners', 'Set measurable 90-day target'], practicalProject: 'Personal Skill Gap & Learning Charter', resources: ['Industry Reports', 'Practitioner Blogs'] },
      { id: 'cu-m2', month: 2, title: 'Foundational Tools & Theory', topics: ['Core workflows', 'Primary tools', 'Daily deliberate drills'], weeklyGoals: ['Complete 10 hours of focused study/week', 'Document key concepts'], practicalProject: 'Foundational Practice Workbook', resources: ['Curated MOOCs', 'Official Docs'] },
      { id: 'cu-m3', month: 3, title: 'Guided Applied Practice', topics: ['Small case simulations', 'Debugging bottlenecks', 'Peer feedback'], weeklyGoals: ['Finish 2 mini-projects', 'Request feedback from a peer/mentor'], practicalProject: 'Applied Mini-Case Portfolio Piece', resources: ['Community Forums', 'Open Datasets'] },
      { id: 'cu-m4', month: 4, title: 'Intermediate Execution & Integration', topics: ['Cross-functional workflows', 'Quality standards', 'Efficiency metrics'], weeklyGoals: ['Build an end-to-end deliverable', 'Benchmark quality against pros'], practicalProject: 'End-to-End Intermediate Capstone', resources: ['Case Study Archives'] },
      { id: 'cu-m5', month: 5, title: 'Real-World Validation & Portfolio Polish', topics: ['Public showcase', 'Storytelling', 'Mock evaluations'], weeklyGoals: ['Publish portfolio artifact', 'Run 2 real-world tests or interviews'], practicalProject: 'Publicly Documented Flagship Deliverable', resources: ['Portfolio Templates'] },
      { id: 'cu-m6', month: 6, title: 'Career Transition & Next-Horizon Plan', topics: ['Target outreach', 'Role positioning', 'Continuous learning loop'], weeklyGoals: ['Apply or pitch to 10 aligned targets', 'Iterate from feedback'], practicalProject: '6-Month Launch & Growth Dossier', resources: ['Career Guides'] },
    ],
  };
}

export function resolvePathSpec(decision: string, customDecision?: string): PathSpec {
  if (decision === 'Custom Decision' || !PATH_SPECS[decision]) {
    return buildCustomSpec(customDecision || decision);
  }
  return PATH_SPECS[decision];
}

function normalizeSkillTokens(profile: UserProfile, extraSkills?: string[]): string[] {
  const all = [
    ...(profile.programmingLanguages || []),
    ...(profile.technicalSkills || []),
    ...(profile.otherSkills || []),
    ...(profile.careerInterests || []),
    ...(extraSkills || []),
  ];
  return Array.from(new Set(all.map((s) => s.trim().toLowerCase()).filter(Boolean)));
}

function clamp(num: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, num));
}

export function runRuleBasedSimulation(
  profile: UserProfile,
  decision: string,
  customDecision: string | undefined,
  horizonYears: SimulationHorizon,
  overrideSkills?: string[]
): SimulationResult {
  const spec = resolvePathSpec(decision, customDecision);
  const userSkills = normalizeSkillTokens(profile, overrideSkills);
  const locMult = getLocationMultiplier(profile.country || 'United States');

  // 1. Skill compatibility calculation (transparent keyword overlap + communication factor)
  let matchedCount = 0;
  const additionalSkillsNeeded: string[] = [];
  for (const req of spec.requiredSkills) {
    const reqTokens = req.toLowerCase().split(/[\s/&(),]+/).filter((t) => t.length > 2);
    const hasMatch = userSkills.some((us) =>
      reqTokens.some((rt) => us.includes(rt) || rt.includes(us))
    );
    if (hasMatch) {
      matchedCount += 1;
    } else {
      additionalSkillsNeeded.push(req);
    }
  }

  const overlapRatio = spec.requiredSkills.length > 0 ? matchedCount / spec.requiredSkills.length : 0.3;
  const commBonus = ((profile.communicationSkills || 6) - 5) * 2.2;
  const projectBonus = Math.min(14, (profile.projectExperienceCount || 0) * 3.5);
  const currentSkillScore = Math.round(clamp(28 + overlapRatio * 42 + projectBonus + commBonus, 18, 92));
  const skillCompatibilityScore = Math.round(clamp(35 + overlapRatio * 48 + commBonus, 25, 96));

  // 2. Study velocity & consistency scoring
  const studyHours = clamp(profile.dailyStudyHours || 1, 0.25, 12);
  const consistency = clamp(profile.learningConsistency || 50, 5, 100);
  const screenPenalty = Math.max(0, ((profile.dailyScreenTime || 5) - 7) * 1.8);
  const velocityFactor = clamp((studyHours / 3.5) * 0.55 + (consistency / 100) * 0.45 - screenPenalty / 100, 0.25, 1.35);

  const readinessScore = Math.round(
    clamp(currentSkillScore * 0.42 + velocityFactor * 44 + Math.min(12, (profile.onlineCourseCount || 0) * 2.5), 22, 97)
  );

  const projectedSkillScore = Math.round(
    clamp(currentSkillScore + (100 - currentSkillScore) * clamp(0.32 + velocityFactor * 0.35 + horizonYears * 0.04, 0.25, 0.88), 35, 98)
  );

  // 3. Year-wise progression & salary modeling
  const baseEntry = Math.round(spec.entrySalaryUsd * locMult * (0.86 + (readinessScore / 100) * 0.28));
  const yearlyProgression: YearlyProgressionPoint[] = [];
  const totalPoints = horizonYears;

  for (let yr = 1; yr <= totalPoints; yr++) {
    const progressFrac = yr / totalPoints;
    const skillAtYear = Math.round(
      clamp(currentSkillScore + (projectedSkillScore - currentSkillScore) * Math.pow(progressFrac, 0.72), currentSkillScore, 99)
    );
    const readinessAtYear = Math.round(
      clamp(readinessScore + (96 - readinessScore) * Math.pow(progressFrac, 0.8) * velocityFactor * 0.85, readinessScore, 98)
    );

    const compoundReal = Math.pow(1 + spec.annualGrowthRate * (0.75 + velocityFactor * 0.35), yr - 1);
    const compoundOpt = Math.pow(1 + (spec.annualGrowthRate + 0.05) * 1.15, yr - 1);
    const compoundChal = Math.pow(1 + Math.max(0.03, spec.annualGrowthRate - 0.05), yr - 1);

    const realisticSalaryUsd = Math.round((baseEntry * compoundReal) / 500) * 500;
    const optimisticSalaryUsd = Math.round((baseEntry * 1.18 * compoundOpt) / 500) * 500;
    const challengingSalaryUsd = Math.round((baseEntry * 0.78 * compoundChal) / 500) * 500;

    let milestone = 'Skill Foundation & Portfolio Execution';
    if (yr === 1) milestone = `Core ${spec.name.replace('Learn ', '').replace('Become a ', '')} Readiness`;
    else if (yr === 2) milestone = 'Entry Role Execution & Production Ownership';
    else if (yr === 3) milestone = 'Mid-Level Specialization & Domain Impact';
    else if (yr >= 4 && yr <= 6) milestone = 'Senior Contributor / Technical Leadership';
    else if (yr > 6) milestone = 'Principal / Strategic Architecture & Advisory';

    yearlyProgression.push({
      year: yr,
      label: `Year ${yr}`,
      skillScore: skillAtYear,
      readinessScore: readinessAtYear,
      realisticSalaryUsd,
      optimisticSalaryUsd,
      challengingSalaryUsd,
      milestone,
    });
  }

  const finalPoint = yearlyProgression[yearlyProgression.length - 1];
  const optMin = Math.round(finalPoint.optimisticSalaryUsd * 0.92);
  const optMax = Math.round(finalPoint.optimisticSalaryUsd * 1.15);
  const realMin = Math.round(finalPoint.realisticSalaryUsd * 0.9);
  const realMax = Math.round(finalPoint.realisticSalaryUsd * 1.1);
  const chalMin = Math.round(finalPoint.challengingSalaryUsd * 0.85);
  const chalMax = Math.round(finalPoint.challengingSalaryUsd * 1.05);

  const scenarios: ScenarioDetail[] = [
    {
      type: 'Optimistic',
      careerSituation: `With sustained ${Math.max(studyHours, 2.5).toFixed(1)}h+ daily deliberate practice and strong project visibility over ${horizonYears} year(s), you could progress rapidly into ${spec.roles[0]} and advance toward senior responsibility.`,
      skillDevelopment: `Mastery across ${spec.requiredSkills.slice(0, 4).join(', ')} paired with deployed portfolio artifacts and strong interview fluency.`,
      learningProgressScore: Math.round(clamp(projectedSkillScore + 8, 55, 99)),
      employmentPossibilities: spec.roles.slice(0, 3),
      salaryRangeMinUsd: optMin,
      salaryRangeMaxUsd: optMax,
      challenges: ['Preventing burnout during intense skill sprints', 'Choosing depth over chasing every new framework'],
      recommendedNextSteps: [
        `Complete Month 1–2 milestones (${spec.roadmap[0]?.title}) with public GitHub documentation`,
        'Build 2 measurable end-to-end projects solving real problems',
        'Seek mock interviews and peer code/work reviews monthly',
      ],
    },
    {
      type: 'Realistic',
      careerSituation: `At your current pace (${studyHours}h/day study, ${consistency}% consistency), you can steadily bridge core skill gaps and qualify for ${spec.roles[1] || spec.roles[0]} within ${Math.max(4, Math.round(spec.monthsToJobReady / Math.max(0.6, velocityFactor)))} months, compounding over ${horizonYears} year(s).`,
      skillDevelopment: `Solid working proficiency in ${spec.requiredSkills.slice(0, 3).join(', ')}, with targeted improvement needed in ${additionalSkillsNeeded.slice(0, 2).join(', ') || 'applied production projects'}.`,
      learningProgressScore: projectedSkillScore,
      employmentPossibilities: spec.roles,
      salaryRangeMinUsd: realMin,
      salaryRangeMaxUsd: realMax,
      challenges: spec.challenges.slice(0, 2),
      recommendedNextSteps: [
        `Increase weekly consistency from ${consistency}% toward 75%+ with fixed calendar blocks`,
        `Focus first on bridging: ${additionalSkillsNeeded.slice(0, 2).join(' & ') || 'capstone portfolio depth'}`,
        'Track completed roadmap modules weekly to avoid tutorial loops',
      ],
    },
    {
      type: 'Challenging',
      careerSituation: `If study consistency drops below 35% or learning remains purely passive without portfolio projects, transitioning into ${spec.roles[0]} could stall, keeping compensation near entry/adjacent support tiers over ${horizonYears} year(s).`,
      skillDevelopment: `Fragmented surface familiarity across tools without enough practical retention or interview readiness.`,
      learningProgressScore: Math.round(clamp(currentSkillScore + 12, 25, 68)),
      employmentPossibilities: ['Adjacent Support / Trainee Roles', 'Internship / Apprenticeship Track', 'Extended Upskilling Phase'],
      salaryRangeMinUsd: chalMin,
      salaryRangeMaxUsd: chalMax,
      challenges: [
        'Prolonged tutorial fatigue without shipping standalone projects',
        'High screen distraction eroding deep-focus study blocks',
        ...spec.challenges.slice(0, 1),
      ],
      recommendedNextSteps: [
        'Reduce passive course watching; spend 60% of study time building small exercises',
        'Commit to a realistic 45-minute daily minimum rather than sporadic weekend cramming',
        'Pair with a study partner or accountability tracker',
      ],
    },
  ];

  const experienceLevelLabel =
    readinessScore >= 78
      ? 'Strong Ready Foundation'
      : readinessScore >= 56
      ? 'Developing Transitional Profile'
      : 'Early Foundational Stage';

  return {
    decision: spec.name,
    customDecision: decision === 'Custom Decision' ? customDecision : undefined,
    horizonYears,
    readinessScore,
    skillCompatibilityScore,
    currentSkillScore,
    projectedSkillScore,
    experienceLevelLabel,
    shortTermSummary: `Months 1–6: Focus on core fundamentals (${spec.requiredSkills.slice(0, 3).join(', ')}) and shipping 1–2 portfolio projects at ${studyHours}h/day.`,
    mediumTermSummary: `Years 1–3: Transition into ${spec.roles[0]} / ${spec.roles[1] || spec.roles[0]}, accumulate production experience, and deepen specialization.`,
    longTermSummary: `Years 3–${horizonYears}: Compound domain authority toward senior/lead roles with estimated baseline compensation reaching $${finalPoint.realisticSalaryUsd.toLocaleString()}/yr (${profile.country || 'United States'} market baseline).`,
    skillsRequired: spec.requiredSkills,
    additionalSkillsNeeded,
    possibleRoles: spec.roles,
    challenges: spec.challenges,
    yearlyProgression,
    scenarios,
    roadmapPreview: spec.roadmap,
    recommendations: [
      `Prioritize ${additionalSkillsNeeded[0] || spec.requiredSkills[0]} over the next 30 days to maximize compatibility.`,
      `Protect ${Math.max(1.5, studyHours).toFixed(1)}h of distraction-free study daily (current screen time: ${profile.dailyScreenTime}h/day).`,
      `Ship at least ${Math.max(2, (profile.projectExperienceCount || 0) + 2)} documented projects before active job applications.`,
    ],
    methodologyNote:
      'Quantitative scores and salary curves are generated by a transparent rule-based heuristic model using your stated skills, daily study hours, consistency, and regional baseline multipliers. These are illustrative model estimates, not statistically guaranteed outcomes.',
  };
}

export function runWhatIfSimulation(
  profile: UserProfile,
  habitsA: HabitConfig,
  habitsB: HabitConfig,
  horizonYears: SimulationHorizon
): WhatIfResult {
  const profileA: UserProfile = {
    ...profile,
    dailyStudyHours: habitsA.dailyStudyHours,
    learningConsistency: habitsA.learningConsistency,
    projectExperienceCount: habitsA.projectExperienceCount,
  };
  const profileB: UserProfile = {
    ...profile,
    dailyStudyHours: habitsB.dailyStudyHours,
    learningConsistency: habitsB.learningConsistency,
    projectExperienceCount: habitsB.projectExperienceCount,
  };

  const scenarioA = runRuleBasedSimulation(profileA, habitsA.decision, habitsA.decision, horizonYears, habitsA.skills);
  const scenarioB = runRuleBasedSimulation(profileB, habitsB.decision, habitsB.decision, horizonYears, habitsB.skills);

  const studyDelta = Number((habitsB.dailyStudyHours - habitsA.dailyStudyHours).toFixed(1));
  const consistencyDelta = habitsB.learningConsistency - habitsA.learningConsistency;
  const projectDelta = habitsB.projectExperienceCount - habitsA.projectExperienceCount;
  const skillDiff = habitsB.skills.filter((s) => !habitsA.skills.map((x) => x.toLowerCase()).includes(s.toLowerCase()));

  const assumptionDrivers: AssumptionDriver[] = [
    {
      factor: 'Daily Study Hours',
      currentLabel: `${habitsA.dailyStudyHours} hrs/day`,
      improvedLabel: `${habitsB.dailyStudyHours} hrs/day`,
      impactExplanation:
        studyDelta >= 0
          ? `Adding ${studyDelta} hr/day compounds into ~${Math.round(studyDelta * 365)} extra focused hours per year, accelerating job readiness.`
          : `Reducing daily study by ${Math.abs(studyDelta)} hr/day slows skill accumulation across the ${horizonYears}-year horizon.`,
      scoreDelta: Math.round(studyDelta * 6.5),
    },
    {
      factor: 'Learning Consistency',
      currentLabel: `${habitsA.learningConsistency}%`,
      improvedLabel: `${habitsB.learningConsistency}%`,
      impactExplanation:
        consistencyDelta >= 0
          ? `+${consistencyDelta}% consistency cuts knowledge decay and keeps weekly project momentum intact.`
          : `${consistencyDelta}% lower consistency increases gaps between study sessions.`,
      scoreDelta: Math.round(consistencyDelta * 0.28),
    },
    {
      factor: 'Skill Stack & Projects',
      currentLabel: `${habitsA.skills.length} skills · ${habitsA.projectExperienceCount} projects`,
      improvedLabel: `${habitsB.skills.length} skills · ${habitsB.projectExperienceCount} projects`,
      impactExplanation:
        skillDiff.length > 0 || projectDelta > 0
          ? `Adding ${skillDiff.join(', ') || 'targeted skills'} and ${Math.max(0, projectDelta)} project(s) directly raises employer compatibility.`
          : 'Skill breadth and portfolio depth remain comparable between scenarios.',
      scoreDelta: Math.round(skillDiff.length * 4 + projectDelta * 3.5),
    },
  ];

  if (habitsA.decision !== habitsB.decision) {
    assumptionDrivers.push({
      factor: 'Career Path Pivot',
      currentLabel: habitsA.decision,
      improvedLabel: habitsB.decision,
      impactExplanation: `Switching target path shifts required skill overlap, market demand weighting, and baseline salary growth rate.`,
      scoreDelta: scenarioB.readinessScore - scenarioA.readinessScore,
    });
  }

  const endA = scenarioA.yearlyProgression[scenarioA.yearlyProgression.length - 1];
  const endB = scenarioB.yearlyProgression[scenarioB.yearlyProgression.length - 1];
  const salaryDiff = (endB?.realisticSalaryUsd || 0) - (endA?.realisticSalaryUsd || 0);
  const readinessDiff = scenarioB.readinessScore - scenarioA.readinessScore;

  const summaryInsight = `Under Scenario B assumptions, career readiness shifts by ${readinessDiff >= 0 ? '+' : ''}${readinessDiff} points (${scenarioA.readinessScore} → ${scenarioB.readinessScore}) and ${horizonYears}-year illustrative realistic compensation shifts by ${salaryDiff >= 0 ? '+' : '-'}$${Math.abs(salaryDiff).toLocaleString()}/yr.`;

  return {
    horizonYears,
    scenarioA,
    scenarioB,
    assumptionDrivers,
    summaryInsight,
  };
}

export function runDecisionComparison(
  profile: UserProfile,
  decisions: string[],
  horizonYears: SimulationHorizon
): ComparisonResponse {
  const uniqueDecisions = Array.from(new Set(decisions.filter(Boolean))).slice(0, 4);
  const items: DecisionComparisonMetrics[] = uniqueDecisions.map((dec) => {
    const spec = resolvePathSpec(dec);
    const sim = runRuleBasedSimulation(profile, dec, undefined, horizonYears);
    const year5Point = sim.yearlyProgression[Math.min(4, sim.yearlyProgression.length - 1)];
    return {
      decision: spec.name,
      requiredSkills: spec.requiredSkills,
      learningDifficulty: spec.difficulty,
      learningDurationMonths: spec.monthsToJobReady,
      careerOpportunitiesScore: spec.opportunityScore,
      entrySalaryUsd: sim.yearlyProgression[0]?.realisticSalaryUsd || spec.entrySalaryUsd,
      year5SalaryUsd: year5Point?.realisticSalaryUsd || spec.entrySalaryUsd,
      careerGrowthScore: spec.growthScore,
      industryDemandScore: spec.demandScore,
      personalCompatibilityScore: sim.skillCompatibilityScore,
      keyAdvantage: spec.keyAdvantage,
      keyTradeoff: spec.keyTradeoff,
    };
  });

  const yearlyComparison: Array<Record<string, number | string>> = [];
  for (let yr = 1; yr <= horizonYears; yr++) {
    const row: Record<string, number | string> = { year: `Year ${yr}` };
    for (const dec of uniqueDecisions) {
      const sim = runRuleBasedSimulation(profile, dec, undefined, horizonYears);
      const pt = sim.yearlyProgression.find((p) => p.year === yr);
      row[dec] = pt ? pt.realisticSalaryUsd : 0;
    }
    yearlyComparison.push(row);
  }

  const bestFit = [...items].sort(
    (a, b) =>
      b.personalCompatibilityScore * 0.45 + b.industryDemandScore * 0.35 + b.careerGrowthScore * 0.2 -
      (a.personalCompatibilityScore * 0.45 + a.industryDemandScore * 0.35 + a.careerGrowthScore * 0.2)
  )[0];

  const recommendation = bestFit
    ? `Based on your current skills and ${horizonYears}-year horizon, "${bestFit.decision}" ranks highest in combined compatibility (${bestFit.personalCompatibilityScore}/100) and market demand (${bestFit.industryDemandScore}/100). If you prefer lower initial difficulty, compare learning duration (${bestFit.learningDurationMonths} months) against your weekly study capacity.`
    : 'Select at least two paths to compare.';

  return {
    title: items.map((i) => i.decision.replace('Learn ', '').replace('Become a ', '')).join(' vs '),
    horizonYears,
    items,
    yearlyComparison,
    recommendation,
  };
}

export function runFinancialProjection(req: FinancialProjectionRequest): FinancialProjectionResponse {
  const spec = resolvePathSpec(req.careerChoice);
  const locMult = getLocationMultiplier(req.location || 'United States');

  const expMultMap: Record<FinancialProjectionRequest['experienceLevel'], number> = {
    'Student / Fresher': 0.92,
    'Junior (1-2 yrs)': 1.08,
    'Mid-Level (3-5 yrs)': 1.38,
    'Senior (5+ yrs)': 1.72,
  };
  const expMult = expMultMap[req.experienceLevel] || 1.0;
  const studyBoost = clamp(0.88 + (req.dailyStudyHours / 4) * 0.22, 0.85, 1.2);

  const startingSalaryUsd = Math.round((spec.entrySalaryUsd * locMult * expMult * studyBoost) / 500) * 500;
  const growth = spec.annualGrowthRate;

  const calcYear = (yrs: number, mult: number) =>
    Math.round((startingSalaryUsd * mult * Math.pow(1 + growth, yrs)) / 500) * 500;

  const year3SalaryUsd = calcYear(3, 1.0);
  const year5SalaryUsd = calcYear(5, 1.0);
  const year10SalaryUsd = calcYear(10, 0.96);

  const yearlySeries = [0, 1, 2, 3, 5, 7, 10].map((yr) => ({
    year: yr === 0 ? 'Start' : `Yr ${yr}`,
    conservative: yr === 0 ? Math.round(startingSalaryUsd * 0.84) : calcYear(yr, 0.82),
    baseline: yr === 0 ? startingSalaryUsd : calcYear(yr, 1.0),
    accelerated: yr === 0 ? Math.round(startingSalaryUsd * 1.15) : calcYear(yr, 1.22),
  }));

  return {
    careerChoice: spec.name,
    location: req.location,
    locationMultiplier: locMult,
    experienceLevel: req.experienceLevel,
    currentIncomeUsd: req.currentAnnualIncomeUsd,
    startingSalaryUsd,
    year3SalaryUsd,
    year5SalaryUsd,
    year10SalaryUsd,
    yearlySeries,
    assumptionsUsed: [
      `Base track reference (${spec.name}): $${spec.entrySalaryUsd.toLocaleString()} US entry benchmark`,
      `Regional market index (${req.location}): ${locMult}x multiplier`,
      `Experience adjustment (${req.experienceLevel}): ${expMult}x multiplier`,
      `Study acceleration (${req.dailyStudyHours} hrs/day): ${studyBoost.toFixed(2)}x readiness factor`,
      `Illustrative annual compounding rate: ${(growth * 100).toFixed(1)}% baseline progression`,
    ],
  };
}
