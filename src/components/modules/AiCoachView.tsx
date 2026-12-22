import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2, ShieldCheck } from 'lucide-react';
import { AiOrb } from '../brand/AiOrb';
import { AiChatMessage, ThriveAppState } from '../../types/thrive';

interface AiCoachViewProps {
  state: ThriveAppState;
  onAddAiMessage: (msg: AiChatMessage) => void;
  onToggleDataPermission: () => void;
}

const QUICK_PROMPTS = [
  'Create a workout plan for this week',
  'What should I eat today?',
  'Analyse my progress',
  'Suggest a healthy habit',
];

export const AiCoachView: React.FC<AiCoachViewProps> = ({
  state,
  onAddAiMessage,
  onToggleDataPermission,
}) => {
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [state.aiMessages.length, sending]);

  const sendMessage = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || sending) return;
    setError('');
    setInput('');

    const userMsg: AiChatMessage = {
      id: `ai-u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      createdAt: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
    };
    onAddAiMessage(userMsg);
    setSending(true);

    try {
      const totalDistanceKm = state.activities.reduce((sum, a) => sum + a.distanceKm, 0);
      const nutritionCalories = state.meals.reduce((sum, m) => sum + m.calories, 0);
      const proteinG = state.meals.reduce((sum, m) => sum + m.proteinG, 0);
      const completedHabits = state.habits.filter((h) => h.completedToday).length;
      const latestWeightKg =
        state.weightEntries[state.weightEntries.length - 1]?.weightKg ?? state.profile.weightKg ?? 60;

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          useUserContext: state.profile.aiDataPermission,
          context: {
            firstName: state.profile.firstName,
            caloriesKcal: state.metrics.caloriesKcal,
            steps: state.metrics.steps,
            activeMinutes: state.metrics.activeMinutes,
            waterLiters: state.metrics.waterLiters,
            weeklySessionsDone: state.metrics.weeklySessionsDone,
            weeklySessionGoal: state.profile.weeklySessionGoal,
            totalDistanceKm,
            nutritionCalories,
            proteinG,
            completedHabits,
            totalHabits: state.habits.length,
            latestWeightKg,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not reach AI Coach.');

      onAddAiMessage({
        id: `ai-a-${Date.now()}`,
        role: 'assistant',
        content: String(data.reply),
        createdAt: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI Coach.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1638]">
            THRIVE AI Coach
          </h1>
          <p className="text-sm text-[#6E648C]">
            Personalized workout scheduling, progress reviews, and healthy lifestyle guidance.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleDataPermission}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
            state.profile.aiDataPermission
              ? 'bg-[#ECE7FF] border-[#C9B8FF] text-[#4E31E0]'
              : 'bg-white border-[#EAE4FA] text-[#6E648C]'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          {state.profile.aiDataPermission ? 'Sharing today’s metrics' : 'Metrics privacy mode'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Glowing AI Orb Showcase */}
        <div className="lg:col-span-4 thrive-card rounded-[28px] p-6 flex flex-col items-center justify-center text-center">
          <AiOrb
            size="md"
            label="Ask me anything"
            subtitle="Your personal fitness AI assistant"
            interactive={false}
          />
          <p className="text-[11px] text-[#7C729B] mt-5 leading-relaxed max-w-[260px]">
            Safety note: THRIVE provides general wellness information and does not diagnose medical conditions or prescribe clinical diets.
          </p>
        </div>

        {/* Right: Chat Panel */}
        <div className="lg:col-span-8 thrive-card rounded-[28px] flex flex-col min-h-[440px] max-h-[600px] overflow-hidden">
          <div ref={scrollRef} className="flex-1 p-5 space-y-3.5 overflow-y-auto">
            {state.aiMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-[#8D6BFF] to-[#6B4EFF] text-white'
                      : 'bg-[#F6F2FF] text-[#24194A] border border-[#E9E0FC]'
                  }`}
                >
                  {msg.content}
                  <div
                    className={`text-[10px] mt-1.5 ${
                      msg.role === 'user' ? 'text-white/75' : 'text-[#8B81A8]'
                    }`}
                  >
                    {msg.createdAt}
                  </div>
                </div>
              </div>
            ))}
            {sending && (
              <div className="flex justify-start">
                <div className="rounded-2xl px-4 py-3 bg-[#F6F2FF] border border-[#E9E0FC] text-xs text-[#6E648C] inline-flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#6B4EFF]" />
                  Thinking with your fitness summary...
                </div>
              </div>
            )}
            {error && (
              <div className="rounded-2xl px-4 py-2.5 bg-[#FEF3F2] border border-[#FECDCA] text-xs text-[#B42318]">
                {error}
              </div>
            )}
          </div>

          <div className="px-5 pt-2 pb-4 border-t border-[#F0EBFA] bg-white/70 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  disabled={sending}
                  onClick={() => sendMessage(qp)}
                  className="px-3 py-1.5 rounded-full bg-[#F5F1FF] text-[#4E31E0] text-xs font-medium hover:bg-[#EAE1FF] transition-colors cursor-pointer disabled:opacity-50"
                >
                  {qp}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 px-4 py-2.5 rounded-full bg-[#F8F5FF] border border-[#E5DCFA] text-sm focus:outline-none focus:ring-2 focus:ring-[#6B4EFF]/30"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="w-10 h-10 rounded-full bg-[#6B4EFF] text-white flex items-center justify-center hover:bg-[#5A3EE8] disabled:opacity-50 cursor-pointer shrink-0"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
