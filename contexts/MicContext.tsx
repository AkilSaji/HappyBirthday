import React, { createContext, useContext, useRef, useState, useCallback } from 'react';

interface MicState {
  isReady: boolean;
  error: string | null;
  streamRef: React.MutableRefObject<MediaStream | null>;
  audioContextRef: React.MutableRefObject<AudioContext | null>;
  analyzerRef: React.MutableRefObject<AnalyserNode | null>;
  dataArrayRef: React.MutableRefObject<Uint8Array | null>;
}

const MicContext = createContext<{
  micState: MicState;
  requestPermission: () => Promise<void>;
} | null>(null);

export const MicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyzerRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);

  const requestPermission = useCallback(async () => {
    setError(null);

    if (!window.isSecureContext) {
      setError("Microphone requires HTTPS.");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Browser doesn't support microphone.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      audioContextRef.current = ctx;
      const analyzer = ctx.createAnalyser();
      analyzerRef.current = analyzer;
      const source = ctx.createMediaStreamSource(stream);
      source.connect(analyzer);

      analyzer.fftSize = 256;
      const bufferLength = analyzer.frequencyBinCount;
      dataArrayRef.current = new Uint8Array(bufferLength);

      if (ctx.state === "suspended") {
        await ctx.resume();
      }

      setIsReady(true);
    } catch (err: any) {
      console.error("Mic permission error", err);
      setError(err.name === "NotAllowedError" || err.name === "PermissionDeniedError"
        ? "Microphone permission denied."
        : "Could not access microphone.");
    }
  }, []);

  const micState: MicState = {
    isReady,
    error,
    streamRef,
    audioContextRef,
    analyzerRef,
    dataArrayRef,
  };

  return (
    <MicContext.Provider value={{ micState, requestPermission }}>
      {children}
    </MicContext.Provider>
  );
};

export const useMic = () => {
  const ctx = useContext(MicContext);
  if (!ctx) throw new Error("useMic must be used within MicProvider");
  return ctx;
};
