import React, { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  Download,
  GitBranch,
  Play,
  Sparkles,
} from 'lucide-react';
import { api } from '../services/api';
import { exportSimulationPdf } from '../services/pdfReport';
import {
  PREDEFINED_DECISIONS,
  type SimulationHorizon,
  type SimulationResult,
  type UserProfile,
} from '../types';

interface SimulatorWorkspaceProps {
  profile: UserProfile;
  initialDecision?: string;
  activeResult: SimulationResult | null;
  onResultReady: (result: SimulationResult) => void;
  onSendToWhatIf: (decision: string) => void;
  onOpenRoadmap: (decision: string) => void;
}

const HORIZONS: SimulationHorizon[] = [1, 3, 5, 10];

export const SimulatorWorkspace: React.FC<SimulatorWorkspaceProps> = ({
  profile,
  initialDecision,
  activeResult,
  onResultReady,
  onSendToWhatIf,
  onOpenRoadmap,
}) => {
  const [decision, setDecision] = useState<string>(initialDecision || 'Learn Artificial Intelligence');
  const [customDecision, setCustomDecision] = useState('');
  const [horizonYears, setHorizonYears] = useState<SimulationHorizon>(5);
  const [includeAi, setIncludeAi] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialDecision) {
      setDecision(initialDecision);
    }
  }, [initialDecision]);

  const handleRunSimulation = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.runSimulation({
        decision,
        customDecision: decision === 'Custom Decision' ? customDecision : undefined,
        horizonYears,
        profileOverride: profile,
        includeAi,
      });
      onResultReady(res.simulation);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to run simulation.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!activeResult) {
      void handleRunSimulation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6">
      {/* Control Panel */}
      <form
        onSubmit={handleRunSimulation}
        className="glass-surface rounded-2xl p-6 space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">Decision Simulation Studio</h1>
            <p className="text-sm text-slate-400 mt-1">
              Calibrated to {profile.name} · {profile.dailyStudyHours}h/day study · {profile.learningConsistency}% consistency · {profile.country}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-black/40 border border-white/10">
              {HORIZONS.map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setHorizonYears(yr)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    horizonYears === yr
                      ? 'bg-violet-600 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {yr} {yr === 1 ? 'Year' : 'Years'}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-violet-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <Play className="w-4 h-4" />
              {loading ? 'Simulating...' : 'Run Simulation'}
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-12 gap-4 items-end">
          <div className={decision === 'Custom Decision' ? 'md:col-span-5' : 'md:col-span-8'}>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Select Decision to Simulate
            </label>
            <select
              value={decision}
              onChange={(e) => setDecision(e.target.value)}
              className="w-full rounded-xl bg-[#0D0B16] border border-white/12 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-400"
            >
              {PREDEFINED_DECISIONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {decision === 'Custom Decision' && (
            <div className="md:col-span-4">
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Describe Your Custom Decision
              </label>
              <input
                type="text"
                required
                value={customDecision}
                onChange={(e) => setCustomDecision(e.target.value)}
                placeholder="e.g., Transition into Robotics Software"
                className="w-full rounded-xl bg-black/40 border border-white/12 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-400"
              />
            </div>
          )}

          <div className="md:col-span-4 flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-4 py-2.5">
            <div>
              <p className="text-xs font-medium text-white">Include Gemini AI Narrative</p>
              <p className="text-[11px] text-slate-400">Personalized strategic synthesis</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={includeAi}
              onClick={() => setIncludeAi((v) => !v)}
              className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                includeAi ? 'bg-violet-600' : 'bg-slate-700'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                  includeAi ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}
      </form>

      {/* Results Dashboard */}
      {activeResult && (
        <div className="space-y-6">
          {/* Header KPI Strip */}
          <div className="glass-surface-elevated rounded-2xl p-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-white/10">
              <div>
                <p className="text-xs text-violet-300 font-medium mb-1">
                  Simulation Results · {activeResult.horizonYears}-Year Horizon · Rule-Based Model Estimate
                </p>
                <h2 className="font-display text-2xl font-bold text-white">
                  {activeResult.decision}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSendToWhatIf(activeResult.decision)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] text-xs font-medium text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <GitBranch className="w-3.5 h-3.5 text-violet-300" />
                  Stress-Test in What-If
                </button>
                <button
                  type="button"
                  onClick={() => onOpenRoadmap(activeResult.decision)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] text-xs font-medium text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  View 6-Month Roadmap
                </button>
                <button
                  type="button"
                  onClick={() => exportSimulationPdf(activeResult, profile.name)}
                  className="btn-violet-glow inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download PDF Report
                </button>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6 tabular-nums">
              <div>
                <p className="text-xs text-slate-400">Career Readiness Score</p>
                <p className="font-mono text-3xl font-bold text-white mt-1">
                  {activeResult.readinessScore}
                  <span className="text-base text-slate-400 font-normal">/100</span>
                </p>
                <div className="h-1.5 w-full rounded-full bg-white/10 mt-2.5 overflow-hidden">
                  <div
                    className="h-full bg-violet-500 rounded-full"
                    style={{ width: `${activeResult.readinessScore}%` }}
                  />
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-400">Skill Compatibility</p>
                <p className="font-mono text-3xl font-bold text-violet-300 mt-1">
                  {activeResult.skillCompatibilityScore}
                  <span className="text-base text-slate-400 font-normal">/100</span>
                </p>
                <p className="text-xs text-slate-400 mt-2">{activeResult.experienceLevelLabel}</p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Skill Growth Trajectory</p>
                <p className="font-mono text-3xl font-bold text-emerald-300 mt-1">
                  {activeResult.currentSkillScore} → {activeResult.projectedSkillScore}
                </p>
                <p className="text-xs text-slate-400 mt-2">Current vs Year-{activeResult.horizonYears} estimate</p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Year-{activeResult.horizonYears} Realistic Est.</p>
                <p className="font-mono text-3xl font-bold text-white mt-1">
                  ${(activeResult.yearlyProgression[activeResult.yearlyProgression.length - 1]?.realisticSalaryUsd || 0).toLocaleString()}
                </p>
                <p className="text-xs text-slate-400 mt-2">{profile.country} illustrative baseline</p>
              </div>
            </div>
          </div>

          {/* AI Synthesis or Error Notice */}
          {activeResult.aiSynthesis && (
            <div className="glass-surface rounded-2xl p-6">
              <div className="flex items-center gap-2 text-xs font-medium text-violet-300 mb-2">
                <Sparkles className="w-4 h-4" />
                <span>Gemini AI Strategic Synthesis</span>
              </div>
              <div className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                {activeResult.aiSynthesis}
              </div>
            </div>
          )}

          {activeResult.aiError && (
            <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
              <span>{activeResult.aiError} — Quantitative model scores below remain active.</span>
            </div>
          )}

          {/* Charts Row: Salary Progression & Skill/Readiness Development */}
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="glass-surface rounded-2xl p-6">
              <h3 className="font-display text-base font-semibold text-white mb-1">
                Illustrative Salary Progression
              </h3>
              <p className="text-xs text-slate-400 mb-5">
                Optimistic vs Realistic vs Challenging annual estimates (USD equivalent)
              </p>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={activeResult.yearlyProgression}>
                    <defs>
                      <linearGradient id="optGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#34D399" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#34D399" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="realGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
                    <XAxis dataKey="label" stroke="#94A3B8" fontSize={12} />
                    <YAxis
                      stroke="#94A3B8"
                      fontSize={12}
                      tickFormatter={(v) => `$${Math.round(Number(v) / 1000)}k`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#131120',
                        border: '1px solid rgba(196,181,253,0.2)',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                      formatter={(val) => `$${Number(val ?? 0).toLocaleString()}`}
                    />
                    <Area
                      type="monotone"
                      dataKey="optimisticSalaryUsd"
                      name="Optimistic"
                      stroke="#34D399"
                      fill="url(#optGrad)"
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="realisticSalaryUsd"
                      name="Realistic"
                      stroke="#A78BFA"
                      fill="url(#realGrad)"
                      strokeWidth={2.5}
                    />
                    <Area
                      type="monotone"
                      dataKey="challengingSalaryUsd"
                      name="Challenging"
                      stroke="#FBBF24"
                      fill="transparent"
                      strokeWidth={1.8}
                      strokeDasharray="4 4"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-surface rounded-2xl p-6">
              <h3 className="font-display text-base font-semibold text-white mb-1">
                Year-by-Year Skill & Readiness Growth
              </h3>
              <p className="text-xs text-slate-400 mb-5">
                Projected skill competency and readiness index (0–100)
              </p>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={activeResult.yearlyProgression}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
                    <XAxis dataKey="label" stroke="#94A3B8" fontSize={12} />
                    <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#131120',
                        border: '1px solid rgba(196,181,253,0.2)',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="skillScore"
                      name="Skill Score"
                      stroke="#C4B5FD"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="readinessScore"
                      name="Career Readiness"
                      stroke="#34D399"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Horizon Summaries & Skill Gap */}
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 glass-surface rounded-2xl p-6 space-y-4">
              <h3 className="font-display text-base font-semibold text-white">
                Short, Medium & Long-Term Career Timeline
              </h3>
              <div className="space-y-3 text-sm">
                <div className="pb-3 border-b border-white/8">
                  <p className="text-xs font-medium text-violet-300 mb-1">Short-Term Outlook</p>
                  <p className="text-slate-200 leading-relaxed">{activeResult.shortTermSummary}</p>
                </div>
                <div className="pb-3 border-b border-white/8">
                  <p className="text-xs font-medium text-violet-300 mb-1">Medium-Term Outlook</p>
                  <p className="text-slate-200 leading-relaxed">{activeResult.mediumTermSummary}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-violet-300 mb-1">Long-Term Outlook</p>
                  <p className="text-slate-200 leading-relaxed">{activeResult.longTermSummary}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10">
                <p className="text-xs font-medium text-slate-400 mb-2.5">Yearly Milestones</p>
                <div className="space-y-2 text-xs tabular-nums">
                  {activeResult.yearlyProgression.map((pt) => (
                    <div
                      key={pt.year}
                      className="flex flex-wrap items-center justify-between gap-2 py-1.5 border-b border-white/5 last:border-b-0"
                    >
                      <span className="font-mono text-violet-300 w-16">{pt.label}</span>
                      <span className="text-slate-200 flex-1">{pt.milestone}</span>
                      <span className="font-mono text-slate-300">
                        Skill {pt.skillScore} · ${pt.realisticSalaryUsd.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 glass-surface rounded-2xl p-6 space-y-5">
              <div>
                <h3 className="font-display text-base font-semibold text-white mb-2">
                  Required & Missing Skills
                </h3>
                <p className="text-xs text-slate-400 mb-2">Core Skills for This Path</p>
                <p className="text-sm text-slate-200 mb-3">{activeResult.skillsRequired.join(' · ')}</p>

                <p className="text-xs text-amber-300 mb-1.5">Priority Skills to Bridge Next</p>
                <p className="text-sm text-white">
                  {activeResult.additionalSkillsNeeded.length > 0
                    ? activeResult.additionalSkillsNeeded.join(' · ')
                    : 'Your current profile already covers the core baseline skills.'}
                </p>
              </div>

              <div className="pt-4 border-t border-white/10">
                <h4 className="text-xs font-medium text-slate-400 mb-2">Potential Job Roles</h4>
                <ul className="space-y-1 text-sm text-slate-200">
                  {activeResult.possibleRoles.map((r) => (
                    <li key={r}>· {r}</li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-white/10">
                <h4 className="text-xs font-medium text-slate-400 mb-2">Personalized Next Steps</h4>
                <ul className="space-y-1.5 text-sm text-slate-200">
                  {activeResult.recommendations.map((rec) => (
                    <li key={rec}>· {rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Three Alternative Future Scenarios */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <h3 className="font-display text-xl font-bold text-white">
                Three Hypothetical Future Scenarios
              </h3>
              <span className="text-xs text-slate-400">
                Illustrative branches — not statistically established probabilities
              </span>
            </div>

            <div className="grid lg:grid-cols-3 gap-5">
              {activeResult.scenarios.map((sc) => {
                const accentColor =
                  sc.type === 'Optimistic'
                    ? 'text-emerald-300'
                    : sc.type === 'Realistic'
                    ? 'text-violet-300'
                    : 'text-amber-300';

                return (
                  <div key={sc.type} className="glass-surface rounded-2xl p-6 flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className={`font-display text-lg font-bold ${accentColor}`}>
                          {sc.type} Future
                        </span>
                        <span className="font-mono tabular-nums text-xs text-slate-300">
                          Score {sc.learningProgressScore}/100
                        </span>
                      </div>

                      <p className="font-mono tabular-nums text-sm text-white">
                        Est. ${sc.salaryRangeMinUsd.toLocaleString()} – ${sc.salaryRangeMaxUsd.toLocaleString()} / yr
                      </p>

                      <p className="text-sm text-slate-200 leading-relaxed">{sc.careerSituation}</p>

                      <div className="pt-3 border-t border-white/8">
                        <p className="text-xs text-slate-400 mb-1">Skill Development</p>
                        <p className="text-xs text-slate-300 leading-relaxed">{sc.skillDevelopment}</p>
                      </div>

                      <div className="pt-2">
                        <p className="text-xs text-slate-400 mb-1">Employment Possibilities</p>
                        <p className="text-xs text-slate-200">{sc.employmentPossibilities.join(' · ')}</p>
                      </div>

                      <div className="pt-2">
                        <p className="text-xs text-slate-400 mb-1">Key Challenges</p>
                        <ul className="space-y-1 text-xs text-slate-300">
                          {sc.challenges.map((c) => (
                            <li key={c}>· {c}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-white/10">
                      <p className="text-xs text-violet-300 mb-1.5">Recommended Next Steps</p>
                      <ul className="space-y-1 text-xs text-slate-200">
                        {sc.recommendedNextSteps.map((step) => (
                          <li key={step}>· {step}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed border-t border-white/10 pt-4">
            {activeResult.methodologyNote}
          </p>
        </div>
      )}
    </div>
  );
};
