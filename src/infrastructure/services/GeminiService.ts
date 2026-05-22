import { GoogleGenAI } from "@google/genai";
import { AIResponse, AttachedFile } from '../../domain/models/AIModels';
import { IAIService } from '../../domain/ports/IAIService';

const API_KEY = process.env.GEMINI_API_KEY;

export class GeminiService implements IAIService {
  private ai: GoogleGenAI;

  constructor() {
    if (!API_KEY) {
      throw new Error("GEMINI_API_KEY is missing from environment variables.");
    }
    this.ai = new GoogleGenAI({ apiKey: API_KEY });
  }

  async chat(message: string, context?: { mimeType: string, data: string }[]): Promise<AIResponse> {
    const parts: any[] = [{ text: message }];
    
    if (context) {
      context.forEach(item => {
        parts.push({
          inlineData: {
            mimeType: item.mimeType,
            data: item.data
          }
        });
      });
    }

    const response = await this.ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts }],
      config: {
        systemInstruction: `Eres una IA interactiva avanzada vinculada a un avatar 3D.
Tu respuesta DEBE ser ÚNICAMENTE un objeto JSON válido, sin bloques de código Markdown (no uses \`\`\`json).
Esquema requerido:
{
  "text": "tu respuesta verbal en español",
  "emotion": "neutral" | "happy" | "angry" | "surprised",
  "action": "idle" | "speaking" | "jump"
}
Reglas:
1. Siempre usa "speaking" en "action" si el texto no es vacío.
2. NUNCA respondas con texto plano, solo JSON.`,
        responseMimeType: "application/json",
      }
    });

    console.log("[Chat] Raw response text:", response.text);

    try {
      const data = JSON.parse(response.text) as AIResponse;
      return {
        text: data.text || "...",
        emotion: (['neutral', 'happy', 'angry', 'surprised'].includes(data.emotion) ? data.emotion : 'neutral') as Emotion,
        action: (['idle', 'speaking', 'jump'].includes(data.action) ? data.action : 'idle') as Action
      };
    } catch (e) {
      console.error("Parse error:", e, response.text);
      return { text: "Error de sincronización neuronal.", emotion: 'neutral', action: 'idle' };
    }
  }

  async generateSpeech(text: string, voiceName: string = 'Aoede'): Promise<string | undefined> {
    try {
      console.log(`[TTS] Generating speech for: "${text.substring(0, 30)}..." with voice: ${voiceName} (using 2.5-flash-preview-tts)`);
      const response = await this.ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ role: "user", parts: [{ text: text }] }],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voiceName },
            },
          },
        },
      });

      const audioPart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
      // @ts-ignore - The SDK might have a convenience property 'audio'
      const audioData = audioPart?.inlineData?.data || response.audio?.data;
      
      if (!audioData) {
        console.warn("[TTS] No audio data received. Full response for debugging:", JSON.stringify(response, null, 2));
      } else {
        console.log(`[TTS] Audio data received, length: ${audioData.length}`);
      }
      return audioData;
    } catch (e: any) {
      console.error("[TTS] Critical Error:", e);
      if (e.status === 400 && e.message) {
         console.error("[TTS] 400 Bad Request Details:", e.message);
      }
      
      // Intentamos extraer el tiempo de espera del error de cuota
      try {
        const message = e.message || "";
        const jsonStart = message.indexOf('{');
        if (jsonStart !== -1) {
          const errorBody = JSON.parse(message.substring(jsonStart));
          const retryDelay = errorBody?.error?.details?.find((d: any) => d['@type']?.includes('RetryInfo'))?.retryDelay;
          if (retryDelay) {
            console.warn(`[QUOTA EXHAUSTED] Debes esperar ${retryDelay} para pedir otro audio.`);
          }
        } else {
          console.error("TTS Error:", e);
        }
      } catch (parseError) {
        console.error("TTS Error (plus parse error):", e);
      }
      return undefined;
    }
  }
}

export const gemini = new GeminiService();
