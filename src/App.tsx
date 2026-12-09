import { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Compass,
  DollarSign,
  GitBranch,
  History,
  LogOut,
  MessageSquare,
  User,
} from 'lucide-react';
import { LandingPage } from './components/LandingPage';
import { AuthModal } from './components/AuthModal';
import { SimulatorWorkspace } from './components/SimulatorWorkspace';
import { WhatIfView } from './components/WhatIfView';
import { CompareDecisionsView } from './components/CompareDecisionsView';
import { FinancialSimulatorView } from './components/FinancialSimulatorView';
import { RoadmapView } from './components/RoadmapView';
import { HistoryView } from './components/HistoryView';
import { LifeAdvisorView } from './components/LifeAdvisorView';
import { ProfileView } from './components/ProfileView';
import { setAuthToken } from './services/api';
import type { SimulationResult, UserAccount, UserProfile } from './types';

type WorkspaceTab =
  | 'simulator'
  | 'whatif'
  | 'compare'
  | 'financials'
  | 'roadmap'
  | 'advisor'
  | 'history'
  | 'profile';

const INITIAL_PROFILE: UserProfile = {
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

const WORKSPACE_TABS: Array<{ id: WorkspaceTab; label: string; icon: typeof Compass }> = [
  { id: 'simulator', label: 'Simulator', icon: Compass },
  { id: 'whatif', label: 'What-If Mode', icon: GitBranch },
  { id: 'compare', label: 'Compare', icon: BarChart3 },
  { id: 'financials', label: 'Financials', icon: DollarSign },
  { id: 'roadmap', label: 'Roadmap', icon: BookOpen },
  { id: 'advisor', label: 'Life Advisor', icon: MessageSquare },
  { id: 'history', label: 'History', icon: History },
  { id: 'profile', label: 'Profile', icon: User },
];

export default function App() {
  const [viewMode, setViewMode] = useState<'landing' | 'workspace'>('landing');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('simulator');

  const [user, setUser] = useState<UserAccount | null>(null);
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'forgot' | null>(null);

  const [presetDecision, setPresetDecision] = useState<string | undefined>(undefined);
  const [activeSimulation, setActiveSimulation] = useState<SimulationResult | null>(null);

  const handleStartSimulation = (decision?: string) => {
    if (decision) {
      setPresetDecision(decision);
      setActiveSimulation(null);
    }
    setActiveTab('simulator');
    setViewMode('workspace');
  };

  const handleOpenWhatIf = (decision?: string) => {
    if (decision) setPresetDecision(decision);
    setActiveTab('whatif');
    setViewMode('workspace');
  };

  const handleLogout = () => {
    setAuthToken(null);
    setUser(null);
    setProfile(INITIAL_PROFILE);
    setActiveSimulation(null);
  };

  return (
    <>
      {viewMode === 'landing' ? (
        <LandingPage
          user={user}
          onStartSimulation={handleStartSimulation}
          onOpenWhatIf={() => handleOpenWhatIf()}
          onOpenAuth={(mode) => setAuthModalMode(mode)}
          onOpenWorkspace={() => setViewMode('workspace')}
        />
      ) : (
        <div className="min-h-screen bg-[#09080F] text-[#F4F2FA] flex flex-col">
          {/* Top Bar Contract: 3 zones separated by gap-8 */}
          <header className="sticky top-0 z-40 border-b border-white/10 bg-[#09080F]/90 backdrop-blur-xl">
            <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between gap-8">
              <button
                type="button"
                onClick={() => setViewMode('landing')}
                className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                AI Life Simulator
              </button>

              <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-300">
                <button
                  type="button"
                  onClick={() => setActiveTab('simulator')}
                  className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'simulator' ? 'text-white' : 'hover:text-white'
                  }`}
                >
                  Simulator
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('whatif')}
                  className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'whatif' ? 'text-white' : 'hover:text-white'
                  }`}
                >
                  What-If Mode
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('compare')}
                  className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'compare' ? 'text-white' : 'hover:text-white'
                  }`}
                >
                  Compare
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('roadmap')}
                  className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'roadmap' ? 'text-white' : 'hover:text-white'
                  }`}
                >
                  Roadmap
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('advisor')}
                  className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'advisor' ? 'text-white' : 'hover:text-white'
                  }`}
                >
                  Life Advisor
                </button>
              </nav>

              <div className="shrink-0 flex items-center gap-3">
                {user ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-medium text-white whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out ({user.name.split(' ')[0]})
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAuthModalMode('login')}
                    className="btn-violet-glow px-4 py-2 rounded-xl text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Sign In
                  </button>
                )}
              </div>
            </div>
          </header>

          {/* Workspace Module Toolbar */}
          <div className="border-b border-white/8 bg-[#0D0B16]">
            <div className="max-w-7xl mx-auto px-6 py-2.5 flex items-center gap-1.5 overflow-x-auto">
              {WORKSPACE_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-violet-600/25 text-white border border-violet-400/35'
                        : 'text-slate-400 hover:text-white border border-transparent'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
            {activeTab === 'simulator' && (
              <SimulatorWorkspace
                profile={profile}
                initialDecision={presetDecision}
                activeResult={activeSimulation}
                onResultReady={setActiveSimulation}
                onSendToWhatIf={(dec) => handleOpenWhatIf(dec)}
                onOpenRoadmap={(dec) => {
                  setPresetDecision(dec);
                  setActiveTab('roadmap');
                }}
              />
            )}

            {activeTab === 'whatif' && (
              <WhatIfView profile={profile} presetDecision={presetDecision} />
            )}

            {activeTab === 'compare' && (
              <CompareDecisionsView
                user={user}
                onOpenAuth={(mode) => setAuthModalMode(mode)}
              />
            )}

            {activeTab === 'financials' && <FinancialSimulatorView profile={profile} />}

            {activeTab === 'roadmap' && (
              <RoadmapView
                user={user}
                initialCareerPath={presetDecision || activeSimulation?.decision}
                onOpenAuth={(mode) => setAuthModalMode(mode)}
              />
            )}

            {activeTab === 'advisor' && <LifeAdvisorView user={user} profile={profile} />}

            {activeTab === 'history' && (
              <HistoryView
                user={user}
                onOpenSimulation={(sim) => {
                  setActiveSimulation(sim);
                  setActiveTab('simulator');
                }}
                onOpenAuth={(mode) => setAuthModalMode(mode)}
              />
            )}

            {activeTab === 'profile' && (
              <ProfileView
                user={user}
                profile={profile}
                onProfileChange={setProfile}
                onOpenAuth={(mode) => setAuthModalMode(mode)}
              />
            )}
          </main>
        </div>
      )}

      {authModalMode && (
        <AuthModal
          initialMode={authModalMode}
          onClose={() => setAuthModalMode(null)}
          onSuccess={(authedUser, authedProfile) => {
            setUser(authedUser);
            setProfile(authedProfile);
            setAuthModalMode(null);
          }}
        />
      )}
    </>
  );
}
