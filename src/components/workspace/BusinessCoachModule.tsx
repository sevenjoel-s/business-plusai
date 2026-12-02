import React, { useEffect, useState } from 'react';
import { Loader2, MessageSquare, Send } from 'lucide-react';
import { BusinessProject, CoachMessage } from '../../types/business';
import { askBusinessCoach } from '../../services/aiClient';
import { addCoachMessage, subscribeCoachMessages } from '../../services/firestoreService';
import { useAuth } from '../../contexts/AuthContext';

interface BusinessCoachModuleProps {
  business: BusinessProject;
}

const SUGGESTED_PROMPTS = [
  'How should I price my initial offering to maximize early conversion without eroding margin?',
  'What are the top 3 customer acquisition channels for my first 100 paying users?',
  'Review my current business model and identify the biggest operational risk to solve first.',
];

export const BusinessCoachModule: React.FC<BusinessCoachModuleProps> = ({ business }) => {
  const { user, recordAiGeneration } = useAuth();
  const [messages, setMessages] = useState<CoachMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const unsub = subscribeCoachMessages(
      user.uid,
      business.id,
      (items) => setMessages(items),
      (err) => setError(err.message)
    );
    return () => unsub();
  }, [user, business.id]);

  const sendMessage = async (text: string) => {
    if (!user || !text.trim() || sending) return;
    const cleanText = text.trim();
    setInput('');
    setSending(true);
    setError(null);
    try {
      await addCoachMessage(user.uid, business.id, 'user', cleanText);

      const contextPayload = {
        name: business.name,
        idea: business.idea,
        industry: business.industry,
        region: business.region,
        stage: business.stage,
        valueProposition: business.profile?.valueProposition,
        revenueModel: business.profile?.revenueModel,
        competitors: business.marketResearch?.competitors?.map((c) => c.name),
        financialAssumptions: business.financials?.assumptions,
      };

      const history = messages.slice(-8).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const { reply } = await askBusinessCoach({
        message: cleanText,
        businessContext: contextPayload,
        history,
      });

      await addCoachMessage(user.uid, business.id, 'assistant', reply);
      await recordAiGeneration();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reach AI Business Coach.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 flex flex-col h-[640px]">
      <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <MessageSquare className="w-5 h-5 text-[#0066FF] dark:text-[#00E6FF]" />
          <div>
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              AI Business Coach
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Context-aware advisor synced with {business.name}
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 && (
          <div className="max-w-xl mx-auto py-8 text-center space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Ask anything about pricing, go-to-market execution, positioning, or financial trade-offs for {business.name}.
            </p>
            <div className="space-y-2 text-left">
              {SUGGESTED_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendMessage(q)}
                  className="w-full text-left px-4 py-2.5 rounded-lg text-xs bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-800 hover:border-[#0066FF] text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[82%] px-4 py-3 rounded-xl text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-[#0066FF] text-white'
                  : 'bg-slate-100 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {sending && (
          <div className="flex justify-start">
            <div className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-100 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0066FF]" />
              <span>Analyzing {business.name} context...</span>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="mx-6 mb-2 p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-xs text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage(input);
        }}
        className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask your AI Business Coach about ${business.name}...`}
          className="flex-1 px-4 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#0066FF] text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span>Send</span>
        </button>
      </form>
    </div>
  );
};
