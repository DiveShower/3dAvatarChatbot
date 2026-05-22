export interface IAudioService {
  playBase64(base64: string): Promise<void>;
  stop(): void;
  isPlaying: boolean;
}
