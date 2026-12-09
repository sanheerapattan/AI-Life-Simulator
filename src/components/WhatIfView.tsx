import React, { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, GitBranch } from 'lucide-react';
import { api } from '../services/api';
import {
  PREDEFINED_DECISIONS,
  type HabitConfig,
  type SimulationHorizon,
  type UserProfile,
  type WhatIfResult,
} from '../types';

interface WhatIfViewProps {
  profile: UserProfile;
  presetDecision?: string;
}

export const WhatIfView: React.FC<WhatIfViewProps> = ({ profile, presetDecision }) => {
  const defaultDecision =
    presetDecision && presetDecision !== 'Custom Decision'
      ? presetDecision
      : 'Learn Artificial Intelligence';

  const baseSkills = [...profile.programmingLanguages, ...profile.technicalSkills];

  const [horizonYears, setHorizonYears] = useState<SimulationHorizon>(5);
  const [habitsA, setHabitsA] = useState<HabitConfig>({
    decision: defaultDecision,
    dailyStudyHours: profile.dailyStudyHours || 1,
    learningConsistency: profile.learningConsistency || 40,
    projectExperienceCount: profile.projectExperienceCount || 1,
    skills: baseSkills.length > 0 ? baseSkills : ['Python', 'SQL'],
  });

  const [habitsB, setHabitsB] = useState<HabitConfig>({
    decision: defaultDecision,
    dailyStudyHours: Math.min(8, Math.max(4, (profile.dailyStudyHours || 1) + 2.5)),
    learningConsistency: 90,
    projectExperienceCount: (profile.projectExperienceCount || 1) + 3,
    skills: Array.from(new Set([...(baseSkills.length > 0 ? baseSkills : ['Python', 'SQL']), 'Machine Learning', 'Deep Learning'])),
  });

  const [skillsInputA, setSkillsInputA] = useState(habitsA.skills.join(', '));
  const [skillsInputB, setSkillsInputB] = useState(habitsB.skills.join(', '));
  const [result, setResult] = useState<WhatIfResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runComparison = async () => {
    setError(null);
    setLoading(true);
    const parsedA: HabitConfig = {
      ...habitsA,
      skills: skillsInputA.split(',').map((s) => s.trim()).filter(Boolean),
    };
    const parsedB: HabitConfig = {
      ...habitsB,
      skills: skillsInputB.split(',').map((s) => s.trim()).filter(Boolean),
    };
    try {
      const res = await api.runWhatIf({
        habitsA: parsedA,
        habitsB: parsedB,
        horizonYears,
      });
      setResult(res.whatIf);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to run What-If comparison.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void runComparison();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const salarySeries = result
    ? result.scenarioA.yearlyProgression.map((ptA, idx) => {
        const ptB = result.scenarioB.yearlyProgression[idx];
        return {
          label: ptA.label,
          scenarioA: ptA.realisticSalaryUsd,
          scenarioB: ptB?.realisticSalaryUsd || 0,
        };
      })
    : [];

  const metricsBarData = result
    ? [
        {
          metric: 'Readiness',
          ScenarioA: result.scenarioA.readinessScore,
          ScenarioB: result.scenarioB.readinessScore,
        },
        {
          metric: 'Skill Compat.',
          ScenarioA: result.scenarioA.skillCompatibilityScore,
          ScenarioB: result.scenarioB.skillCompatibilityScore,
        },
        {
          metric: 'Projected Skill',
          ScenarioA: result.scenarioA.projectedSkillScore,
          ScenarioB: result.scenarioB.projectedSkillScore,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="glass-surface rounded-2xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-violet-300 mb-1">WHAT IF MODE · Counterfactual Habit Lab</p>
            <h1 className="font-display text-2xl font-bold text-white">
              Compare Scenario A vs Scenario B
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Modify study hours, learning consistency, skills, or decision track to observe how assumptions alter outcomes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-black/40 border border-white/10">
              {([1, 3, 5, 10] as SimulationHorizon[]).map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setHorizonYears(yr)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    horizonYears === yr ? 'bg-violet-600 text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {yr}Y
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={runComparison}
              className="btn-violet-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <GitBranch className="w-4 h-4" />
              {loading ? 'Comparing...' : 'Compare Scenarios'}
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Scenario A */}
          <div className="rounded-2xl border border-white/10 bg-black/25 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-slate-200">
                Scenario A · Current Habits
              </h2>
              <span className="text-xs text-slate-400">Baseline</span>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Career / Learning Decision</label>
              <select
                value={habitsA.decision}
                onChange={(e) => setHabitsA({ ...habitsA, decision: e.target.value })}
                className="w-full rounded-xl bg-[#0D0B16] border border-white/12 px-3.5 py-2 text-sm text-white"
              >
                {PREDEFINED_DECISIONS.filter((d) => d !== 'Custom Decision').map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Daily Study</span>
                  <span className="font-mono tabular-nums text-slate-200">{habitsA.dailyStudyHours}h</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={10}
                  step={0.5}
                  value={habitsA.dailyStudyHours}
                  onChange={(e) => setHabitsA({ ...habitsA, dailyStudyHours: Number(e.target.value) })}
                  className="w-full accent-slate-400 cursor-pointer"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Consistency</span>
                  <span className="font-mono tabular-nums text-slate-200">{habitsA.learningConsistency}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={habitsA.learningConsistency}
                  onChange={(e) => setHabitsA({ ...habitsA, learningConsistency: Number(e.target.value) })}
                  className="w-full accent-slate-400 cursor-pointer"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-400 mb-1">Skills (comma-separated)</label>
                <input
                  type="text"
                  value={skillsInputA}
                  onChange={(e) => setSkillsInputA(e.target.value)}
                  className="w-full rounded-xl bg-black/40 border border-white/12 px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Projects</label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={habitsA.projectExperienceCount}
                  onChange={(e) => setHabitsA({ ...habitsA, projectExperienceCount: Number(e.target.value) })}
                  className="w-full rounded-xl bg-black/40 border border-white/12 px-3 py-2 text-xs text-white tabular-nums"
                />
              </div>
            </div>
          </div>

          {/* Scenario B */}
          <div className="rounded-2xl border border-violet-400/35 bg-violet-950/15 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-white">
                Scenario B · Improved / Alternative Habits
              </h2>
              <span className="text-xs text-violet-300">Counterfactual</span>
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">Career / Learning Decision</label>
              <select
                value={habitsB.decision}
                onChange={(e) => setHabitsB({ ...habitsB, decision: e.target.value })}
                className="w-full rounded-xl bg-[#0D0B16] border border-violet-400/25 px-3.5 py-2 text-sm text-white"
              >
                {PREDEFINED_DECISIONS.filter((d) => d !== 'Custom Decision').map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-200">Daily Study</span>
                  <span className="font-mono tabular-nums text-violet-300">{habitsB.dailyStudyHours}h</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={10}
                  step={0.5}
                  value={habitsB.dailyStudyHours}
                  onChange={(e) => setHabitsB({ ...habitsB, dailyStudyHours: Number(e.target.value) })}
                  className="w-full accent-violet-500 cursor-pointer"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-200">Consistency</span>
                  <span className="font-mono tabular-nums text-violet-300">{habitsB.learningConsistency}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={habitsB.learningConsistency}
                  onChange={(e) => setHabitsB({ ...habitsB, learningConsistency: Number(e.target.value) })}
                  className="w-full accent-violet-500 cursor-pointer"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-300 mb-1">Skills (comma-separated)</label>
                <input
                  type="text"
                  value={skillsInputB}
                  onChange={(e) => setSkillsInputB(e.target.value)}
                  className="w-full rounded-xl bg-black/40 border border-violet-400/25 px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Projects</label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={habitsB.projectExperienceCount}
                  onChange={(e) => setHabitsB({ ...habitsB, projectExperienceCount: Number(e.target.value) })}
                  className="w-full rounded-xl bg-black/40 border border-violet-400/25 px-3 py-2 text-xs text-white tabular-nums"
                />
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}
      </div>

      {/* Results Comparison */}
      {result && (
        <div className="space-y-6">
          <div className="glass-surface-elevated rounded-2xl p-6">
            <p className="text-xs font-medium text-violet-300 mb-1">Counterfactual Outcome Summary</p>
            <p className="text-base text-white font-medium leading-relaxed mb-5">
              {result.summaryInsight}
            </p>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-4 border-t border-white/10 tabular-nums">
              <div>
                <p className="text-xs text-slate-400">Readiness (A → B)</p>
                <p className="font-mono text-2xl font-bold text-white mt-1">
                  {result.scenarioA.readinessScore} → <span className="text-emerald-300">{result.scenarioB.readinessScore}</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Projected Skill (A → B)</p>
                <p className="font-mono text-2xl font-bold text-white mt-1">
                  {result.scenarioA.projectedSkillScore} → <span className="text-violet-300">{result.scenarioB.projectedSkillScore}</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Year-{result.horizonYears} Est. A</p>
                <p className="font-mono text-2xl font-bold text-slate-300 mt-1">
                  ${(result.scenarioA.yearlyProgression[result.scenarioA.yearlyProgression.length - 1]?.realisticSalaryUsd || 0).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Year-{result.horizonYears} Est. B</p>
                <p className="font-mono text-2xl font-bold text-emerald-300 mt-1">
                  ${(result.scenarioB.yearlyProgression[result.scenarioB.yearlyProgression.length - 1]?.realisticSalaryUsd || 0).toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="glass-surface rounded-2xl p-6">
              <h3 className="font-display text-base font-semibold text-white mb-1">
                Readiness & Skill Comparison
              </h3>
              <p className="text-xs text-slate-400 mb-5">Scenario A vs Scenario B (0–100)</p>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metricsBarData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
                    <XAxis dataKey="metric" stroke="#94A3B8" fontSize={12} />
                    <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#131120',
                        border: '1px solid rgba(196,181,253,0.2)',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="ScenarioA" name="Scenario A" fill="#64748B" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="ScenarioB" name="Scenario B" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-surface rounded-2xl p-6">
              <h3 className="font-display text-base font-semibold text-white mb-1">
                Estimated Salary Trajectory Gap
              </h3>
              <p className="text-xs text-slate-400 mb-5">Baseline progression under Scenario A vs B</p>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={salarySeries}>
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
                    <Line
                      type="monotone"
                      dataKey="scenarioA"
                      name="Scenario A"
                      stroke="#94A3B8"
                      strokeWidth={2}
                      strokeDasharray="4 4"
                    />
                    <Line
                      type="monotone"
                      dataKey="scenarioB"
                      name="Scenario B"
                      stroke="#34D399"
                      strokeWidth={2.5}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Explicit Assumption Drivers */}
          <div className="glass-surface rounded-2xl p-6">
            <h3 className="font-display text-base font-semibold text-white mb-4">
              Which Assumptions Caused the Difference
            </h3>
            <div className="grid md:grid-cols-3 gap-4">
              {result.assumptionDrivers.map((drv) => (
                <div key={drv.factor} className="rounded-xl border border-white/10 bg-black/25 p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-white">{drv.factor}</span>
                    <span className="font-mono tabular-nums text-violet-300">
                      {drv.scoreDelta >= 0 ? `+${drv.scoreDelta}` : drv.scoreDelta} pts
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 flex items-center gap-1.5 font-mono tabular-nums">
                    <span>{drv.currentLabel}</span>
                    <ArrowRight className="w-3 h-3 text-violet-400 shrink-0" />
                    <span className="text-white">{drv.improvedLabel}</span>
                  </p>
                  <p className="text-xs text-slate-400 leading-relaxed">{drv.impactExplanation}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
