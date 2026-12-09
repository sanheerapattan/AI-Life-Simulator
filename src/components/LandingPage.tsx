import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BarChart3,
  Brain,
  Compass,
  GitBranch,
  Layers,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import type { UserAccount } from '../types';

interface LandingPageProps {
  user: UserAccount | null;
  onStartSimulation: (presetDecision?: string) => void;
  onOpenWhatIf: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onOpenWorkspace: () => void;
}

const EXAMPLE_SCENARIOS = [
  {
    id: 'ai',
    title: 'What if I learn Artificial Intelligence?',
    horizon: '5-Year Horizon · Applied ML Track',
    readiness: 74,
    baselineSalary: '$118,000',
    optimisticSalary: '$156,000',
    summary:
      'Building from Python & SQL foundations with 2.5 hours of daily study bridges into Applied AI engineering within 9 months, compounding toward senior ML roles by Year 4.',
    keyDrivers: ['Python & NumPy mastery', '3 deployed ML systems', 'Consistent weekly evaluation'],
    preset: 'Learn Artificial Intelligence',
  },
  {
    id: 'data',
    title: 'What if I become a Data Analyst?',
    horizon: '3-Year Horizon · Analytics Track',
    readiness: 82,
    baselineSalary: '$89,500',
    optimisticSalary: '$112,000',
    summary:
      'SQL window functions, dashboard storytelling, and A/B experimentation create a rapid 5-month entry ramp into product and business intelligence teams.',
    keyDrivers: ['SQL query mastery', 'Tableau / Power BI portfolio', 'Product metric framing'],
    preset: 'Become a Data Analyst',
  },
  {
    id: 'study',
    title: 'What if I study 4 hours instead of 1 hour daily?',
    horizon: 'What-If Mode · Habit Stress-Test',
    readiness: 88,
    baselineSalary: '$129,000',
    optimisticSalary: '$164,000',
    summary:
      'Shifting from 1h/day (40% consistency) to 4h/day (90% consistency) adds ~1,095 deliberate hours per year, compressing transition timelines by nearly half.',
    keyDrivers: ['+1,095 focused hours/yr', '90% retention cadence', '2x faster portfolio shipping'],
    preset: 'Become a Full Stack Developer',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  user,
  onStartSimulation,
  onOpenWhatIf,
  onOpenAuth,
  onOpenWorkspace,
}) => {
  const [selectedExample, setSelectedExample] = useState(EXAMPLE_SCENARIOS[0].id);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const activeScenario = EXAMPLE_SCENARIOS.find((s) => s.id === selectedExample) || EXAMPLE_SCENARIOS[0];

  return (
    <div className="min-h-screen bg-[#09080F] text-[#F4F2FA] flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#09080F]/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            AI Life Simulator
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            <a href="#how-it-works" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              How It Works
            </a>
            <a href="#scenarios" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Scenarios
            </a>
            <a href="#features" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Capabilities
            </a>
            <a href="#methodology" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Methodology
            </a>
            {!user && (
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign In
              </button>
            )}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => (user ? onOpenWorkspace() : onStartSimulation())}
              className="btn-violet-glow px-5 py-2.5 rounded-xl text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              {user ? 'Open Workspace' : 'Start Your Simulation'}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Split Section */}
        <section className="relative overflow-hidden border-b border-white/8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-40 left-1/3 w-[680px] h-[420px] rounded-full bg-violet-700/15 blur-[130px]"
          />
          <div className="max-w-7xl mx-auto px-6 py-16 lg:py-24 grid lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium tracking-wide text-violet-300 mb-4">
                Future Decision Modeling · Scenario Comparison · Career Analytics
              </p>

              <h1
                className="font-display font-bold tracking-tight text-white leading-[1.08] mb-6"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.75rem)', textWrap: 'balance' }}
              >
                Your Future Is Not Written. Simulate It.
              </h1>

              <p className="text-base lg:text-lg text-slate-300 leading-relaxed max-w-xl mb-9">
                Discover how today&apos;s decisions could shape tomorrow. Explore alternative futures, compare possibilities, and make more informed life decisions with AI.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onStartSimulation()}
                  className="btn-violet-glow inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Start Your Simulation
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-slate-200 border border-white/15 bg-white/[0.03] hover:bg-white/[0.07] transition-colors whitespace-nowrap shrink-0"
                >
                  Explore How It Works
                </a>
              </div>
            </div>

            {/* Hero Visual Container */}
            <div className="lg:col-span-6 relative flex items-stretch">
              <div className="relative w-full min-h-[340px] lg:min-h-[430px] rounded-2xl overflow-hidden border border-white/12 glass-surface">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_future_pathways_1796833992321.jpg"
                    alt="Branching future career trajectories and translucent orbital timelines"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#16102B] via-[#0E0B1A] to-[#1F153D] flex items-center justify-center p-8">
                    <Compass className="w-16 h-16 text-violet-400" />
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#09080F]/90 via-[#09080F]/25 to-transparent"
                />

                {/* Animated floating trajectory cards (compositor-only motion) */}
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute top-5 right-5 glass-surface-elevated rounded-xl px-4 py-3 max-w-[230px]"
                >
                  <p className="text-[11px] text-violet-300 font-medium">What-If Delta</p>
                  <p className="font-mono tabular-nums text-lg font-semibold text-white mt-0.5">
                    +31 Readiness
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">4h/day vs 1h/day study pace</p>
                </motion.div>

                <motion.div
                  animate={{ y: [0, 6, 0] }}
                  transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute bottom-5 left-5 right-5 sm:right-auto glass-surface-elevated rounded-xl px-4 py-3 sm:max-w-[310px]"
                >
                  <p className="text-[11px] text-slate-400 font-medium">
                    Three-Scenario Horizon · 1 to 10 Years
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-3 text-xs tabular-nums">
                    <div>
                      <span className="text-emerald-400 block font-medium">Optimistic</span>
                      <span className="font-mono text-white font-semibold">$156k</span>
                    </div>
                    <div>
                      <span className="text-violet-300 block font-medium">Realistic</span>
                      <span className="font-mono text-white font-semibold">$118k</span>
                    </div>
                    <div>
                      <span className="text-amber-300 block font-medium">Challenging</span>
                      <span className="font-mono text-white font-semibold">$79k</span>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* Three-Step Explanation */}
        <section id="how-it-works" className="max-w-7xl mx-auto px-6 py-20 border-b border-white/8">
          <div className="max-w-2xl mb-12">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white mb-3">
              Three Steps From Present Habits to Clearer Decisions
            </h2>
            <p className="text-slate-300 text-base leading-relaxed">
              Instead of generic career quizzes, AI Life Simulator models how your current skills, daily study hours, and consistency compound across alternative paths.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="glass-surface rounded-2xl p-6">
              <p className="font-mono tabular-nums text-xs text-violet-300 mb-3">01. Profile Baseline</p>
              <h3 className="font-display text-lg font-semibold text-white mb-2">
                Capture Skills, Education & Daily Habits
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Enter your degree, technical skills, daily study hours, learning consistency, and career goals to establish an honest starting point.
              </p>
            </div>

            <div className="glass-surface rounded-2xl p-6">
              <p className="font-mono tabular-nums text-xs text-violet-300 mb-3">02. Multi-Scenario Simulation</p>
              <h3 className="font-display text-lg font-semibold text-white mb-2">
                Generate Optimistic, Realistic & Challenging Paths
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Explore 1, 3, 5, or 10-year projections for AI, Data Analytics, Full Stack, Higher Studies, or any custom decision you define.
              </p>
            </div>

            <div className="glass-surface rounded-2xl p-6">
              <p className="font-mono tabular-nums text-xs text-violet-300 mb-3">03. What-If & Comparison</p>
              <h3 className="font-display text-lg font-semibold text-white mb-2">
                Test Habit Changes Before Committing Years
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Contrast 1h vs 4h daily study, compare two careers side-by-side, and ask the AI Life Advisor to dissect trade-offs.
              </p>
            </div>
          </div>
        </section>

        {/* Interactive Example Future Scenarios */}
        <section id="scenarios" className="max-w-7xl mx-auto px-6 py-20 border-b border-white/8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white mb-3">
                Explore Example Hypothetical Scenarios
              </h2>
              <p className="text-slate-300 max-w-2xl">
                Select a scenario below to preview how assumptions shape multi-year outcomes, or launch it directly inside the interactive simulator.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenWhatIf}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-violet-200 border border-violet-400/25 bg-violet-500/10 hover:bg-violet-500/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Try What-If Mode
            </button>
          </div>

          <div className="grid lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 flex flex-col gap-3">
              {EXAMPLE_SCENARIOS.map((item) => {
                const isActive = item.id === activeScenario.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedExample(item.id)}
                    className={`text-left rounded-2xl p-5 border transition-colors cursor-pointer ${
                      isActive
                        ? 'glass-surface-elevated border-violet-400/45'
                        : 'glass-surface border-white/8 hover:border-white/20'
                    }`}
                  >
                    <p className="text-xs text-slate-400 mb-1.5">{item.horizon}</p>
                    <p className="font-display text-base font-semibold text-white">{item.title}</p>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 glass-surface-elevated rounded-2xl p-7 flex flex-col justify-between">
              <div>
                <p className="text-xs text-violet-300 font-medium mb-2">
                  {activeScenario.horizon} · Illustrative Model Estimate
                </p>
                <h3 className="font-display text-2xl font-bold text-white mb-3">
                  {activeScenario.title}
                </h3>
                <p className="text-slate-300 leading-relaxed mb-6">{activeScenario.summary}</p>

                <div className="grid sm:grid-cols-3 gap-4 py-4 border-y border-white/10 mb-6 tabular-nums">
                  <div>
                    <p className="text-xs text-slate-400">Readiness Score</p>
                    <p className="font-mono text-2xl font-semibold text-white mt-1">
                      {activeScenario.readiness}/100
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Realistic Baseline</p>
                    <p className="font-mono text-2xl font-semibold text-violet-300 mt-1">
                      {activeScenario.baselineSalary}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Optimistic Ceiling</p>
                    <p className="font-mono text-2xl font-semibold text-emerald-300 mt-1">
                      {activeScenario.optimisticSalary}
                    </p>
                  </div>
                </div>

                <p className="text-xs font-medium text-slate-400 mb-2">Primary Assumption Drivers</p>
                <ul className="space-y-1.5 text-sm text-slate-200 mb-7">
                  {activeScenario.keyDrivers.map((d) => (
                    <li key={d}>· {d}</li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs text-slate-400">
                  Hypothetical model scenario — not a guaranteed outcome.
                </span>
                <button
                  type="button"
                  onClick={() => onStartSimulation(activeScenario.preset)}
                  className="btn-violet-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Simulate This Path
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Highlights Bento Grid */}
        <section id="features" className="max-w-7xl mx-auto px-6 py-20 border-b border-white/8">
          <div className="max-w-2xl mb-12">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white mb-3">
              An Integrated Decision Workspace
            </h2>
            <p className="text-slate-300">
              Every module connects to your personal profile and saved simulation history.
            </p>
          </div>

          <div className="grid md:grid-cols-6 gap-5">
            <div className="md:col-span-3 glass-surface rounded-2xl p-6">
              <GitBranch className="w-5 h-5 text-violet-300 mb-4" />
              <h3 className="font-display text-lg font-semibold text-white mb-2">
                What-If Habit Simulator
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Run Scenario A (current routine) alongside Scenario B (modified study hours, consistency, or new skills) and inspect the exact drivers behind every point of difference.
              </p>
            </div>

            <div className="md:col-span-3 glass-surface rounded-2xl p-6">
              <BarChart3 className="w-5 h-5 text-violet-300 mb-4" />
              <h3 className="font-display text-lg font-semibold text-white mb-2">
                Multi-Path Comparison Dashboard
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Contrast AI Engineer vs Data Analyst vs Full Stack across learning difficulty, duration, industry demand, skill compatibility, and multi-year financial trajectories.
              </p>
            </div>

            <div className="md:col-span-2 glass-surface rounded-2xl p-6">
              <TrendingUp className="w-5 h-5 text-violet-300 mb-4" />
              <h3 className="font-display text-lg font-semibold text-white mb-2">
                Financial Growth Simulator
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Adjust location, study cadence, and experience level with fully transparent regional multipliers and documented baseline assumptions.
              </p>
            </div>

            <div className="md:col-span-2 glass-surface rounded-2xl p-6">
              <Layers className="w-5 h-5 text-violet-300 mb-4" />
              <h3 className="font-display text-lg font-semibold text-white mb-2">
                6-Month Learning Roadmaps
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Structured monthly topics, weekly goals, practical portfolio projects, and persistent completion checkboxes.
              </p>
            </div>

            <div className="md:col-span-2 glass-surface rounded-2xl p-6">
              <Brain className="w-5 h-5 text-violet-300 mb-4" />
              <h3 className="font-display text-lg font-semibold text-white mb-2">
                AI Life Advisor & PDF Reports
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Ask tailored strategy questions grounded in your profile and saved runs, and export any simulation report as a formatted PDF.
              </p>
            </div>
          </div>
        </section>

        {/* How Simulation Works & Epistemic Rigor */}
        <section id="methodology" className="max-w-7xl mx-auto px-6 py-20">
          <div className="glass-surface rounded-2xl p-8 lg:p-10 grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-violet-300 mb-3">
                <ShieldCheck className="w-4 h-4" />
                <span>Transparent Methodology & Honest Estimates</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-white mb-3">
                How the Simulation Engine Works
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-4">
                Quantitative readiness scores, skill compatibility ratings, and salary trajectories are calculated by a transparent rule-based scoring engine that weighs your skill overlap, daily study hours, consistency percentage, project experience, and regional market multipliers.
              </p>
              <p className="text-sm text-slate-400 leading-relaxed">
                AI narrative synthesis and the Life Advisor chatbot use Gemini to interpret those inputs and highlight practical next steps. All projections are illustrative hypothetical scenarios for planning—never guaranteed outcomes or statistically verified predictions.
              </p>
            </div>
            <div className="lg:col-span-4 flex lg:justify-end">
              <button
                type="button"
                onClick={() => onStartSimulation()}
                className="btn-violet-glow px-6 py-3.5 rounded-xl text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                Launch Interactive Simulator
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <span>AI Life Simulator · Future Decision & Career Modeling Platform</span>
          <span>Model outputs are illustrative planning estimates, not guaranteed predictions.</span>
        </div>
      </footer>
    </div>
  );
};
