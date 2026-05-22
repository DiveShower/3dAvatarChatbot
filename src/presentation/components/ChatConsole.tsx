import React from 'react';
import { Terminal, Activity, Send } from 'lucide-react';
import { Motion, FadeIn } from './Animations';
import { Message } from '../../domain/models/AIModels';
import { cn } from '../../lib/utils';

interface ChatConsoleProps {
  messages: Message[];
  isLoading: boolean;
  input: string;
  setInput: (val: string) => void;
  handleSendMessage: (e?: React.FormEvent) => void;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
}

export const ChatConsole: React.FC<ChatConsoleProps> = ({
  messages, isLoading, input, setInput, handleSendMessage, messagesEndRef
}) => {
  return (
    <aside className="w-[380px] flex flex-col shrink-0 h-full">
      <div className="flex-1 bg-[#151823] border border-white/5 rounded-[32px] overflow-hidden flex flex-col shadow-2xl">
        <div className="p-5 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
              <Terminal size={14} className="text-cyan-400" />
            </div>
            <div>
              <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-200">Neural Console</h2>
              <p className="text-[8px] text-slate-500 font-bold tracking-widest">ACTIVE_SESSION_08</p>
            </div>
          </div>
          <div className="flex gap-2">
            <div className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(34,211,238,0.5)]" />
            <div className="w-2 h-2 rounded-full bg-slate-700" />
          </div>
        </div>
        
        <div className="flex-1 p-6 space-y-6 overflow-y-auto custom-scrollbar bg-gradient-to-b from-transparent to-[#0A0B10]/20">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center p-8 opacity-40">
              <div className="mb-6 relative">
                <Activity className="w-16 h-16 text-slate-700" strokeWidth={1} />
                <Motion.div 
                  animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ duration: 4, repeat: Infinity }}
                  className="absolute inset-0 bg-cyan-500/20 blur-xl rounded-full"
                />
              </div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500 font-black mb-3">Awaiting Transmission</p>
              <p className="text-[10px] leading-relaxed text-slate-600 font-bold px-4">
                PUSH VECTOR DATA OR QUERY THE NEURAL CORE TO INITIALIZE DEDUCTION SEQUENCE.
              </p>
            </div>
          )}
          {messages.map((m, i) => (
            <Motion.div 
              {...FadeIn}
              key={i} 
              className="flex flex-col gap-2"
            >
              <div className="flex items-center justify-between px-2">
                <span className={cn(
                  "text-[9px] font-black tracking-[0.2em] uppercase",
                  m.role === 'user' ? "text-slate-500" : "text-cyan-500"
                )}>
                  {m.role === 'user' ? 'Operator_Input' : 'Neural_Response'}
                </span>
                <span className="text-[8px] font-mono text-slate-700 tracking-tighter">00:{i}:42</span>
              </div>
              <div className={cn(
                "rounded-[24px] p-5 text-[13px] leading-relaxed font-medium transition-all group",
                m.role === 'user' 
                  ? "bg-white/5 text-slate-300 border border-white/5 rounded-tr-none hover:bg-white/[0.07]" 
                  : "bg-cyan-500/[0.08] border border-cyan-500/20 text-cyan-50 shadow-lg shadow-cyan-900/5 rounded-tl-none group"
              )}>
                {m.content}
              </div>
            </Motion.div>
          ))}
          {isLoading && (
            <div className="flex gap-2.5 p-4 bg-cyan-500/10 rounded-2xl w-fit border border-cyan-500/10">
               <Motion.div animate={{ scale: [1, 1.4, 1] }} transition={{ duration: 1, repeat: Infinity }} className="w-1.5 h-1.5 bg-cyan-400 rounded-full" />
               <Motion.div animate={{ scale: [1, 1.4, 1] }} transition={{ duration: 1, repeat: Infinity, delay: 0.2 }} className="w-1.5 h-1.5 bg-cyan-400 rounded-full" />
               <Motion.div animate={{ scale: [1, 1.4, 1] }} transition={{ duration: 1, repeat: Infinity, delay: 0.4 }} className="w-1.5 h-1.5 bg-cyan-400 rounded-full" />
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-6 bg-white/[0.03] border-t border-white/5">
          <form onSubmit={handleSendMessage} className="relative flex items-center">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter Query Logic..." 
              className="w-full bg-[#0A0B10] border border-white/10 rounded-2xl py-4.5 pl-6 pr-14 text-xs font-bold focus:outline-none focus:border-cyan-500/50 transition-all placeholder:text-slate-700 text-slate-200"
            />
            <button 
              type="submit"
              disabled={isLoading}
              className="absolute right-2 w-10 h-10 rounded-xl bg-cyan-500 flex items-center justify-center text-[#0A0B10] hover:bg-cyan-400 disabled:opacity-50 transition-all shadow-lg shadow-cyan-500/20 active:scale-95"
            >
              <Send size={18} strokeWidth={2.5} />
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
};
