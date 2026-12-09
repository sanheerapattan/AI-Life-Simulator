import React, { useEffect, useRef, useState } from 'react';
import { Send, Sparkles, Trash2 } from 'lucide-react';
import { api } from '../services/api';
import type { ChatMessage, UserAccount, UserProfile } from '../types';

interface LifeAdvisorViewProps {
  user: UserAccount | null;
  profile: UserProfile;
}

const STARTER_QUESTIONS = [
  'Which skills should I learn next based on my current profile?',
  'What happens if I change my career direction to AI or Data Analytics?',
  'How can I improve my future opportunities in the next six months?',
  'Which decision matches my current skills and study hours best?',
];

export const LifeAdvisorView: React.FC<LifeAdvisorViewProps> = ({ user, profile }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emblemFailed, setEmblemFailed] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    void api
      .getChatHistory()
      .then((res) => setMessages(res.messages))
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const sendMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || sending) return;

    setError(null);
    const nextHistory: ChatMessage[] = [...messages, { role: 'user', content: clean }];
    setMessages(nextHistory);
    setInput('');
    setSending(true);

    try {
      const res = await api.sendAdvisorMessage({
        message: clean,
        history: messages,
        profileOverride: profile,
      });
      setMessages([...nextHistory, { role: 'assistant', content: res.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI Life Advisor.');
    } finally {
      setSending(false);
    }
  };

  const handleClear = async () => {
    setMessages([]);
    setError(null);
    if (user) {
      await api.clearChatHistory().catch(() => {});
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      {/* Advisor Context Sidebar */}
      <aside className="lg:col-span-4 glass-surface rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl overflow-hidden border border-white/15 shrink-0 bg-[#140F26] flex items-center justify-center">
            {!emblemFailed ? (
              <img
                src="/src/assets/images/advisor_emblem_1796833994191.jpg"
                alt="Life Advisor emblem"
                referrerPolicy="no-referrer"
                onError={() => setEmblemFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <Sparkles className="w-6 h-6 text-violet-300" />
            )}
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-white">Life Advisor</h1>
            <p className="text-xs text-slate-400">Context-aware decision strategist</p>
          </div>
        </div>

        <div className="text-xs text-slate-300 space-y-2 pt-3 border-t border-white/10">
          <p className="text-slate-400 font-medium">Grounded In Your Active Profile</p>
          <p>
            {profile.name} · {profile.educationLevel} ({profile.branch})
          </p>
          <p>
            Skills:{' '}
            {[...profile.programmingLanguages, ...profile.technicalSkills].join(', ') || 'None specified'}
          </p>
          <p className="tabular-nums">
            Habits: {profile.dailyStudyHours}h/day study · {profile.learningConsistency}% consistency
          </p>
          <p>Goal: {profile.careerGoal}</p>
        </div>

        <div className="space-y-2 pt-3 border-t border-white/10">
          <p className="text-xs font-medium text-slate-400">Suggested Questions</p>
          {STARTER_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => void sendMessage(q)}
              className="w-full text-left rounded-xl border border-white/10 bg-black/25 hover:border-violet-400/40 hover:bg-violet-500/10 px-3.5 py-2.5 text-xs text-slate-200 transition-colors cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>

        <p className="text-[11px] text-slate-400 leading-relaxed pt-2 border-t border-white/10">
          Life Advisor analyzes your profile and simulation history to help weigh options—it never claims to predict guaranteed future outcomes.
        </p>
      </aside>

      {/* Chat Viewport */}
      <section className="lg:col-span-8 glass-surface rounded-2xl flex flex-col h-[620px]">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-white">Advisor Session</p>
            <p className="text-xs text-slate-400">
              {user ? 'Conversation saved to your account' : 'Active browser session'}
            </p>
          </div>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 text-xs text-slate-300 hover:text-white cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Chat
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-2">
              <p className="font-display text-lg font-semibold text-white">
                Ask About Your Career & Learning Path
              </p>
              <p className="text-sm text-slate-400">
                Choose a starter prompt on the left or ask any question about skills, pivots, study plans, or trade-offs.
              </p>
            </div>
          )}

          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-violet-600 text-white'
                    : 'bg-white/[0.05] border border-white/10 text-slate-100'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {sending && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-white/[0.05] border border-white/10 px-4 py-3 text-sm text-slate-300">
                Analyzing your profile and simulation history...
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
              {error}
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="p-4 border-t border-white/10 flex gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Life Advisor about skills, career changes, or your next 6 months..."
            className="flex-1 rounded-xl bg-black/40 border border-white/12 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-400"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="btn-violet-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>
      </section>
    </div>
  );
};
