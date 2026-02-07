'use client';

import { useState } from 'react';
import { sendMarketplaceChat, sendStoreChat } from '@/lib/ai';

export const AIChatWidget = ({
  scope,
  storeId,
  tone,
}: {
  scope: 'marketplace' | 'store';
  storeId?: string;
  tone?: string;
}) => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const [loading, setLoading] = useState(false);

  const send = async () => {
    if (!input.trim()) return;
    const content = input.trim();
    setMessages((prev) => [...prev, { role: 'user', content }]);
    setInput('');
    setLoading(true);
    try {
      const res = scope === 'marketplace'
        ? await sendMarketplaceChat({ message: content })
        : await sendStoreChat({ message: content, storeId });
      setMessages((prev) => [...prev, { role: 'assistant', content: res.reply ?? 'No response.' }]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Sorry, I had trouble answering that.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {open ? (
        <div className="w-80 rounded-3xl bg-white shadow-2xl border border-[var(--stroke)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--stroke)] flex items-center justify-between">
            <div>
              <p className="text-sm text-[var(--muted)]">{scope === 'marketplace' ? 'Marketplace AI' : 'Store AI'}</p>
              <p className="font-semibold">{tone ? `Tone: ${tone}` : 'Ask for recommendations'}</p>
            </div>
            <button onClick={() => setOpen(false)} className="text-sm text-[var(--muted)]">Close</button>
          </div>
          <div className="h-64 overflow-y-auto px-4 py-3 space-y-3">
            {messages.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">Try: "What is a great spicy option?"</p>
            ) : null}
            {messages.map((msg, idx) => (
              <div key={idx} className={`text-sm ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                <span className={`inline-block rounded-2xl px-3 py-2 ${msg.role === 'user' ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-2)] text-[var(--ink)]'}`}>
                  {msg.content}
                </span>
              </div>
            ))}
            {loading ? <p className="text-xs text-[var(--muted)]">Thinking...</p> : null}
          </div>
          <div className="px-3 py-3 border-t border-[var(--stroke)] flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => (e.key === 'Enter' ? send() : null)}
              placeholder="Ask for a dish, deal, or idea"
              className="flex-1 rounded-full border border-[var(--stroke)] px-3 py-2 text-sm"
            />
            <button onClick={send} className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm text-white">
              Send
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm text-white shadow-xl"
        >
          {scope === 'marketplace' ? 'Marketplace AI' : 'Store AI'}
        </button>
      )}
    </div>
  );
};
