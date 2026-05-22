import React, { useState, useRef, useEffect } from 'react';
import { gemini, useAudioPlayer, Header, Sidebar, AvatarStage, ChatConsole, Motion } from './core';
import { Message, AttachedFile, Emotion, Action } from './domain/models/AIModels';

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>('/avatar_rpm.glb');
  const [isVrmLoading, setIsVrmLoading] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);
  const [showSettings, setShowSettings] = useState(true);
  const [selectedVoice, setSelectedVoice] = useState('Aoede');
  const [currentEmotion, setCurrentEmotion] = useState<Emotion>('neutral');
  const [currentAction, setCurrentAction] = useState<Action>('idle');
  
  const { playBase64, isPlaying } = useAudioPlayer();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() && attachedFiles.length === 0) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage || (attachedFiles.length > 0 ? "Analizando archivos..." : "") }]);
    setIsLoading(true);

    try {
      const response = await gemini.chat(userMessage, attachedFiles);
      setMessages(prev => [...prev, { role: 'assistant', content: response.text || "" }]);
      setCurrentEmotion(response.emotion);
      
      if (response.action === 'jump') {
        setCurrentAction('jump');
        setTimeout(() => { if (!isPlaying) setCurrentAction('idle'); }, 2000);
      }
      
      if (response.text) {
        gemini.generateSpeech(response.text, selectedVoice).then((audioBase64) => {
          if (audioBase64) {
            setCurrentAction('speaking');
            playBase64(audioBase64);
          }
        });
      }
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: "Lo siento, ocurrió un error." }]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!isPlaying && (currentAction === 'speaking')) {
      setCurrentAction('idle');
    }
  }, [isPlaying, currentAction]);

  const onFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        setAttachedFiles(prev => [...prev, { name: file.name, mimeType: file.type, data: base64 }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const onAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.name.toLowerCase().endsWith('.vrm') || file.name.toLowerCase().endsWith('.glb')) {
      if (avatarUrl && avatarUrl.startsWith('blob:')) URL.revokeObjectURL(avatarUrl);
      setAvatarUrl(URL.createObjectURL(file));
    }
  };

  const removeFile = (index: number) => {
    setAttachedFiles(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="flex h-screen bg-[#0A0B10] text-slate-100 font-sans overflow-hidden flex-col">
      <Header showSettings={showSettings} setShowSettings={setShowSettings} />

      <main className="flex flex-1 overflow-hidden p-6 gap-6">
        <Motion.AnimatePresence>
          {showSettings && (
            <Sidebar 
              attachedFiles={attachedFiles} removeFile={removeFile}
              onFileUpload={onFileUpload} fileInputRef={fileInputRef}
              avatarUrl={avatarUrl} isVrmLoading={isVrmLoading}
              onAvatarUpload={onAvatarUpload} avatarInputRef={avatarInputRef}
              selectedVoice={selectedVoice} setSelectedVoice={setSelectedVoice}
              setShowSettings={setShowSettings}
            />
          )}
        </Motion.AnimatePresence>

        <AvatarStage 
          avatarUrl={avatarUrl} isPlaying={isPlaying} 
          currentEmotion={currentEmotion} currentAction={currentAction}
          setIsVrmLoading={setIsVrmLoading}
        />

        <ChatConsole 
          messages={messages} isLoading={isLoading}
          input={input} setInput={setInput}
          handleSendMessage={handleSendMessage}
          messagesEndRef={messagesEndRef}
        />
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.03); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(34,211,238,0.15); }
        input::placeholder { letter-spacing: 0.1em; text-transform: uppercase; }
      `}</style>
    </div>
  );
}
