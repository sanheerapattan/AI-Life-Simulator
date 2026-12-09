import { GoogleGenAI, Type } from '@google/genai';
import type { ChatMessage, SimulationResult, UserProfile } from '../src/types.ts';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export async function generateSimulationAiSynthesis(
  profile: UserProfile,
  simulation: SimulationResult
): Promise<string> {
  const ai = getAiClient();
  const prompt = `
You are an analytical career and learning strategist for AI Life Simulator.
Do NOT claim to predict the exact future or present estimates as guaranteed probabilities.
Provide a concise, grounded, 3-paragraph personalized analysis for the user's simulation:

User Profile:
- Name: ${profile.name}, Age: ${profile.age}, Country: ${profile.country}
- Education: ${profile.educationLevel} (${profile.degree} in ${profile.branch}, Graduation: ${profile.graduationYear})
- Current Skills: ${[...profile.programmingLanguages, ...profile.technicalSkills].join(', ') || 'Beginner'}
- Study Habits: ${profile.dailyStudyHours}h/day, ${profile.learningConsistency}% consistency, ${profile.projectExperienceCount} projects
- Goal: ${profile.careerGoal}

Selected Decision: ${simulation.decision} (${simulation.horizonYears}-year horizon)
Rule-Based Readiness Score: ${simulation.readinessScore}/100
Skill Compatibility: ${simulation.skillCompatibilityScore}/100
Missing Key Skills: ${simulation.additionalSkillsNeeded.join(', ') || 'None major'}

Write:
1. Key Strength & Leverage Point based on their background.
2. Highest-ROI Focus for the next 90 days.
3. Main Risk Factor to watch out for and how to mitigate it.
Keep it crisp, actionable, and honest.`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
  });

  return (response.text || '').trim();
}

export async function generateCustomDecisionEnrichment(
  profile: UserProfile,
  customDecision: string,
  horizonYears: number
): Promise<{
  skillsRequired: string[];
  possibleRoles: string[];
  challenges: string[];
  shortTermSummary: string;
  mediumTermSummary: string;
  longTermSummary: string;
}> {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Analyze this custom career/life decision for ${profile.name} (${profile.educationLevel} in ${profile.branch}, ${profile.country}, ${profile.dailyStudyHours}h/day study): "${customDecision}" over ${horizonYears} years. Frame everything as illustrative possibilities, never guaranteed outcomes.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          skillsRequired: { type: Type.ARRAY, items: { type: Type.STRING } },
          possibleRoles: { type: Type.ARRAY, items: { type: Type.STRING } },
          challenges: { type: Type.ARRAY, items: { type: Type.STRING } },
          shortTermSummary: { type: Type.STRING },
          mediumTermSummary: { type: Type.STRING },
          longTermSummary: { type: Type.STRING },
        },
        required: [
          'skillsRequired',
          'possibleRoles',
          'challenges',
          'shortTermSummary',
          'mediumTermSummary',
          'longTermSummary',
        ],
      },
    },
  });

  return JSON.parse((response.text || '{}').trim());
}

export async function generateLifeAdvisorReply(
  userMessage: string,
  profile: UserProfile,
  recentSimulations: Array<{ decision: string; readinessScore: number; horizonYears: number; createdAt: string }>,
  history: ChatMessage[]
): Promise<string> {
  const ai = getAiClient();

  const simContext =
    recentSimulations.length > 0
      ? recentSimulations
          .slice(0, 5)
          .map((s) => `- ${s.decision} (${s.horizonYears}y horizon, readiness ${s.readinessScore}/100)`)
          .join('\n')
      : '- No saved simulations yet.';

  const systemInstruction = `You are "Life Advisor", an intelligent, honest decision-support advisor inside AI Life Simulator.
Rules:
1. Ground every answer in the user's actual profile and simulation history below.
2. NEVER claim to know the user's actual future or present estimates as guaranteed outcomes. Clearly distinguish hypothetical trade-offs from facts.
3. Give structured, practical, encouraging, and realistic advice (bulleted next steps when helpful).

User Profile:
- Name: ${profile.name}, Age: ${profile.age}, Country: ${profile.country}
- Education: ${profile.educationLevel} - ${profile.degree} (${profile.branch}), Grad: ${profile.graduationYear}
- Programming: ${profile.programmingLanguages.join(', ') || 'None listed'}
- Technical Skills: ${profile.technicalSkills.join(', ') || 'None listed'}
- Communication: ${profile.communicationSkills}/10
- Study Habits: ${profile.dailyStudyHours} hrs/day, ${profile.learningConsistency}% consistency, ${profile.projectExperienceCount} projects
- Career Goal: ${profile.careerGoal}, Preferred Industry: ${profile.preferredIndustry}

Recent Simulations:
${simContext}`;

  const conversationSnippet = history
    .slice(-8)
    .map((m) => `${m.role === 'user' ? 'User' : 'Life Advisor'}: ${m.content}`)
    .join('\n');

  const prompt = conversationSnippet
    ? `${conversationSnippet}\nUser: ${userMessage}\nLife Advisor:`
    : userMessage;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction,
    },
  });

  return (response.text || '').trim();
}
