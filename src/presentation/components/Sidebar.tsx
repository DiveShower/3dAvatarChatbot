import React from 'react';
import { Database, FileText, X, Plus, Bot, Upload } from 'lucide-react';
import { Motion, SlideInLeft } from './Animations';
import { AttachedFile } from '../../domain/models/AIModels';
import { cn } from '../../lib/utils';

interface SidebarProps {
  attachedFiles: AttachedFile[];
  removeFile: (index: number) => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  avatarUrl: string | null;
  isVrmLoading: boolean;
  onAvatarUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  avatarInputRef: React.RefObject<HTMLInputElement | null>;
  selectedVoice: string;
  setSelectedVoice: (voice: string) => void;
  setShowSettings: (show: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  attachedFiles, removeFile, onFileUpload, fileInputRef, 
  avatarUrl, isVrmLoading, onAvatarUpload, avatarInputRef,
  selectedVoice, setSelectedVoice, setShowSettings
}) => {
  const voices = [
    { id: 'Aoede', name: 'Aoede (Fem)' },
    { id: 'Charon', name: 'Charon (Masc)' },
    { id: 'Fenrir', name: 'Fenrir (Fem)' },
    { id: 'Kore', name: 'Kore (Fem)' },
    { id: 'Puck', name: 'Puck (Masc)' },
  ];

  return (
    <Motion.aside 
      {...SlideInLeft}
      className="w-72 flex flex-col gap-4 shrink-0 h-full fixed inset-y-0 left-0 bg-[#0A0B10] md:bg-transparent md:relative z-30 p-6 md:p-0 border-r border-white/10 md:border-none"
    >
      <div className="bg-[#151823] border border-white/5 rounded-[24px] p-5 flex-1 flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Database size={14} className="text-cyan-500" />
            <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Dataset Ingestion</h2>
          </div>
          <button onClick={() => setShowSettings(false)} className="md:hidden text-slate-500"><X size={16} /></button>
        </div>
        
        <div className="space-y-3 overflow-y-auto flex-1 pr-1 custom-scrollbar">
          {attachedFiles.map((file, i) => (
            <Motion.div 
              layout
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              key={i} 
              className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/5 relative group hover:bg-white/[0.05] transition-all"
            >
              <div className="flex justify-between items-center mb-2.5">
                <div className="flex items-center gap-2 overflow-hidden">
                  <FileText size={12} className="text-cyan-500 shrink-0" />
                  <span className="text-[11px] font-bold text-cyan-400/80 truncate">{file.name}</span>
                </div>
                <button onClick={() => removeFile(i)} className="text-slate-600 hover:text-red-400 transition-colors">
                  <X size={12} />
                </button>
              </div>
              <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden">
                <Motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  className="bg-cyan-500 h-full opacity-60 shadow-[0_0_8px_rgba(34,211,238,0.4)]"
                />
              </div>
            </Motion.div>
          ))}
          
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-5 rounded-2xl border border-dashed border-white/10 text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-white/[0.03] hover:border-cyan-500/30 transition-all flex flex-col items-center gap-3 active:scale-[0.98]"
          >
            <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
              <Plus size={16} />
            </div>
            Push Knowledge
          </button>
          <input type="file" ref={fileInputRef} onChange={onFileUpload} multiple className="hidden" />
        </div>

        <div className="mt-8 pt-8 border-t border-white/5">
          <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-5">Voice Configuration</h2>
          <div className="grid grid-cols-2 gap-2 mb-6">
            {voices.map((voice) => (
              <button
                key={voice.id}
                onClick={() => setSelectedVoice(voice.id)}
                className={cn(
                  "px-3 py-2 rounded-xl text-[10px] font-bold transition-all border",
                  selectedVoice === voice.id 
                    ? "bg-cyan-500 border-cyan-400 text-black shadow-[0_0_10px_rgba(34,211,238,0.3)]"
                    : "bg-white/5 border-white/5 text-slate-400 hover:bg-white/10"
                )}
              >
                {voice.name}
              </button>
            ))}
          </div>

          <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-5">Interface Skin</h2>
          <div 
            onClick={() => avatarInputRef.current?.click()}
            className="aspect-[4/3] rounded-2xl border-2 border-white/5 bg-[#0A0B10] overflow-hidden relative cursor-pointer group shadow-inner"
          >
            {avatarUrl ? (
              <div className="w-full h-full flex flex-col items-center justify-center bg-cyan-500/10 text-cyan-400 gap-2">
                {isVrmLoading ? (
                  <>
                    <div className="w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
                    <span className="text-[9px] font-black tracking-widest text-center">CARGANDO TEXTURAS...</span>
                  </>
                ) : (
                  <>
                    <Bot size={24} />
                    <span className="text-[10px] font-black tracking-widest text-center">.VRM MAPPED</span>
                  </>
                )}
              </div>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-700 gap-3">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                  <Bot size={20} />
                </div>
                <span className="text-[9px] font-black tracking-widest text-center px-4">UPLOAD .VRM MODEL</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-cyan-500/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
              <Upload size={12} className="text-cyan-400" />
            </div>
          </div>
          <input type="file" ref={avatarInputRef} onChange={onAvatarUpload} accept=".vrm,.glb" className="hidden" />
        </div>
      </div>
    </Motion.aside>
  );
};
