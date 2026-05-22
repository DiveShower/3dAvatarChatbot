import { useState, useRef, useEffect } from 'react';
import { IAudioService } from '../../domain/ports/IAudioService';

export function useAudioPlayer(): IAudioService {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);

  const initAudio = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext({ sampleRate: 24000 });
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
    }
  };

  const playBase64 = async (base64: string) => {
    try {
      initAudio();
      stop();

      console.log("[AudioPlayer] Decoding base64 data...");
      const binaryString = atob(base64);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
      }

      const int16Array = new Int16Array(bytes.buffer);
      const float32Array = new Float32Array(int16Array.length);
      for (let i = 0; i < int16Array.length; i++) {
        float32Array[i] = int16Array[i] / 32768.0;
      }

      if (!audioContextRef.current) throw new Error("AudioContext not initialized");

      const audioBuffer = audioContextRef.current.createBuffer(1, float32Array.length, 24000);
      audioBuffer.getChannelData(0).set(float32Array);

      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(analyserRef.current!);
      analyserRef.current!.connect(audioContextRef.current.destination);

      source.onended = () => {
        console.log("[AudioPlayer] Playback ended");
        setIsPlaying(false);
      };

      sourceRef.current = source;
      source.start();
      setIsPlaying(true);
      console.log("[AudioPlayer] Playback started");
    } catch (e) {
      console.error("[AudioPlayer] Error playing audio:", e);
    }
  };

  const stop = () => {
    if (sourceRef.current) {
      try {
        sourceRef.current.stop();
      } catch (e) {}
      sourceRef.current = null;
    }
    setIsPlaying(false);
  };

  useEffect(() => {
    return () => stop();
  }, []);

  return { playBase64, stop, isPlaying };
}
