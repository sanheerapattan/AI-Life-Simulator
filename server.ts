import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { createServer as createViteServer } from 'vite';
import { db } from './server/db.ts';
import {
  hashSecret,
  optionalAuth,
  requireAuth,
  signAuthToken,
  validatePasswordStrength,
  verifySecret,
  type AuthenticatedRequest,
} from './server/auth.ts';
import {
  DEFAULT_PROFILE,
  resolvePathSpec,
  runDecisionComparison,
  runFinancialProjection,
  runRuleBasedSimulation,
  runWhatIfSimulation,
} from './server/simulationEngine.ts';
import {
  generateCustomDecisionEnrichment,
  generateLifeAdvisorReply,
  generateSimulationAiSynthesis,
} from './server/geminiService.ts';
import type {
  ChatMessage,
  FinancialProjectionRequest,
  HabitConfig,
  SimulationHorizon,
  UserProfile,
} from './src/types.ts';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '1mb' }));

function getUserProfile(userId: number, fallbackName = 'Explorer'): UserProfile {
  const row = db
    .prepare('SELECT profile_json FROM profiles WHERE user_id = ?')
    .get(userId) as { profile_json?: string } | undefined;
  if (row?.profile_json) {
    try {
      return { ...DEFAULT_PROFILE, ...JSON.parse(row.profile_json) };
    } catch {
      return { ...DEFAULT_PROFILE, name: fallbackName };
    }
  }
  return { ...DEFAULT_PROFILE, name: fallbackName };
}

function sanitizeProfileInput(input: Partial<UserProfile>, fallbackName: string): UserProfile {
  const cleanArray = (arr: unknown, maxItems = 15): string[] =>
    Array.isArray(arr)
      ? arr
          .map((x) => (typeof x === 'string' ? x.trim().slice(0, 60) : ''))
          .filter(Boolean)
          .slice(0, maxItems)
      : [];

  return {
    name: typeof input.name === 'string' && input.name.trim() ? input.name.trim().slice(0, 80) : fallbackName,
    age: Number.isFinite(Number(input.age)) ? Math.min(99, Math.max(13, Number(input.age))) : DEFAULT_PROFILE.age,
    country: typeof input.country === 'string' && input.country.trim() ? input.country.trim().slice(0, 60) : DEFAULT_PROFILE.country,
    educationLevel: typeof input.educationLevel === 'string' ? input.educationLevel.trim().slice(0, 80) : DEFAULT_PROFILE.educationLevel,
    currentAcademicYear: typeof input.currentAcademicYear === 'string' ? input.currentAcademicYear.trim().slice(0, 50) : DEFAULT_PROFILE.currentAcademicYear,
    degree: typeof input.degree === 'string' ? input.degree.trim().slice(0, 80) : DEFAULT_PROFILE.degree,
    branch: typeof input.branch === 'string' ? input.branch.trim().slice(0, 80) : DEFAULT_PROFILE.branch,
    cgpa: typeof input.cgpa === 'string' ? input.cgpa.trim().slice(0, 20) : '',
    graduationYear: typeof input.graduationYear === 'string' ? input.graduationYear.trim().slice(0, 12) : DEFAULT_PROFILE.graduationYear,
    programmingLanguages: cleanArray(input.programmingLanguages),
    technicalSkills: cleanArray(input.technicalSkills),
    communicationSkills: Number.isFinite(Number(input.communicationSkills))
      ? Math.min(10, Math.max(1, Number(input.communicationSkills)))
      : DEFAULT_PROFILE.communicationSkills,
    otherSkills: cleanArray(input.otherSkills),
    dailyStudyHours: Number.isFinite(Number(input.dailyStudyHours))
      ? Math.min(16, Math.max(0.25, Number(input.dailyStudyHours)))
      : DEFAULT_PROFILE.dailyStudyHours,
    dailyScreenTime: Number.isFinite(Number(input.dailyScreenTime))
      ? Math.min(18, Math.max(0.5, Number(input.dailyScreenTime)))
      : DEFAULT_PROFILE.dailyScreenTime,
    learningConsistency: Number.isFinite(Number(input.learningConsistency))
      ? Math.min(100, Math.max(5, Number(input.learningConsistency)))
      : DEFAULT_PROFILE.learningConsistency,
    projectExperienceCount: Number.isFinite(Number(input.projectExperienceCount))
      ? Math.min(100, Math.max(0, Math.round(Number(input.projectExperienceCount))))
      : DEFAULT_PROFILE.projectExperienceCount,
    onlineCourseCount: Number.isFinite(Number(input.onlineCourseCount))
      ? Math.min(200, Math.max(0, Math.round(Number(input.onlineCourseCount))))
      : DEFAULT_PROFILE.onlineCourseCount,
    careerGoal: typeof input.careerGoal === 'string' ? input.careerGoal.trim().slice(0, 120) : DEFAULT_PROFILE.careerGoal,
    expectedSalaryUsd: Number.isFinite(Number(input.expectedSalaryUsd))
      ? Math.min(2000000, Math.max(0, Number(input.expectedSalaryUsd)))
      : DEFAULT_PROFILE.expectedSalaryUsd,
    preferredIndustry: typeof input.preferredIndustry === 'string' ? input.preferredIndustry.trim().slice(0, 80) : DEFAULT_PROFILE.preferredIndustry,
    careerInterests: cleanArray(input.careerInterests),
  };
}

// --- Auth Routes ---

app.post('/api/register', (req, res) => {
  try {
    const { name, email, password, recoveryPhrase } = req.body as {
      name?: string;
      email?: string;
      password?: string;
      recoveryPhrase?: string;
    };

    const cleanName = typeof name === 'string' ? name.trim().slice(0, 80) : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (!cleanName || cleanName.length < 2) {
      res.status(400).json({ error: 'Please provide your full name (at least 2 characters).' });
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    const pwError = validatePasswordStrength(password || '');
    if (pwError) {
      res.status(400).json({ error: pwError });
      return;
    }
    const cleanRecovery = typeof recoveryPhrase === 'string' ? recoveryPhrase.trim() : '';
    if (cleanRecovery.length < 4) {
      res.status(400).json({ error: 'Please provide a recovery phrase (at least 4 characters) for password resets.' });
      return;
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const hashedPassword = hashSecret(password!);
    const recoveryHash = hashSecret(cleanRecovery.toLowerCase());

    const insertUser = db
      .prepare('INSERT INTO users (name, email, hashed_password, recovery_hash) VALUES (?, ?, ?, ?)')
      .run(cleanName, cleanEmail, hashedPassword, recoveryHash);

    const userId = Number(insertUser.lastInsertRowid);
    const initialProfile: UserProfile = { ...DEFAULT_PROFILE, name: cleanName };

    db.prepare(
      'INSERT INTO profiles (user_id, education, skills_json, study_hours, career_goal, profile_json) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(
      userId,
      initialProfile.educationLevel,
      JSON.stringify([...initialProfile.programmingLanguages, ...initialProfile.technicalSkills]),
      initialProfile.dailyStudyHours,
      initialProfile.careerGoal,
      JSON.stringify(initialProfile)
    );

    const userRow = db
      .prepare('SELECT id, name, email, created_at FROM users WHERE id = ?')
      .get(userId) as { id: number; name: string; email: string; created_at: string };

    const token = signAuthToken({ userId: userRow.id, email: userRow.email, name: userRow.name });
    res.status(201).json({
      token,
      user: {
        id: userRow.id,
        name: userRow.name,
        email: userRow.email,
        createdAt: userRow.created_at,
      },
      profile: initialProfile,
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Unable to create account right now.' });
  }
});

app.post('/api/login', (req, res) => {
  try {
    const { email, password } = req.body as { email?: string; password?: string };
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!cleanEmail || typeof password !== 'string' || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const user = db
      .prepare('SELECT id, name, email, hashed_password, created_at FROM users WHERE email = ?')
      .get(cleanEmail) as
      | { id: number; name: string; email: string; hashed_password: string; created_at: string }
      | undefined;

    if (!user || !verifySecret(password, user.hashed_password)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const profile = getUserProfile(user.id, user.name);
    const token = signAuthToken({ userId: user.id, email: user.email, name: user.name });
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.created_at,
      },
      profile,
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});

app.post('/api/forgot-password', (req, res) => {
  try {
    const { email, recoveryPhrase, newPassword } = req.body as {
      email?: string;
      recoveryPhrase?: string;
      newPassword?: string;
    };

    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanRecovery = typeof recoveryPhrase === 'string' ? recoveryPhrase.trim().toLowerCase() : '';

    if (!cleanEmail || !cleanRecovery || !newPassword) {
      res.status(400).json({ error: 'Email, recovery phrase, and new password are required.' });
      return;
    }

    const pwError = validatePasswordStrength(newPassword);
    if (pwError) {
      res.status(400).json({ error: pwError });
      return;
    }

    const user = db
      .prepare('SELECT id, recovery_hash FROM users WHERE email = ?')
      .get(cleanEmail) as { id: number; recovery_hash: string } | undefined;

    if (!user || !verifySecret(cleanRecovery, user.recovery_hash)) {
      res.status(400).json({ error: 'Invalid email or recovery phrase.' });
      return;
    }

    const updatedHash = hashSecret(newPassword);
    db.prepare('UPDATE users SET hashed_password = ? WHERE id = ?').run(updatedHash, user.id);

    res.json({ message: 'Password updated successfully. You can now sign in with your new password.' });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ error: 'Unable to reset password right now.' });
  }
});

app.get('/api/me', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.userId;
  const user = db
    .prepare('SELECT id, name, email, created_at FROM users WHERE id = ?')
    .get(userId) as { id: number; name: string; email: string; created_at: string } | undefined;

  if (!user) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }

  const profile = getUserProfile(user.id, user.name);
  res.json({
    user: { id: user.id, name: user.name, email: user.email, createdAt: user.created_at },
    profile,
  });
});

// --- Profile Routes ---

app.get('/api/profile', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.userId;
  const profile = getUserProfile(userId, req.user!.name);
  res.json({ profile });
});

app.put('/api/profile', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.userId;
    const sanitized = sanitizeProfileInput(req.body as Partial<UserProfile>, req.user!.name);

    db.prepare('UPDATE users SET name = ? WHERE id = ?').run(sanitized.name, userId);
    db.prepare(
      `INSERT INTO profiles (user_id, education, skills_json, study_hours, career_goal, profile_json, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
       ON CONFLICT(user_id) DO UPDATE SET
         education = excluded.education,
         skills_json = excluded.skills_json,
         study_hours = excluded.study_hours,
         career_goal = excluded.career_goal,
         profile_json = excluded.profile_json,
         updated_at = datetime('now')`
    ).run(
      userId,
      sanitized.educationLevel,
      JSON.stringify([...sanitized.programmingLanguages, ...sanitized.technicalSkills]),
      sanitized.dailyStudyHours,
      sanitized.careerGoal,
      JSON.stringify(sanitized)
    );

    res.json({ profile: sanitized, message: 'Profile saved successfully.' });
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ error: 'Failed to save profile.' });
  }
});

// --- Simulation Routes ---

app.post('/api/simulate', optionalAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { decision, customDecision, horizonYears, profileOverride, includeAi } = req.body as {
      decision?: string;
      customDecision?: string;
      horizonYears?: number;
      profileOverride?: Partial<UserProfile>;
      includeAi?: boolean;
    };

    const validHorizons: SimulationHorizon[] = [1, 3, 5, 10];
    const horizon: SimulationHorizon = validHorizons.includes(horizonYears as SimulationHorizon)
      ? (horizonYears as SimulationHorizon)
      : 5;

    const cleanDecision = typeof decision === 'string' && decision.trim() ? decision.trim() : 'Learn Artificial Intelligence';
    const cleanCustom = typeof customDecision === 'string' ? customDecision.trim().slice(0, 120) : undefined;

    if (cleanDecision === 'Custom Decision' && (!cleanCustom || cleanCustom.length < 3)) {
      res.status(400).json({ error: 'Please enter a custom decision description (at least 3 characters).' });
      return;
    }

    const baseProfile = req.user
      ? getUserProfile(req.user.userId, req.user.name)
      : DEFAULT_PROFILE;
    const profile = profileOverride ? sanitizeProfileInput({ ...baseProfile, ...profileOverride }, baseProfile.name) : baseProfile;

    let result = runRuleBasedSimulation(profile, cleanDecision, cleanCustom, horizon);

    if (includeAi) {
      try {
        if (cleanDecision === 'Custom Decision' && cleanCustom) {
          const customAi = await generateCustomDecisionEnrichment(profile, cleanCustom, horizon);
          if (Array.isArray(customAi.skillsRequired) && customAi.skillsRequired.length > 0) {
            result.skillsRequired = customAi.skillsRequired.slice(0, 6);
          }
          if (Array.isArray(customAi.possibleRoles) && customAi.possibleRoles.length > 0) {
            result.possibleRoles = customAi.possibleRoles.slice(0, 5);
          }
          if (Array.isArray(customAi.challenges) && customAi.challenges.length > 0) {
            result.challenges = customAi.challenges.slice(0, 4);
          }
          if (customAi.shortTermSummary) result.shortTermSummary = customAi.shortTermSummary;
          if (customAi.mediumTermSummary) result.mediumTermSummary = customAi.mediumTermSummary;
          if (customAi.longTermSummary) result.longTermSummary = customAi.longTermSummary;
        }
        const aiSynthesis = await generateSimulationAiSynthesis(profile, result);
        result.aiSynthesis = aiSynthesis;
      } catch (aiErr) {
        const msg = aiErr instanceof Error ? aiErr.message : 'AI synthesis unavailable.';
        result.aiError = `AI synthesis error: ${msg}`;
      }
    }

    if (req.user) {
      const insertSim = db
        .prepare(
          'INSERT INTO simulations (user_id, decision, simulation_period, readiness_score, result_json) VALUES (?, ?, ?, ?, ?)'
        )
        .run(req.user.userId, result.decision, horizon, result.readinessScore, JSON.stringify(result));

      const simId = Number(insertSim.lastInsertRowid);
      result.id = simId;
      result.createdAt = new Date().toISOString();

      const insertScenario = db.prepare(
        'INSERT INTO scenarios (simulation_id, scenario_type, career_score, estimated_salary, description) VALUES (?, ?, ?, ?, ?)'
      );
      for (const sc of result.scenarios) {
        insertScenario.run(
          simId,
          sc.type,
          sc.learningProgressScore,
          Math.round((sc.salaryRangeMinUsd + sc.salaryRangeMaxUsd) / 2),
          sc.careerSituation
        );
      }

      // Persist updated id inside result_json
      db.prepare('UPDATE simulations SET result_json = ? WHERE id = ?').run(JSON.stringify(result), simId);
    }

    res.json({ simulation: result });
  } catch (err) {
    console.error('Simulate error:', err);
    res.status(500).json({ error: 'Simulation engine error.' });
  }
});

app.post('/api/what-if', optionalAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { habitsA, habitsB, horizonYears } = req.body as {
      habitsA?: HabitConfig;
      habitsB?: HabitConfig;
      horizonYears?: SimulationHorizon;
    };

    if (!habitsA || !habitsB) {
      res.status(400).json({ error: 'Both Scenario A and Scenario B configurations are required.' });
      return;
    }

    const validHorizons: SimulationHorizon[] = [1, 3, 5, 10];
    const horizon: SimulationHorizon = validHorizons.includes(horizonYears as SimulationHorizon)
      ? (horizonYears as SimulationHorizon)
      : 5;

    const profile = req.user ? getUserProfile(req.user.userId, req.user.name) : DEFAULT_PROFILE;
    const whatIf = runWhatIfSimulation(profile, habitsA, habitsB, horizon);

    res.json({ whatIf });
  } catch (err) {
    console.error('What-if error:', err);
    res.status(500).json({ error: 'What-if simulation failed.' });
  }
});

app.post('/api/compare', optionalAuth, (req: AuthenticatedRequest, res) => {
  try {
    const { decisions, horizonYears, save } = req.body as {
      decisions?: string[];
      horizonYears?: SimulationHorizon;
      save?: boolean;
    };

    if (!Array.isArray(decisions) || decisions.length < 2) {
      res.status(400).json({ error: 'Please select at least 2 decisions to compare.' });
      return;
    }

    const validHorizons: SimulationHorizon[] = [1, 3, 5, 10];
    const horizon: SimulationHorizon = validHorizons.includes(horizonYears as SimulationHorizon)
      ? (horizonYears as SimulationHorizon)
      : 5;

    const profile = req.user ? getUserProfile(req.user.userId, req.user.name) : DEFAULT_PROFILE;
    const comparison = runDecisionComparison(profile, decisions, horizon);

    if (save && req.user) {
      const info = db
        .prepare('INSERT INTO comparisons (user_id, title, decisions_json, result_json) VALUES (?, ?, ?, ?)')
        .run(req.user.userId, comparison.title, JSON.stringify(decisions), JSON.stringify(comparison));
      comparison.id = Number(info.lastInsertRowid);
      comparison.createdAt = new Date().toISOString();
    }

    res.json({ comparison });
  } catch (err) {
    console.error('Compare error:', err);
    res.status(500).json({ error: 'Decision comparison failed.' });
  }
});

app.get('/api/comparisons', requireAuth, (req: AuthenticatedRequest, res) => {
  const rows = db
    .prepare('SELECT id, title, result_json, created_at FROM comparisons WHERE user_id = ? ORDER BY id DESC LIMIT 25')
    .all(req.user!.userId) as Array<{ id: number; title: string; result_json: string; created_at: string }>;

  const comparisons = rows.map((r) => {
    const parsed = JSON.parse(r.result_json);
    return { ...parsed, id: r.id, createdAt: r.created_at };
  });
  res.json({ comparisons });
});

app.delete('/api/comparisons/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM comparisons WHERE id = ? AND user_id = ?').run(id, req.user!.userId);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Saved comparison not found.' });
    return;
  }
  res.json({ deleted: true });
});

app.post('/api/financial-projection', (req, res) => {
  try {
    const body = req.body as FinancialProjectionRequest;
    if (!body?.careerChoice) {
      res.status(400).json({ error: 'Career choice is required.' });
      return;
    }
    const projection = runFinancialProjection({
      careerChoice: body.careerChoice,
      location: body.location || 'United States',
      dailyStudyHours: Number(body.dailyStudyHours) || 2,
      experienceLevel: body.experienceLevel || 'Student / Fresher',
      currentAnnualIncomeUsd: Number(body.currentAnnualIncomeUsd) || 0,
    });
    res.json({ projection });
  } catch (err) {
    console.error('Financial projection error:', err);
    res.status(500).json({ error: 'Failed to calculate financial projection.' });
  }
});

// --- History Routes ---

app.get('/api/history', requireAuth, (req: AuthenticatedRequest, res) => {
  const rows = db
    .prepare(
      'SELECT id, decision, simulation_period, readiness_score, result_json, created_at FROM simulations WHERE user_id = ? ORDER BY id DESC LIMIT 50'
    )
    .all(req.user!.userId) as Array<{
      id: number;
      decision: string;
      simulation_period: number;
      readiness_score: number;
      result_json: string;
      created_at: string;
    }>;

  const history = rows.map((r) => {
    const parsed = JSON.parse(r.result_json);
    return {
      ...parsed,
      id: r.id,
      createdAt: r.created_at,
    };
  });

  res.json({ history });
});

app.get('/api/simulation/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  const row = db
    .prepare('SELECT id, result_json, created_at FROM simulations WHERE id = ? AND user_id = ?')
    .get(id, req.user!.userId) as { id: number; result_json: string; created_at: string } | undefined;

  if (!row) {
    res.status(404).json({ error: 'Simulation not found.' });
    return;
  }

  const simulation = { ...JSON.parse(row.result_json), id: row.id, createdAt: row.created_at };
  res.json({ simulation });
});

app.delete('/api/simulation/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  const info = db.prepare('DELETE FROM simulations WHERE id = ? AND user_id = ?').run(id, req.user!.userId);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Simulation not found.' });
    return;
  }
  res.json({ deleted: true });
});

// --- Roadmap Routes ---

app.get('/api/roadmap', optionalAuth, (req: AuthenticatedRequest, res) => {
  const careerPath = typeof req.query.careerPath === 'string' ? req.query.careerPath : 'Learn Artificial Intelligence';
  const spec = resolvePathSpec(careerPath);

  const completedSet = new Set<string>();
  if (req.user) {
    const rows = db
      .prepare('SELECT topic_id, completion_status FROM learning_progress WHERE user_id = ? AND career_path = ?')
      .all(req.user.userId, spec.name) as Array<{ topic_id: string; completion_status: number }>;
    for (const r of rows) {
      if (r.completion_status === 1) completedSet.add(r.topic_id);
    }
  }

  const modules = spec.roadmap.map((m) => ({
    ...m,
    completed: completedSet.has(m.id),
  }));

  res.json({ careerPath: spec.name, modules });
});

app.post('/api/roadmap/toggle', requireAuth, (req: AuthenticatedRequest, res) => {
  const { careerPath, topicId, topic, completed } = req.body as {
    careerPath?: string;
    topicId?: string;
    topic?: string;
    completed?: boolean;
  };

  if (!careerPath || !topicId) {
    res.status(400).json({ error: 'careerPath and topicId are required.' });
    return;
  }

  const statusInt = completed ? 1 : 0;
  db.prepare(
    `INSERT INTO learning_progress (user_id, career_path, topic_id, topic, completion_status, updated_at)
     VALUES (?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(user_id, career_path, topic_id) DO UPDATE SET
       completion_status = excluded.completion_status,
       updated_at = datetime('now')`
  ).run(req.user!.userId, careerPath, topicId, topic || topicId, statusInt);

  res.json({ ok: true, topicId, completed: Boolean(completed) });
});

// --- AI Life Advisor Chat Routes ---

app.get('/api/chat/history', requireAuth, (req: AuthenticatedRequest, res) => {
  const rows = db
    .prepare('SELECT id, role, content, created_at FROM chat_messages WHERE user_id = ? ORDER BY id ASC LIMIT 50')
    .all(req.user!.userId) as Array<{ id: number; role: 'user' | 'assistant'; content: string; created_at: string }>;

  res.json({
    messages: rows.map((r) => ({ id: r.id, role: r.role, content: r.content, createdAt: r.created_at })),
  });
});

app.delete('/api/chat/history', requireAuth, (req: AuthenticatedRequest, res) => {
  db.prepare('DELETE FROM chat_messages WHERE user_id = ?').run(req.user!.userId);
  res.json({ cleared: true });
});

app.post('/api/chat', optionalAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { message, history, profileOverride } = req.body as {
      message?: string;
      history?: ChatMessage[];
      profileOverride?: Partial<UserProfile>;
    };

    const cleanMessage = typeof message === 'string' ? message.trim() : '';
    if (!cleanMessage) {
      res.status(400).json({ error: 'Please enter a message for Life Advisor.' });
      return;
    }

    const baseProfile = req.user ? getUserProfile(req.user.userId, req.user.name) : DEFAULT_PROFILE;
    const profile = profileOverride ? sanitizeProfileInput({ ...baseProfile, ...profileOverride }, baseProfile.name) : baseProfile;

    let recentSimulations: Array<{ decision: string; readinessScore: number; horizonYears: number; createdAt: string }> = [];
    if (req.user) {
      const simRows = db
        .prepare('SELECT decision, readiness_score, simulation_period, created_at FROM simulations WHERE user_id = ? ORDER BY id DESC LIMIT 5')
        .all(req.user.userId) as Array<{
          decision: string;
          readiness_score: number;
          simulation_period: number;
          created_at: string;
        }>;
      recentSimulations = simRows.map((s) => ({
        decision: s.decision,
        readinessScore: s.readiness_score,
        horizonYears: s.simulation_period,
        createdAt: s.created_at,
      }));
    }

    const reply = await generateLifeAdvisorReply(
      cleanMessage,
      profile,
      recentSimulations,
      Array.isArray(history) ? history : []
    );

    if (req.user) {
      const insertMsg = db.prepare('INSERT INTO chat_messages (user_id, role, content) VALUES (?, ?, ?)');
      insertMsg.run(req.user.userId, 'user', cleanMessage);
      insertMsg.run(req.user.userId, 'assistant', reply);
    }

    res.json({ reply });
  } catch (err) {
    console.error('Advisor chat error:', err);
    const msg = err instanceof Error ? err.message : 'Unable to reach AI Life Advisor.';
    const status = msg.includes('GEMINI_API_KEY') ? 503 : 500;
    res.status(status).json({ error: msg });
  }
});

// --- Vite / Static Serving ---

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Life Simulator running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
