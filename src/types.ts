export interface UserAccount {
  id: number;
  name: string;
  email: string;
  createdAt: string;
}

export interface UserProfile {
  // Personal information
  name: string;
  age: number;
  country: string;
  educationLevel: string;
  currentAcademicYear: string;

  // Educational information
  degree: string;
  branch: string;
  cgpa: string;
  graduationYear: string;

  // Skills
  programmingLanguages: string[];
  technicalSkills: string[];
  communicationSkills: number; // 1 to 10
  otherSkills: string[];

  // Current habits
  dailyStudyHours: number;
  dailyScreenTime: number;
  learningConsistency: number; // 0 to 100
  projectExperienceCount: number;
  onlineCourseCount: number;

  // Career information
  careerGoal: string;
  expectedSalaryUsd: number;
  preferredIndustry: string;
  careerInterests: string[];
}

export const PREDEFINED_DECISIONS = [
  'Learn Artificial Intelligence',
  'Become a Data Analyst',
  'Become a Full Stack Developer',
  'Learn Cloud Computing',
  'Learn Cybersecurity',
  'Pursue Higher Studies',
  'Prepare for Government Jobs',
  'Start a Business',
  'Improve Communication Skills',
  'Develop Programming Skills',
  'Custom Decision',
] as const;

export type DecisionChoice = (typeof PREDEFINED_DECISIONS)[number];
export type SimulationHorizon = 1 | 3 | 5 | 10;

export interface ScenarioDetail {
  type: 'Optimistic' | 'Realistic' | 'Challenging';
  careerSituation: string;
  skillDevelopment: string;
  learningProgressScore: number;
  employmentPossibilities: string[];
  salaryRangeMinUsd: number;
  salaryRangeMaxUsd: number;
  challenges: string[];
  recommendedNextSteps: string[];
}

export interface YearlyProgressionPoint {
  year: number;
  label: string;
  skillScore: number;
  readinessScore: number;
  realisticSalaryUsd: number;
  optimisticSalaryUsd: number;
  challengingSalaryUsd: number;
  milestone: string;
}

export interface RoadmapModule {
  id: string;
  month: number;
  title: string;
  topics: string[];
  weeklyGoals: string[];
  practicalProject: string;
  resources: string[];
  completed?: boolean;
}

export interface SimulationResult {
  id?: number;
  decision: string;
  customDecision?: string;
  horizonYears: SimulationHorizon;
  createdAt?: string;
  readinessScore: number;
  skillCompatibilityScore: number;
  currentSkillScore: number;
  projectedSkillScore: number;
  experienceLevelLabel: string;
  shortTermSummary: string;
  mediumTermSummary: string;
  longTermSummary: string;
  skillsRequired: string[];
  additionalSkillsNeeded: string[];
  possibleRoles: string[];
  challenges: string[];
  yearlyProgression: YearlyProgressionPoint[];
  scenarios: ScenarioDetail[];
  roadmapPreview: RoadmapModule[];
  recommendations: string[];
  aiSynthesis?: string | null;
  aiError?: string | null;
  methodologyNote: string;
}

export interface HabitConfig {
  dailyStudyHours: number;
  learningConsistency: number;
  skills: string[];
  projectExperienceCount: number;
  decision: string;
}

export interface AssumptionDriver {
  factor: string;
  currentLabel: string;
  improvedLabel: string;
  impactExplanation: string;
  scoreDelta: number;
}

export interface WhatIfResult {
  horizonYears: SimulationHorizon;
  scenarioA: SimulationResult;
  scenarioB: SimulationResult;
  assumptionDrivers: AssumptionDriver[];
  summaryInsight: string;
  aiInsight?: string | null;
  aiError?: string | null;
}

export interface DecisionComparisonMetrics {
  decision: string;
  requiredSkills: string[];
  learningDifficulty: number; // 1-10
  learningDurationMonths: number;
  careerOpportunitiesScore: number; // 0-100
  entrySalaryUsd: number;
  year5SalaryUsd: number;
  careerGrowthScore: number; // 0-100
  industryDemandScore: number; // 0-100
  personalCompatibilityScore: number; // 0-100
  keyAdvantage: string;
  keyTradeoff: string;
}

export interface ComparisonResponse {
  id?: number;
  title: string;
  horizonYears: SimulationHorizon;
  items: DecisionComparisonMetrics[];
  yearlyComparison: Array<Record<string, number | string>>;
  recommendation: string;
  createdAt?: string;
}

export interface FinancialProjectionRequest {
  careerChoice: string;
  location: string;
  dailyStudyHours: number;
  experienceLevel: 'Student / Fresher' | 'Junior (1-2 yrs)' | 'Mid-Level (3-5 yrs)' | 'Senior (5+ yrs)';
  currentAnnualIncomeUsd: number;
}

export interface FinancialProjectionResponse {
  careerChoice: string;
  location: string;
  locationMultiplier: number;
  experienceLevel: string;
  currentIncomeUsd: number;
  startingSalaryUsd: number;
  year3SalaryUsd: number;
  year5SalaryUsd: number;
  year10SalaryUsd: number;
  yearlySeries: Array<{
    year: string;
    conservative: number;
    baseline: number;
    accelerated: number;
  }>;
  assumptionsUsed: string[];
}

export interface ChatMessage {
  id?: number;
  role: 'user' | 'assistant';
  content: string;
  createdAt?: string;
}
