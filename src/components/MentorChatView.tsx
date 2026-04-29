import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import { ChatMessage, UserProfile } from '../types';
import { chatWithMentor } from '../services/geminiService';

export default function MentorChatView() {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('fitrox_mentor_chat');
    return saved ? JSON.parse(saved) : [
      { role: 'assistant', content: 'SYSTEM INITIALIZED. I am your FITROX Mentor. How can I optimize your coaching path today?', timestamp: Date.now() }
    ];
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const user: UserProfile = JSON.parse(localStorage.getItem('fitrox_user_profile') || '{}');

  useEffect(() => {
    localStorage.setItem('fitrox_mentor_chat', JSON.stringify(messages));
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage: ChatMessage = { role: 'user', content: input, timestamp: Date.now() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const response = await chatWithMentor(newMessages, user);
      setMessages([...newMessages, { role: 'assistant', content: response, timestamp: Date.now() }]);
    } catch (error) {
      setMessages([...newMessages, { role: 'assistant', content: "SYSTEM ERROR: NEURAL LINK FAILED.", timestamp: Date.now() }]);
    } finally {
      setLoading(false);
    }
  };

  const PROMPTS = [
    "How to scale my coaching business?",
    "Explain progressive overload for Hyrox.",
    "Draft a client intake form template.",
    "Best supplements for ultra-endurance?"
  ];

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-12rem)] flex flex-col space-y-6">
      <div className="flex-1 bg-bg-card border border-white/10 hud-card card-gradient flex flex-col overflow-hidden">
        <header className="p-4 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-brand flex items-center justify-center text-black">
               <Bot className="w-5 h-5" />
             </div>
             <div>
               <div className="text-[10px] font-black uppercase text-white leading-tight">Coach AI Mentor</div>
               <div className="text-[8px] text-brand uppercase font-black tracking-widest animate-pulse">Status: Online</div>
             </div>
          </div>
          <button 
            onClick={() => {
              if (confirm("Clear transmission logs?")) {
                setMessages([{ role: 'assistant', content: 'SYSTEM RESET. Ready for new protocol briefing.', timestamp: Date.now() }]);
              }
            }}
            className="text-[8px] text-white/20 uppercase font-black hover:text-white"
          >
            Clear Logs
          </button>
        </header>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
          <AnimatePresence initial={false}>
            {messages.map((m, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[80%] flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`w-8 h-8 shrink-0 flex items-center justify-center border ${m.role === 'user' ? 'border-brand text-brand' : 'border-white/10 text-white/40'}`}>
                    {m.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>
                  <div className={`p-4 text-xs font-medium leading-relaxed ${m.role === 'user' ? 'bg-brand/10 border border-brand/20 text-white' : 'bg-white/5 border border-white/10 text-white/80'}`}>
                    {m.content}
                    <div className="text-[8px] opacity-20 mt-2 font-mono">{new Date(m.timestamp).toLocaleTimeString()}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {loading && (
            <div className="flex justify-start">
              <div className="bg-white/5 border border-white/10 p-4 flex items-center gap-3">
                <Loader2 className="w-4 h-4 text-brand animate-spin" />
                <span className="text-[10px] font-black text-brand/60 uppercase tracking-widest">Processing request...</span>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-white/5 space-y-4">
          <div className="flex flex-wrap gap-2">
            {PROMPTS.map(p => (
              <button 
                key={p} 
                onClick={() => setInput(p)}
                className="px-3 py-1 bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-widest text-white/40 hover:border-brand hover:text-brand transition-all"
              >
                {p}
              </button>
            ))}
          </div>
          <div className="relative group">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="TRANSMIT MESSAGE..."
              className="w-full bg-black/40 border border-white/10 p-5 pr-14 text-xs font-black uppercase tracking-widest text-white outline-none focus:border-brand group-hover:border-white/20 transition-all font-mono"
            />
            <button 
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-3 text-brand hover:scale-110 transition-transform disabled:opacity-30"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
      
      <div className="bg-brand/5 border border-brand/20 p-4 text-center">
        <p className="text-[9px] text-brand/60 font-black uppercase tracking-[0.3em] flex items-center justify-center gap-2">
          <Sparkles className="w-3 h-3" /> Secure Neural Transmission Active
        </p>
      </div>
    </div>
  );
}
