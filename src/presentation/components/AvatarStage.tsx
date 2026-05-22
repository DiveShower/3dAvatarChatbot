import React from 'react';
import { Cpu, Bot } from 'lucide-react';
import { Motion } from './Animations';
import { VRMAvatar } from './VRMAvatar';
import { Emotion, Action } from '../../domain/models/AIModels';
import { cn } from '../../lib/utils';

interface AvatarStageProps {
  avatarUrl: string | null;
  isPlaying: boolean;
  currentEmotion: Emotion;
  currentAction: Action;
  setIsVrmLoading: (loading: boolean) => void;
}

export const AvatarStage: React.FC<AvatarStageProps> = ({
  avatarUrl, isPlaying, currentEmotion, currentAction, setIsVrmLoading
}) => {
  return (
    <section className="flex-1 flex flex-col gap-6 overflow-hidden min-w-0">
      <div className="flex-1 relative bg-[#151823] rounded-[32px] border border-white/5 overflow-hidden flex flex-col items-center justify-center shadow-inner">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,#1a1d2b_0%,#0A0B10_100%)]"></div>
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03] pointer-events-none"></div>
        
        <div className="relative z-10 flex flex-col items-center w-full h-full">
          <div className="relative flex-1 w-full h-full flex items-center justify-center">
            <Motion.div 
              animate={{ 
                scale: isPlaying ? [1, 1.15, 1] : 1.05,
                opacity: isPlaying ? [0.1, 0.25, 0.1] : 0.05
              }}
              transition={{ duration: 3, repeat: Infinity }}
              className="absolute bg-cyan-500/20 blur-[80px] rounded-full w-[60%] aspect-square z-0"
            />

            <Motion.div 
              className="h-full w-full max-w-full rounded-[40px] border-[8px] border-[#0A0B10] bg-[#1A1D2B] relative overflow-hidden shadow-2xl ring-1 ring-white/10 group flex flex-col items-center justify-center z-10"
            >
              <div className="absolute inset-0 z-20 w-full h-full">
                {avatarUrl ? (
                  <VRMAvatar 
                    url={avatarUrl} 
                    emotion={currentEmotion} 
                    action={currentAction} 
                    onLoading={setIsVrmLoading}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-cyan-500/50 gap-4">
                    <Bot size={64} className="mb-2" />
                    <p className="text-[10px] tracking-widest uppercase font-black">AWAITING 3D MODEL (.VRM)</p>
                  </div>
                )}
              </div>
            </Motion.div>
          </div>

          <div className="flex items-end gap-2 h-20 px-8 w-full max-w-md justify-center pb-8 border-t border-white/5 bg-white/[0.01]">
            {[...Array(15)].map((_, i) => (
              <Motion.div
                key={i}
                animate={{ 
                  height: isPlaying ? [12, 12 + (Math.floor(i % 5) * 10), 12] : 12,
                  opacity: isPlaying ? 1 : 0.1,
                }}
                transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.05 }}
                className="w-1.5 rounded-full bg-cyan-400"
              />
            ))}
          </div>
          
          <div className="mt-8 mb-8 flex flex-col items-center gap-2">
            <Motion.div 
              animate={{ opacity: isPlaying ? [0.3, 1, 0.3] : 0.3 }}
              transition={{ duration: 2, repeat: Infinity }}
              className="flex items-center gap-3 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20"
            >
              <Cpu size={12} className="text-cyan-400" />
              <span className="text-[10px] text-cyan-400 font-black tracking-[0.3em] uppercase">
                {isPlaying ? "Decoding Neural Signal" : "Neural Engine Idle"}
              </span>
            </Motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
