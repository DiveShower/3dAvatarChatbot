export type Emotion = 'neutral' | 'happy' | 'angry' | 'surprised';
export type Action = 'idle' | 'speaking' | 'jump';

export interface AIResponse {
  text: string;
  emotion: Emotion;
  action: Action;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface AttachedFile {
  name: string;
  mimeType: string;
  data: string;
}
