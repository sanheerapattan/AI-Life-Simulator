import React, { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Info } from 'lucide-react';
import { api } from '../services/api';
import {
  PREDEFINED_DECISIONS,
  type FinancialProjectionRequest,
  type FinancialProjectionResponse,
  type UserProfile,
} from '../types';

interface FinancialSimulatorViewProps {
  profile: UserProfile;
}

const LOCATIONS = [
  'United States',
  'India',
  'United Kingdom',
  'Canada',
  'Germany',
  'Australia',
  'Singapore',
  'Global Remote',
];

const EXPERIENCE_LEVELS: FinancialProjectionRequest['experienceLevel'][] = [
  'Student / Fresher',
  'Junior (1-2 yrs)',
  'Mid-Level (3-5 yrs)',
  'Senior (5+ yrs)',
];

export const FinancialSimulatorView: React.FC<FinancialSimulatorViewProps> = ({ profile }) => {
  const [careerChoice, setCareerChoice] = useState<string>('Learn Artificial Intelligence');
  const [location, setLocation] = useState<string>(profile.country || 'United States');
  const [dailyStudyHours, setDailyStudyHours] = useState<number>(profile.dailyStudyHours || 2);
  const [experienceLevel, setExperienceLevel] =
    useState<FinancialProjectionRequest['experienceLevel']>('Student / Fresher');
  const [currentAnnualIncomeUsd, setCurrentAnnualIncomeUsd] = useState<number>(0);

  const [projection, setProjection] = useState<FinancialProjectionResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void api
      .projectFinancials({
        careerChoice,
        location,
        dailyStudyHours,
        experienceLevel,
        currentAnnualIncomeUsd,
      })
      .then((res) => {
        if (active) {
          setProjection(res.projection);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to compute financial projection.');
      });

    return () => {
      active = false;
    };
  }, [careerChoice, location, dailyStudyHours, experienceLevel, currentAnnualIncomeUsd]);

  return (
    <div className="space-y-6">
      <div className="glass-surface rounded-2xl p-6 space-y-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Financial Growth Simulator</h1>
          <p className="text-sm text-slate-400 mt-1">
            Explore illustrative compensation progression across career tracks, regional markets, and study pace.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Career Choice</label>
            <select
              value={careerChoice}
              onChange={(e) => setCareerChoice(e.target.value)}
              className="w-full rounded-xl bg-[#0D0B16] border border-white/12 px-3 py-2.5 text-sm text-white"
            >
              {PREDEFINED_DECISIONS.filter((d) => d !== 'Custom Decision').map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Location / Market</label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-xl bg-[#0D0B16] border border-white/12 px-3 py-2.5 text-sm text-white"
            >
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Experience Level</label>
            <select
              value={experienceLevel}
              onChange={(e) =>
                setExperienceLevel(e.target.value as FinancialProjectionRequest['experienceLevel'])
              }
              className="w-full rounded-xl bg-[#0D0B16] border border-white/12 px-3 py-2.5 text-sm text-white"
            >
              {EXPERIENCE_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Current Income (USD/yr)
            </label>
            <input
              type="number"
              min={0}
              step={1000}
              value={currentAnnualIncomeUsd}
              onChange={(e) => setCurrentAnnualIncomeUsd(Number(e.target.value))}
              className="w-full rounded-xl bg-black/40 border border-white/12 px-3 py-2.5 text-sm text-white tabular-nums"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-2">
              <span className="text-slate-300">Daily Learning Hours</span>
              <span className="font-mono tabular-nums text-violet-300">{dailyStudyHours}h</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={8}
              step={0.5}
              value={dailyStudyHours}
              onChange={(e) => setDailyStudyHours(Number(e.target.value))}
              className="w-full accent-violet-500 cursor-pointer"
            />
          </div>
        </div>

        {error && <p className="text-xs text-rose-300">{error}</p>}
      </div>

      {projection && (
        <div className="space-y-6">
          <div className="glass-surface-elevated rounded-2xl p-6 grid sm:grid-cols-2 lg:grid-cols-5 gap-6 tabular-nums">
            <div>
              <p className="text-xs text-slate-400">Current Annual Income</p>
              <p className="font-mono text-2xl font-bold text-slate-200 mt-1">
                ${projection.currentIncomeUsd.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Potential Starting Salary</p>
              <p className="font-mono text-2xl font-bold text-white mt-1">
                ${projection.startingSalaryUsd.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Estimated Year 3</p>
              <p className="font-mono text-2xl font-bold text-violet-300 mt-1">
                ${projection.year3SalaryUsd.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Estimated Year 5</p>
              <p className="font-mono text-2xl font-bold text-violet-200 mt-1">
                ${projection.year5SalaryUsd.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Estimated Year 10</p>
              <p className="font-mono text-2xl font-bold text-emerald-300 mt-1">
                ${projection.year10SalaryUsd.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 glass-surface rounded-2xl p-6">
              <h2 className="font-display text-base font-semibold text-white mb-1">
                10-Year Illustrative Financial Growth Curve
              </h2>
              <p className="text-xs text-slate-400 mb-5">
                Conservative vs Baseline vs Accelerated compensation scenarios ({projection.location})
              </p>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={projection.yearlySeries}>
                    <defs>
                      <linearGradient id="finAcc" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#34D399" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#34D399" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="finBase" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
                    <XAxis dataKey="year" stroke="#94A3B8" fontSize={12} />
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
                      dataKey="accelerated"
                      name="Accelerated"
                      stroke="#34D399"
                      fill="url(#finAcc)"
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="baseline"
                      name="Baseline"
                      stroke="#A78BFA"
                      fill="url(#finBase)"
                      strokeWidth={2.5}
                    />
                    <Area
                      type="monotone"
                      dataKey="conservative"
                      name="Conservative"
                      stroke="#FBBF24"
                      fill="transparent"
                      strokeWidth={1.8}
                      strokeDasharray="4 4"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-4 glass-surface rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-xs font-medium text-violet-300">
                <Info className="w-4 h-4 shrink-0" />
                <span>Documented Salary Assumptions</span>
              </div>
              <ul className="space-y-2.5 text-xs text-slate-300 leading-relaxed">
                {projection.assumptionsUsed.map((a) => (
                  <li key={a} className="pb-2 border-b border-white/8 last:border-b-0">
                    {a}
                  </li>
                ))}
              </ul>
              <p className="text-[11px] text-slate-400 leading-relaxed pt-1">
                Note: Figures are illustrative planning benchmarks derived from configurable market multipliers, not verified employer salary guarantees.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
