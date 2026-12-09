import type {
  ChatMessage,
  ComparisonResponse,
  FinancialProjectionRequest,
  FinancialProjectionResponse,
  HabitConfig,
  RoadmapModule,
  SimulationHorizon,
  SimulationResult,
  UserAccount,
  UserProfile,
  WhatIfResult,
} from '../types';

let inMemoryAuthToken: string | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryAuthToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryAuthToken;
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  if (inMemoryAuthToken) {
    headers.Authorization = `Bearer ${inMemoryAuthToken}`;
  }

  const res = await fetch(path, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  register: (payload: { name: string; email: string; password: string; recoveryPhrase: string }) =>
    apiRequest<{ token: string; user: UserAccount; profile: UserProfile }>('/api/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    apiRequest<{ token: string; user: UserAccount; profile: UserProfile }>('/api/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  forgotPassword: (payload: { email: string; recoveryPhrase: string; newPassword: string }) =>
    apiRequest<{ message: string }>('/api/forgot-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getProfile: () => apiRequest<{ profile: UserProfile }>('/api/profile'),

  updateProfile: (profile: UserProfile) =>
    apiRequest<{ profile: UserProfile; message: string }>('/api/profile', {
      method: 'PUT',
      body: JSON.stringify(profile),
    }),

  runSimulation: (payload: {
    decision: string;
    customDecision?: string;
    horizonYears: SimulationHorizon;
    profileOverride?: Partial<UserProfile>;
    includeAi?: boolean;
  }) =>
    apiRequest<{ simulation: SimulationResult }>('/api/simulate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  runWhatIf: (payload: {
    habitsA: HabitConfig;
    habitsB: HabitConfig;
    horizonYears: SimulationHorizon;
  }) =>
    apiRequest<{ whatIf: WhatIfResult }>('/api/what-if', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  compareDecisions: (payload: {
    decisions: string[];
    horizonYears: SimulationHorizon;
    save?: boolean;
  }) =>
    apiRequest<{ comparison: ComparisonResponse }>('/api/compare', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getSavedComparisons: () => apiRequest<{ comparisons: ComparisonResponse[] }>('/api/comparisons'),

  deleteComparison: (id: number) =>
    apiRequest<{ deleted: boolean }>(`/api/comparisons/${id}`, { method: 'DELETE' }),

  projectFinancials: (payload: FinancialProjectionRequest) =>
    apiRequest<{ projection: FinancialProjectionResponse }>('/api/financial-projection', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getHistory: () => apiRequest<{ history: SimulationResult[] }>('/api/history'),

  getSimulationById: (id: number) => apiRequest<{ simulation: SimulationResult }>(`/api/simulation/${id}`),

  deleteSimulation: (id: number) =>
    apiRequest<{ deleted: boolean }>(`/api/simulation/${id}`, { method: 'DELETE' }),

  getRoadmap: (careerPath: string) =>
    apiRequest<{ careerPath: string; modules: RoadmapModule[] }>(
      `/api/roadmap?careerPath=${encodeURIComponent(careerPath)}`
    ),

  toggleRoadmapModule: (payload: {
    careerPath: string;
    topicId: string;
    topic: string;
    completed: boolean;
  }) =>
    apiRequest<{ ok: boolean; topicId: string; completed: boolean }>('/api/roadmap/toggle', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  sendAdvisorMessage: (payload: {
    message: string;
    history: ChatMessage[];
    profileOverride?: Partial<UserProfile>;
  }) =>
    apiRequest<{ reply: string }>('/api/chat', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getChatHistory: () => apiRequest<{ messages: ChatMessage[] }>('/api/chat/history'),

  clearChatHistory: () => apiRequest<{ cleared: boolean }>('/api/chat/history', { method: 'DELETE' }),
};
