import React, { useState } from 'react';
import { Check, Plus, Save, UserCheck, X } from 'lucide-react';
import { api } from '../services/api';
import type { UserAccount, UserProfile } from '../types';

interface ProfileViewProps {
  user: UserAccount | null;
  profile: UserProfile;
  onProfileChange: (next: UserProfile) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

interface TagInputProps {
  label: string;
  items: string[];
  placeholder: string;
  onChange: (items: string[]) => void;
}

const TagListEditor: React.FC<TagInputProps> = ({ label, items, placeholder, onChange }) => {
  const [draft, setDraft] = useState('');

  const addItem = () => {
    const clean = draft.trim();
    if (!clean) return;
    if (!items.some((i) => i.toLowerCase() === clean.toLowerCase())) {
      onChange([...items, clean]);
    }
    setDraft('');
  };

  return (
    <div>
      <label className="block text-xs font-medium text-slate-300 mb-1.5">{label}</label>
      <div className="flex gap-2 mb-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addItem();
            }
          }}
          placeholder={placeholder}
          className="flex-1 rounded-xl bg-black/40 border border-white/12 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-400"
        />
        <button
          type="button"
          onClick={addItem}
          className="px-3.5 py-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-medium text-white inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add
        </button>
      </div>
      {items.length > 0 && (
        <div className="flex flex-wrap gap-2 text-xs text-slate-200">
          {items.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1"
            >
              <span>{item}</span>
              <button
                type="button"
                aria-label={`Remove ${item}`}
                onClick={() => onChange(items.filter((x) => x !== item))}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  profile,
  onProfileChange,
  onOpenAuth,
}) => {
  const [form, setForm] = useState<UserProfile>(profile);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const updateField = <K extends keyof UserProfile>(key: K, value: UserProfile[K]) => {
    const next = { ...form, [key]: value };
    setForm(next);
    onProfileChange(next);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setErrorMsg(null);

    if (!user) {
      onProfileChange(form);
      setStatusMsg('Applied to your active session. Sign in to persist your profile to the database.');
      return;
    }

    setSaving(true);
    try {
      const res = await api.updateProfile(form);
      onProfileChange(res.profile);
      setStatusMsg(res.message || 'Profile saved to your account.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Personal Profile & Habits</h1>
          <p className="text-sm text-slate-400 mt-1">
            Used to calibrate readiness scores, skill compatibility, and personalized advisor guidance.
          </p>
        </div>
        {!user && (
          <button
            type="button"
            onClick={() => onOpenAuth('register')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-violet-400/30 bg-violet-500/10 text-xs font-medium text-violet-200 hover:bg-violet-500/20 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <UserCheck className="w-4 h-4" />
            Sign In / Create Account to Persist
          </button>
        )}
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Personal & Educational */}
        <div className="grid lg:grid-cols-2 gap-6">
          <section className="glass-surface rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-white">Personal Information</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  className="w-full rounded-xl bg-black/40 border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-400"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Age</label>
                <input
                  type="number"
                  min={13}
                  max={99}
                  value={form.age}
                  onChange={(e) => updateField('age', Number(e.target.value))}
                  className="w-full rounded-xl bg-black/40 border border-white/12 px-3.5 py-2.5 text-sm text-white tabular-nums focus:outline-none focus:border-violet-400"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Country / Market</label>
                <select
                  value={form.country}
                  onChange={(e) => updateField('country', e.target.value)}
                  className="w-full rounded-xl bg-[#0D0B16] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-400"
                >
                  <option value="United States">United States</option>
                  <option value="India">India</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="Canada">Canada</option>
                  <option value="Germany">Germany</option>
                  <option value="Australia">Australia</option>
                  <option value="Singapore">Singapore</option>
                  <option value="Global Remote">Global Remote</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Education Level</label>
                <select
                  value={form.educationLevel}
                  onChange={(e) => updateField('educationLevel', e.target.value)}
                  className="w-full rounded-xl bg-[#0D0B16] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-400"
                >
                  <option value="High School">High School</option>
                  <option value="Undergraduate">Undergraduate</option>
                  <option value="Graduate / Master's">Graduate / Master&apos;s</option>
                  <option value="Fresh Graduate">Fresh Graduate</option>
                  <option value="Working Professional">Working Professional</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Current Academic / Career Stage</label>
              <input
                type="text"
                value={form.currentAcademicYear}
                onChange={(e) => updateField('currentAcademicYear', e.target.value)}
                placeholder="e.g., 3rd Year, 2 yrs experience"
                className="w-full rounded-xl bg-black/40 border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-400"
              />
            </div>
          </section>

          <section className="glass-surface rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-white">Educational Background</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Degree</label>
                <input
                  type="text"
                  value={form.degree}
                  onChange={(e) => updateField('degree', e.target.value)}
                  placeholder="B.Tech / B.S. / B.Com"
                  className="w-full rounded-xl bg-black/40 border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-400"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Branch / Major</label>
                <input
                  type="text"
                  value={form.branch}
                  onChange={(e) => updateField('branch', e.target.value)}
                  placeholder="Computer Science"
                  className="w-full rounded-xl bg-black/40 border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-400"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Current CGPA / GPA (optional)</label>
                <input
                  type="text"
                  value={form.cgpa}
                  onChange={(e) => updateField('cgpa', e.target.value)}
                  placeholder="8.2 or 3.6"
                  className="w-full rounded-xl bg-black/40 border border-white/12 px-3.5 py-2.5 text-sm text-white tabular-nums focus:outline-none focus:border-violet-400"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Graduation Year</label>
                <input
                  type="text"
                  value={form.graduationYear}
                  onChange={(e) => updateField('graduationYear', e.target.value)}
                  placeholder="2027"
                  className="w-full rounded-xl bg-black/40 border border-white/12 px-3.5 py-2.5 text-sm text-white tabular-nums focus:outline-none focus:border-violet-400"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Skills */}
        <section className="glass-surface rounded-2xl p-6 space-y-5">
          <h2 className="font-display text-base font-semibold text-white">Skills Inventory</h2>
          <div className="grid md:grid-cols-2 gap-5">
            <TagListEditor
              label="Programming Languages"
              items={form.programmingLanguages}
              placeholder="e.g., Python, TypeScript, Java"
              onChange={(items) => updateField('programmingLanguages', items)}
            />
            <TagListEditor
              label="Technical Skills & Frameworks"
              items={form.technicalSkills}
              placeholder="e.g., SQL, React, Machine Learning"
              onChange={(items) => updateField('technicalSkills', items)}
            />
            <TagListEditor
              label="Other Relevant Skills"
              items={form.otherSkills}
              placeholder="e.g., Research Writing, Leadership"
              onChange={(items) => updateField('otherSkills', items)}
            />
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-slate-300">Communication Skills</label>
                <span className="font-mono tabular-nums text-xs text-violet-300">
                  {form.communicationSkills} / 10
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={form.communicationSkills}
                onChange={(e) => updateField('communicationSkills', Number(e.target.value))}
                className="w-full accent-violet-500 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                <span>Developing</span>
                <span>Fluent & Confident</span>
              </div>
            </div>
          </div>
        </section>

        {/* Habits & Career Goals */}
        <div className="grid lg:grid-cols-2 gap-6">
          <section className="glass-surface rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-white">Current Learning Habits</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-slate-300">Daily Study Hours</span>
                  <span className="font-mono tabular-nums text-violet-300">{form.dailyStudyHours}h</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={10}
                  step={0.5}
                  value={form.dailyStudyHours}
                  onChange={(e) => updateField('dailyStudyHours', Number(e.target.value))}
                  className="w-full accent-violet-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-slate-300">Learning Consistency</span>
                  <span className="font-mono tabular-nums text-violet-300">{form.learningConsistency}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={form.learningConsistency}
                  onChange={(e) => updateField('learningConsistency', Number(e.target.value))}
                  className="w-full accent-violet-500 cursor-pointer"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Screen Time (hrs/day)</label>
                <input
                  type="number"
                  min={0.5}
                  max={18}
                  step={0.5}
                  value={form.dailyScreenTime}
                  onChange={(e) => updateField('dailyScreenTime', Number(e.target.value))}
                  className="w-full rounded-xl bg-black/40 border border-white/12 px-3 py-2 text-sm text-white tabular-nums focus:outline-none focus:border-violet-400"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Projects Built</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={form.projectExperienceCount}
                  onChange={(e) => updateField('projectExperienceCount', Number(e.target.value))}
                  className="w-full rounded-xl bg-black/40 border border-white/12 px-3 py-2 text-sm text-white tabular-nums focus:outline-none focus:border-violet-400"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Online Courses</label>
                <input
                  type="number"
                  min={0}
                  max={200}
                  value={form.onlineCourseCount}
                  onChange={(e) => updateField('onlineCourseCount', Number(e.target.value))}
                  className="w-full rounded-xl bg-black/40 border border-white/12 px-3 py-2 text-sm text-white tabular-nums focus:outline-none focus:border-violet-400"
                />
              </div>
            </div>
          </section>

          <section className="glass-surface rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-white">Career Targets</h2>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Current Career Goal</label>
              <input
                type="text"
                value={form.careerGoal}
                onChange={(e) => updateField('careerGoal', e.target.value)}
                placeholder="e.g., Applied AI Engineer"
                className="w-full rounded-xl bg-black/40 border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-400"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Expected Annual Salary (USD)</label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={form.expectedSalaryUsd}
                  onChange={(e) => updateField('expectedSalaryUsd', Number(e.target.value))}
                  className="w-full rounded-xl bg-black/40 border border-white/12 px-3.5 py-2.5 text-sm text-white tabular-nums focus:outline-none focus:border-violet-400"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Preferred Industry</label>
                <input
                  type="text"
                  value={form.preferredIndustry}
                  onChange={(e) => updateField('preferredIndustry', e.target.value)}
                  placeholder="Technology & AI"
                  className="w-full rounded-xl bg-black/40 border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-400"
                />
              </div>
            </div>

            <TagListEditor
              label="Career Interests"
              items={form.careerInterests}
              placeholder="e.g., Machine Learning, Cloud Architecture"
              onChange={(items) => updateField('careerInterests', items)}
            />
          </section>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="btn-violet-glow inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving Profile...' : user ? 'Save Profile to Account' : 'Apply Profile Settings'}
          </button>
        </div>
      </form>
    </div>
  );
};
