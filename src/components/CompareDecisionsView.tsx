import React, { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BookmarkPlus, Scale, Trash2 } from 'lucide-react';
import { api } from '../services/api';
import {
  PREDEFINED_DECISIONS,
  type ComparisonResponse,
  type SimulationHorizon,
  type UserAccount,
} from '../types';

interface CompareDecisionsViewProps {
  user: UserAccount | null;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

const LINE_COLORS = ['#A78BFA', '#34D399', '#FBBF24', '#60A5FA'];

export const CompareDecisionsView: React.FC<CompareDecisionsViewProps> = ({ user, onOpenAuth }) => {
  const availableDecisions = PREDEFINED_DECISIONS.filter((d) => d !== 'Custom Decision');
  const [selected, setSelected] = useState<string[]>([
    'Learn Artificial Intelligence',
    'Become a Data Analyst',
    'Become a Full Stack Developer',
  ]);
  const [horizonYears, setHorizonYears] = useState<SimulationHorizon>(5);
  const [comparison, setComparison] = useState<ComparisonResponse | null>(null);
  const [savedList, setSavedList] = useState<ComparisonResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const toggleDecision = (dec: string) => {
    setSelected((prev) => {
      if (prev.includes(dec)) {
        return prev.length > 2 ? prev.filter((d) => d !== dec) : prev;
      }
      if (prev.length >= 4) return prev;
      return [...prev, dec];
    });
  };

  const runComparison = async (save = false) => {
    setError(null);
    setStatusMsg(null);
    if (save) setSaving(true);
    else setLoading(true);
    try {
      const res = await api.compareDecisions({ decisions: selected, horizonYears, save });
      setComparison(res.comparison);
      if (save) {
        setStatusMsg('Comparison saved to your account.');
        const listRes = await api.getSavedComparisons();
        setSavedList(listRes.comparisons);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Comparison failed.');
    } finally {
      setLoading(false);
      setSaving(false);
    }
  };

  useEffect(() => {
    void runComparison(false);
    if (user) {
      void api
        .getSavedComparisons()
        .then((r) => setSavedList(r.comparisons))
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleDeleteSaved = async (id: number) => {
    try {
      await api.deleteComparison(id);
      setSavedList((prev) => prev.filter((c) => c.id !== id));
    } catch {
      // Ignore
    }
  };

  const radarData = comparison
    ? [
        {
          dimension: 'Demand',
          ...Object.fromEntries(comparison.items.map((i) => [i.decision, i.industryDemandScore])),
        },
        {
          dimension: 'Growth',
          ...Object.fromEntries(comparison.items.map((i) => [i.decision, i.careerGrowthScore])),
        },
        {
          dimension: 'Opportunities',
          ...Object.fromEntries(comparison.items.map((i) => [i.decision, i.careerOpportunitiesScore])),
        },
        {
          dimension: 'Fit Score',
          ...Object.fromEntries(comparison.items.map((i) => [i.decision, i.personalCompatibilityScore])),
        },
        {
          dimension: 'Accessibility',
          ...Object.fromEntries(
            comparison.items.map((i) => [i.decision, Math.round((10 - i.learningDifficulty) * 10 + 10)])
          ),
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="glass-surface rounded-2xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">Decision Comparison Dashboard</h1>
            <p className="text-sm text-slate-400 mt-1">
              Select 2 to 4 career paths to compare difficulty, compatibility, demand, and multi-year compensation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-black/40 border border-white/10">
              {([1, 3, 5, 10] as SimulationHorizon[]).map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setHorizonYears(yr)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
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
              onClick={() => runComparison(false)}
              className="btn-violet-glow inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Scale className="w-4 h-4" />
              {loading ? 'Updating...' : 'Compare Selected'}
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => (user ? runComparison(true) : onOpenAuth('login'))}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-medium text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookmarkPlus className="w-4 h-4 text-violet-300" />
              {user ? (saving ? 'Saving...' : 'Save Comparison') : 'Sign In to Save'}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {availableDecisions.map((dec) => {
            const active = selected.includes(dec);
            return (
              <button
                key={dec}
                type="button"
                onClick={() => toggleDecision(dec)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'border-violet-400 bg-violet-600/25 text-white'
                    : 'border-white/10 bg-black/25 text-slate-400 hover:text-white'
                }`}
              >
                {dec}
              </button>
            );
          })}
        </div>

        {statusMsg && (
          <p className="text-xs text-emerald-300">{statusMsg}</p>
        )}
        {error && (
          <p className="text-xs text-rose-300">{error}</p>
        )}
      </div>

      {comparison && (
        <div className="space-y-6">
          {/* Comparison Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {comparison.items.map((item, idx) => (
              <div key={item.decision} className="glass-surface rounded-2xl p-6 space-y-4">
                <div>
                  <p className="text-xs font-mono text-violet-300 mb-1">
                    Option {String.fromCharCode(65 + idx)} · {item.learningDurationMonths} mos ramp
                  </p>
                  <h2 className="font-display text-lg font-bold text-white">{item.decision}</h2>
                </div>

                <div className="grid grid-cols-2 gap-3 py-3 border-y border-white/10 text-xs tabular-nums">
                  <div>
                    <span className="text-slate-400 block">Your Compatibility</span>
                    <span className="font-mono text-lg font-semibold text-violet-300">
                      {item.personalCompatibilityScore}/100
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Difficulty</span>
                    <span className="font-mono text-lg font-semibold text-white">
                      {item.learningDifficulty}/10
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Year 1 Est.</span>
                    <span className="font-mono text-sm font-semibold text-white">
                      ${item.entrySalaryUsd.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Year 5 Est.</span>
                    <span className="font-mono text-sm font-semibold text-emerald-300">
                      ${item.year5SalaryUsd.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <p className="text-slate-400">Required Skills</p>
                  <p className="text-slate-200">{item.requiredSkills.join(' · ')}</p>
                  <p className="text-emerald-300 pt-1">+ {item.keyAdvantage}</p>
                  <p className="text-amber-300">- {item.keyTradeoff}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Recommendation */}
          <div className="glass-surface-elevated rounded-2xl p-6">
            <h3 className="font-display text-base font-semibold text-white mb-1.5">
              Summary Recommendation
            </h3>
            <p className="text-sm text-slate-200 leading-relaxed">{comparison.recommendation}</p>
          </div>

          {/* Bar, Radar, and Line Charts */}
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="glass-surface rounded-2xl p-6">
              <h3 className="font-display text-sm font-semibold text-white mb-1">
                Entry vs Year-5 Salary Est.
              </h3>
              <p className="text-xs text-slate-400 mb-4">Illustrative compensation comparison</p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={comparison.items}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
                    <XAxis
                      dataKey="decision"
                      stroke="#94A3B8"
                      fontSize={10}
                      tickFormatter={(v: string) => v.replace('Learn ', '').replace('Become a ', '').slice(0, 12)}
                    />
                    <YAxis
                      stroke="#94A3B8"
                      fontSize={11}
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
                    <Bar dataKey="entrySalaryUsd" name="Entry" fill="#64748B" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="year5SalaryUsd" name="Year 5" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-surface rounded-2xl p-6">
              <h3 className="font-display text-sm font-semibold text-white mb-1">
                Multi-Factor Radar Profile
              </h3>
              <p className="text-xs text-slate-400 mb-4">Demand, Growth, Fit & Accessibility</p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="rgba(255,255,255,0.12)" />
                    <PolarAngleAxis dataKey="dimension" stroke="#CBD5E1" fontSize={11} />
                    {comparison.items.map((item, idx) => (
                      <Radar
                        key={item.decision}
                        name={item.decision.replace('Learn ', '').replace('Become a ', '')}
                        dataKey={item.decision}
                        stroke={LINE_COLORS[idx % LINE_COLORS.length]}
                        fill={LINE_COLORS[idx % LINE_COLORS.length]}
                        fillOpacity={0.18}
                      />
                    ))}
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-surface rounded-2xl p-6">
              <h3 className="font-display text-sm font-semibold text-white mb-1">
                Multi-Year Trajectory Curves
              </h3>
              <p className="text-xs text-slate-400 mb-4">Baseline growth over {comparison.horizonYears} years</p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={comparison.yearlyComparison}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
                    <XAxis dataKey="year" stroke="#94A3B8" fontSize={11} />
                    <YAxis
                      stroke="#94A3B8"
                      fontSize={11}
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
                    {comparison.items.map((item, idx) => (
                      <Line
                        key={item.decision}
                        type="monotone"
                        dataKey={item.decision}
                        name={item.decision.replace('Learn ', '').replace('Become a ', '')}
                        stroke={LINE_COLORS[idx % LINE_COLORS.length]}
                        strokeWidth={2.2}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Saved Comparisons */}
          {user && savedList.length > 0 && (
            <div className="glass-surface rounded-2xl p-6">
              <h3 className="font-display text-base font-semibold text-white mb-3">
                Saved Comparisons
              </h3>
              <div className="space-y-2">
                {savedList.map((saved) => (
                  <div
                    key={saved.id}
                    className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-sm"
                  >
                    <button
                      type="button"
                      onClick={() => setComparison(saved)}
                      className="text-left text-white hover:text-violet-300 font-medium cursor-pointer"
                    >
                      {saved.title} · {saved.horizonYears}Y Horizon
                    </button>
                    <button
                      type="button"
                      aria-label="Delete saved comparison"
                      onClick={() => saved.id && handleDeleteSaved(saved.id)}
                      className="text-slate-400 hover:text-rose-400 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
