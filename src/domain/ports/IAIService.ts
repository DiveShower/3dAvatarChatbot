import { AIResponse, AttachedFile } from '../models/AIModels';

export interface IAIService {
  chat(message: string, context?: AttachedFile[]): Promise<AIResponse>;
  generateSpeech(text: string, voiceName?: string): Promise<string | undefined>;
}
