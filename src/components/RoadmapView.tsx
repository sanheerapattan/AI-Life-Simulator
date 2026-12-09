import React, { useEffect, useState } from 'react';
import { CheckSquare, Square } from 'lucide-react';
import { api } from '../services/api';
import { PREDEFINED_DECISIONS, type RoadmapModule, type UserAccount } from '../types';

interface RoadmapViewProps {
  user: UserAccount | null;
  initialCareerPath?: string;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  user,
  initialCareerPath,
  onOpenAuth,
}) => {
  const [careerPath, setCareerPath] = useState<string>(
    initialCareerPath && initialCareerPath !== 'Custom Decision'
      ? initialCareerPath
      : 'Learn Artificial Intelligence'
  );
  const [modules, setModules] = useState<RoadmapModule[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialCareerPath && initialCareerPath !== 'Custom Decision') {
      setCareerPath(initialCareerPath);
    }
  }, [initialCareerPath]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void api
      .getRoadmap(careerPath)
      .then((res) => {
        if (active) setModules(res.modules);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [careerPath, user]);

  const handleToggle = async (mod: RoadmapModule) => {
    const nextCompleted = !mod.completed;
    setModules((prev) =>
      prev.map((m) => (m.id === mod.id ? { ...m, completed: nextCompleted } : m))
    );

    if (!user) return;

    try {
      await api.toggleRoadmapModule({
        careerPath,
        topicId: mod.id,
        topic: mod.title,
        completed: nextCompleted,
      });
    } catch {
      setModules((prev) =>
        prev.map((m) => (m.id === mod.id ? { ...m, completed: !nextCompleted } : m))
      );
    }
  };

  const completedCount = modules.filter((m) => m.completed).length;
  const pct = modules.length > 0 ? Math.round((completedCount / modules.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="glass-surface rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">
            Personalized 6-Month Learning Roadmap
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Structured monthly topics, weekly goals, practical portfolio projects, and progress tracking.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={careerPath}
            onChange={(e) => setCareerPath(e.target.value)}
            className="rounded-xl bg-[#0D0B16] border border-white/12 px-4 py-2.5 text-sm text-white"
          >
            {PREDEFINED_DECISIONS.filter((d) => d !== 'Custom Decision').map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          {!user && (
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="px-4 py-2.5 rounded-xl border border-violet-400/30 bg-violet-500/10 text-xs font-medium text-violet-200 hover:bg-violet-500/20 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In to Persist Progress
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="glass-surface-elevated rounded-2xl p-6">
        <div className="flex items-center justify-between text-sm mb-2.5 tabular-nums">
          <span className="font-medium text-white">{careerPath} Completion</span>
          <span className="font-mono text-violet-300">
            {completedCount}/{modules.length} Months · {pct}%
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-violet-500 to-emerald-400 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="glass-surface rounded-2xl p-6 h-56 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {modules.map((mod) => (
            <div
              key={mod.id}
              className={`glass-surface rounded-2xl p-6 transition-colors ${
                mod.completed ? 'border-emerald-400/35' : 'border-white/10'
              }`}
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <p className="font-mono tabular-nums text-xs text-violet-300 mb-1">
                    Month {mod.month}
                  </p>
                  <h2 className="font-display text-lg font-bold text-white">{mod.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggle(mod)}
                  aria-label={`Mark Month ${mod.month} as ${mod.completed ? 'incomplete' : 'completed'}`}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    mod.completed
                      ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                      : 'border-white/12 bg-white/5 text-slate-300 hover:text-white'
                  }`}
                >
                  {mod.completed ? (
                    <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Square className="w-3.5 h-3.5" />
                  )}
                  {mod.completed ? 'Completed' : 'Mark Done'}
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <p className="text-slate-400 mb-1">Core Topics</p>
                  <p className="text-slate-200">{mod.topics.join(' · ')}</p>
                </div>

                <div>
                  <p className="text-slate-400 mb-1">Weekly Goals</p>
                  <ul className="space-y-1 text-slate-300">
                    {mod.weeklyGoals.map((g) => (
                      <li key={g}>· {g}</li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-violet-300 font-medium">Project: </span>
                    <span className="text-white">{mod.practicalProject}</span>
                  </div>
                </div>

                <div>
                  <p className="text-slate-400">
                    Resources: <span className="text-slate-300">{mod.resources.join(' · ')}</span>
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
