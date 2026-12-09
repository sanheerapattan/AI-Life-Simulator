import React, { useEffect, useState } from 'react';
import { ArrowUpRight, History, Trash2, UserCheck } from 'lucide-react';
import { api } from '../services/api';
import type { SimulationResult, UserAccount } from '../types';

interface HistoryViewProps {
  user: UserAccount | null;
  onOpenSimulation: (sim: SimulationResult) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  user,
  onOpenSimulation,
  onOpenAuth,
}) => {
  const [history, setHistory] = useState<SimulationResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<number[]>([]);

  useEffect(() => {
    if (!user) {
      setHistory([]);
      return;
    }
    setLoading(true);
    setError(null);
    void api
      .getHistory()
      .then((res) => setHistory(res.history))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load history.'))
      .finally(() => setLoading(false));
  }, [user]);

  const handleDelete = async (id: number) => {
    try {
      await api.deleteSimulation(id);
      setHistory((prev) => prev.filter((item) => item.id !== id));
      setCompareIds((prev) => prev.filter((x) => x !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete simulation.');
    }
  };

  const toggleComparePick = (id: number) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const selectedPair = compareIds
    .map((id) => history.find((h) => h.id === id))
    .filter((x): x is SimulationResult => Boolean(x));

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto glass-surface rounded-2xl p-10 text-center space-y-4">
        <History className="w-10 h-10 text-violet-300 mx-auto" />
        <h1 className="font-display text-2xl font-bold text-white">Simulation History</h1>
        <p className="text-sm text-slate-300 leading-relaxed">
          Sign in or create a free account to automatically store every decision simulation, revisit past scenarios, and compare runs over time.
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => onOpenAuth('register')}
            className="btn-violet-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white cursor-pointer"
          >
            <UserCheck className="w-4 h-4" />
            Create Account
          </button>
          <button
            type="button"
            onClick={() => onOpenAuth('login')}
            className="px-5 py-2.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-sm font-medium text-white cursor-pointer"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="glass-surface rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Saved Simulation History</h1>
          <p className="text-sm text-slate-400 mt-1">
            Reopen any past simulation or select two runs below to compare how your readiness evolved.
          </p>
        </div>
        <span className="font-mono tabular-nums text-xs text-violet-300">
          {history.length} saved simulation{history.length === 1 ? '' : 's'}
        </span>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      {selectedPair.length === 2 && (
        <div className="glass-surface-elevated rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-white">
              Side-by-Side History Comparison
            </h2>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              Clear selection
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-4 tabular-nums">
            {selectedPair.map((sim) => {
              const endSal =
                sim.yearlyProgression[sim.yearlyProgression.length - 1]?.realisticSalaryUsd || 0;
              return (
                <div key={sim.id} className="rounded-xl border border-white/12 bg-black/30 p-4 space-y-2">
                  <p className="text-xs text-violet-300">
                    {sim.horizonYears}-Year Horizon · {sim.createdAt?.slice(0, 10)}
                  </p>
                  <p className="font-display font-bold text-white">{sim.decision}</p>
                  <p className="font-mono text-xs text-slate-300">
                    Readiness: {sim.readinessScore}/100 · Compatibility: {sim.skillCompatibilityScore}/100 · End Est: ${endSal.toLocaleString()}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="glass-surface rounded-2xl h-20 animate-pulse" />
          ))}
        </div>
      ) : history.length === 0 ? (
        <div className="glass-surface rounded-2xl p-10 text-center space-y-2">
          <p className="text-base font-medium text-white">No simulations saved yet</p>
          <p className="text-sm text-slate-400">
            Run a simulation in the Decision Studio while signed in and it will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((sim) => {
            const isPicked = sim.id ? compareIds.includes(sim.id) : false;
            const endSalary =
              sim.yearlyProgression[sim.yearlyProgression.length - 1]?.realisticSalaryUsd || 0;
            return (
              <div
                key={sim.id}
                className="glass-surface rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-xs text-slate-400 tabular-nums">
                    {sim.createdAt ? new Date(sim.createdAt).toLocaleDateString() : 'Saved'} ·{' '}
                    {sim.horizonYears}-Year Horizon · Readiness {sim.readinessScore}/100
                  </p>
                  <h2 className="font-display text-lg font-semibold text-white">{sim.decision}</h2>
                  <p className="text-xs text-slate-300 font-mono tabular-nums">
                    Skill {sim.currentSkillScore} → {sim.projectedSkillScore} · Year-{sim.horizonYears} Baseline ${endSalary.toLocaleString()}/yr
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => sim.id && toggleComparePick(sim.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                      isPicked
                        ? 'border-violet-400 bg-violet-600/25 text-white'
                        : 'border-white/12 bg-white/5 text-slate-300 hover:text-white'
                    }`}
                  >
                    {isPicked ? 'Selected to Compare' : 'Compare'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenSimulation(sim)}
                    className="btn-violet-glow inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                  >
                    Open Report
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete simulation"
                    onClick={() => sim.id && handleDelete(sim.id)}
                    className="p-2 rounded-xl border border-white/10 text-slate-400 hover:text-rose-400 hover:border-rose-400/30 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
