import React from 'react';
import { Zap, Compass } from 'lucide-react';
import { cn } from '../../lib/utils';

interface HeaderProps {
  showSettings: boolean;
  setShowSettings: (show: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({ showSettings, setShowSettings }) => {
  return (
    <header className="flex items-center justify-between px-8 h-16 border-b border-white/10 bg-[#0F111A] shrink-0 z-20 shadow-2xl">
      <div className="flex items-center gap-4">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
          <Zap className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-lg font-black tracking-tighter uppercase text-cyan-400 leading-none">VectorMind AI</h1>
          <p className="text-[10px] text-slate-500 font-bold tracking-[0.2em] mt-1">AXIAL CORE UNIT</p>
        </div>
      </div>
      <div className="flex items-center gap-8 text-[10px] uppercase font-black tracking-[0.2em] text-slate-400">
        <button 
          onClick={() => setShowSettings(!showSettings)}
          className="p-2 hover:bg-white/5 rounded-lg transition-colors text-cyan-400 flex items-center gap-2 group"
        >
          <Compass size={20} className={cn("transition-transform duration-500", showSettings && "rotate-180")} />
          <span className="hidden lg:block text-[9px] font-black tracking-widest">{showSettings ? 'COLLAPSE' : 'OPEN'} LAB</span>
        </button>
      </div>
    </header>
  );
};
