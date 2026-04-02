import { useMemo, useState } from 'react';
import { askOpenSourceAssistant } from '../lib/chatAssistant';
import { useBookNavigation } from '../contexts/BookNavigationContext';

const quickPrompts = [
  'I want to plan a home loan',
  'How much SIP for 1 crore?',
  'Show inflation impact',
  'When can I replace my salary?'
];

function AssistantChatbot() {
  const { navigateWithTurns } = useBookNavigation();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copilotState, setCopilotState] = useState({ intent: null, slots: {} });
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'I am Finance Copilot. Share your goal with numbers, and I will fill the calculator inputs for you.',
      route: null,
      insights: ['Example: "Loan 50 lakh at 8.5% for 20 years"'],
      followUp: 'What should we plan first?'
    }
  ]);

  const conversationHistory = useMemo(
    () =>
      messages.map((message) => ({
        role: message.role,
        content: message.content
      })),
    [messages]
  );

  const goToRoute = (route) => {
    if (!route) {
      return;
    }

    if (route.startsWith('/#')) {
      navigateWithTurns('/', 4);
      requestAnimationFrame(() => {
        const id = route.replace('/#', '');
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      return;
    }

    navigateWithTurns(route, 4);
  };

  const sendMessage = async (text) => {
    const prompt = text.trim();
    if (!prompt || loading) {
      return;
    }

    setInput('');
    setLoading(true);

    const userMessage = { role: 'user', content: prompt };
    setMessages((prev) => [...prev, userMessage]);

    const assistant = await askOpenSourceAssistant({
      message: prompt,
      history: [...conversationHistory, userMessage],
      state: copilotState
    });

    setCopilotState(assistant.draft || copilotState);

    setMessages((prev) => [
      ...prev,
      {
        role: 'assistant',
        content: assistant.response,
        route: assistant.route,
        insights: assistant.insights || [],
        followUp: assistant.followUp || '',
        source: assistant.source,
        readyToApply: assistant.readyToApply
      }
    ]);

    setLoading(false);
  };

  return (
    <div className="fixed bottom-4 left-1/2 z-50 w-full max-w-[96vw] -translate-x-1/2 px-2 md:bottom-6 md:left-auto md:right-6 md:w-auto md:translate-x-0 md:px-0">
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="w-full rounded-full bg-gradient-to-r from-brand-600 to-violet-500 px-5 py-3 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-0.5 md:w-auto"
        >
          Open Finance Copilot
        </button>
      )}

      {open && (
        <div className="mx-auto w-full max-w-[430px] overflow-hidden rounded-[26px] border border-slate-200 bg-[rgba(255,255,255,0.97)] shadow-[0_28px_72px_-28px_rgba(15,23,42,0.28)] backdrop-blur">
          <div className="flex items-center justify-between bg-gradient-to-r from-brand-600 to-indigo-500 px-4 py-3 text-white">
            <div>
              <p className="text-sm font-bold">Finance Copilot</p>
              <p className="text-xs text-violet-50">Intake assistant that auto-fills calculators</p>
            </div>
            <button
              type="button"
              className="rounded-full bg-white/25 px-2 py-1 text-xs"
              onClick={() => setOpen(false)}
            >
              Close
            </button>
          </div>

          <div className="max-h-[52vh] space-y-2 overflow-y-auto bg-gradient-to-b from-violet-50/80 to-white p-3">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`max-w-[92%] rounded-2xl px-3 py-2 text-sm ${
                  message.role === 'user'
                    ? 'ml-auto bg-brand-600 text-white'
                    : 'bg-white text-slate-800 shadow-[0_10px_30px_-18px_rgba(15,23,42,0.32)]'
                }`}
              >
                <p>{message.content}</p>
                {message.role === 'assistant' && message.route && (
                  <button
                    type="button"
                    onClick={() => goToRoute(message.route)}
                    className="mt-2 rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white"
                  >
                    {message.readyToApply ? 'Apply values to calculator' : 'Open suggested tool'}
                  </button>
                )}
                {message.role === 'assistant' && Array.isArray(message.insights) && message.insights.length > 0 && (
                  <ul className="mt-2 space-y-1 text-xs text-slate-700">
                    {message.insights.map((point) => (
                      <li key={point} className="rounded-lg border border-slate-200 bg-blue-50 px-2 py-1">
                        {point}
                      </li>
                    ))}
                  </ul>
                )}
                {message.role === 'assistant' && message.followUp && (
                  <p className="mt-2 rounded-lg bg-violet-100 px-2 py-1 text-xs font-medium text-blue-800">
                    {message.followUp}
                  </p>
                )}
                {message.role === 'assistant' && message.source && (
                  <p className="mt-1 text-[10px] uppercase tracking-wide text-slate-500">
                    {message.source === 'ollama' ? 'Source: Open-source LLM' : 'Source: Smart fallback'}
                  </p>
                )}
              </div>
            ))}
            {loading && (
              <div className="max-w-[80%] rounded-2xl bg-white px-3 py-2 text-sm text-slate-700 shadow-[0_10px_30px_-18px_rgba(15,23,42,0.32)]">
                Thinking...
              </div>
            )}
          </div>

          <div className="space-y-2 border-t border-slate-200 bg-blue-50 p-3">
            <div className="flex flex-wrap gap-1.5">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700"
                >
                  {prompt}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    sendMessage(input);
                  }
                }}
                placeholder="Ask: Which tool should I use?"
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none"
              />
              <button
                type="button"
                onClick={() => sendMessage(input)}
                disabled={loading}
                className="rounded-xl bg-brand-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AssistantChatbot;
