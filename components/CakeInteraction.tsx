import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ReactConfetti from 'react-confetti';

gsap.registerPlugin(ScrollTrigger);
import { Mic } from 'lucide-react';
import { useMic } from '../contexts/MicContext';

interface CakeInteractionProps {
  onCakeDone?: () => void;
}

export const CakeInteraction: React.FC<CakeInteractionProps> = ({ onCakeDone }) => {
  const { micState } = useMic();
  const [candles, setCandles] = useState<boolean[]>(Array(23).fill(true));
  const [isMicActive, setIsMicActive] = useState(false);
  const [allExtinguished, setAllExtinguished] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [micLoading, setMicLoading] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const analyzerRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const wishSongRef = useRef<HTMLAudioElement | null>(null);
  const hasPlayedSongRef = useRef(false);

  useEffect(() => {
    const st = ScrollTrigger.create({
      trigger: "#section-cake",
      start: "top 70%",
      onEnter: () => {
        if (hasPlayedSongRef.current || !wishSongRef.current) return;
        hasPlayedSongRef.current = true;
        wishSongRef.current.play().catch(() => {});
      },
    });
    return () => st.kill();
  }, []);

  useEffect(() => {
    if (micState.isReady && micState.analyzerRef.current && micState.dataArrayRef.current) {
      analyzerRef.current = micState.analyzerRef.current;
      dataArrayRef.current = micState.dataArrayRef.current;
      streamRef.current = micState.streamRef.current;
      setIsMicActive(true);
      checkAudioLevel();
    }
  }, [micState.isReady]);

  const startMic = async () => {
    setMicError(null);
    setMicLoading(true);

    // Check secure context (HTTPS or localhost) - required for getUserMedia
    if (!window.isSecureContext) {
      setMicError("Microphone requires a secure connection (HTTPS). Please open this page via https://");
      setMicLoading(false);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setMicError("Your browser doesn't support microphone access.");
      setMicLoading(false);
      return;
    }

    try {
      // This will trigger the browser's permission prompt (web + mobile)
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      audioContextRef.current = new AudioContextClass();
      analyzerRef.current = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyzerRef.current);

      analyzerRef.current.fftSize = 256;
      const bufferLength = analyzerRef.current.frequencyBinCount;
      dataArrayRef.current = new Uint8Array(bufferLength);

      // iOS/mobile: AudioContext starts suspended - must resume after user gesture
      if (audioContextRef.current.state === "suspended") {
        await audioContextRef.current.resume();
      }

      setIsMicActive(true);
      setMicLoading(false);
      checkAudioLevel();
    } catch (err: any) {
      setMicLoading(false);
      console.error("Mic access denied or error", err);

      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setMicError("Microphone permission denied. Tap \"Allow\" when your browser asks, or use the tap fallback below.");
      } else if (err.name === "NotFoundError") {
        setMicError("No microphone found. Use the tap fallback below.");
      } else if (err.name === "NotReadableError" || err.name === "AbortError") {
        setMicError("Microphone is in use by another app. Close other apps or use the tap fallback.");
      } else {
        setMicError("Could not access microphone. Use the tap fallback below.");
      }
    }
  };

  const checkAudioLevel = () => {
    if (!analyzerRef.current || !dataArrayRef.current) return;
    
    analyzerRef.current.getByteFrequencyData(dataArrayRef.current);
    
    // Calculate average volume
    let sum = 0;
    for (let i = 0; i < dataArrayRef.current.length; i++) {
      sum += dataArrayRef.current[i];
    }
    const average = sum / dataArrayRef.current.length;

    // Threshold for "blowing"
    if (average > 40) {
      extinguishCandles();
    }

    rafIdRef.current = requestAnimationFrame(checkAudioLevel);
  };

  const extinguishCandles = () => {
    // Randomly extinguish some remaining candles
    setCandles(prev => {
      const newState = [...prev];
      let changes = 0;
      for (let i = 0; i < newState.length; i++) {
        if (newState[i] && Math.random() > 0.85) {
          newState[i] = false;
          changes++;
        }
      }
      // If blown hard (triggered often), eventually all go out
      return newState;
    });
  };

  const handleManualBlow = () => {
    setCandles(prev => {
        const newState = prev.map(() => false); 
        return newState;
    });
  };

  useEffect(() => {
    if (candles.every(c => !c) && !allExtinguished) {
      setAllExtinguished(true);
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      if (audioContextRef.current) audioContextRef.current.close();
      streamRef.current?.getTracks().forEach((t) => t.stop());
      
      // Animate cake slightly
      gsap.to(".cake-container", { scale: 1.05, duration: 0.3, yoyo: true, repeat: 1 });

      // Notify parent after a short delay to enjoy the moment
      setTimeout(() => {
        if (onCakeDone) onCakeDone();
      }, 1500);
    }
  }, [candles, allExtinguished, onCakeDone]);

  return (
    <div className="relative flex flex-col items-center justify-center min-h-[60vh] overflow-visible w-full">
      <audio ref={wishSongRef} src="/wish-song.mp3" preload="auto" />
      {allExtinguished && (
        <ReactConfetti
          width={window.innerWidth}
          height={window.innerHeight}
          numberOfPieces={200}
          recycle={false}
          colors={['#FDA4AF', '#E2E8F0', '#FCD34D']}
        />
      )}

      <div className="text-center mb-12 relative z-10 px-4 w-full max-w-xl mx-auto">
        <h3 className="serif text-4xl sm:text-5xl mb-6 sm:mb-8 text-stone-200">Make a wish, Delulu✨</h3>
        
        {!allExtinguished && (
          <div className="flex flex-col items-center gap-6 bg-black/40 p-6 sm:p-8 rounded-3xl backdrop-blur-md border border-white/10 shadow-2xl">
            {!isMicActive ? (
                <>
                  <div className="space-y-2">
                    <p className="text-3xl font-bold text-rose-100 leading-tight">
                        Blow the candles! 🎂
                    </p>
                    <p className="text-lg text-stone-300">
                        (Tap below to enable mic, or tap the cake to blow)
                    </p>
                  </div>

                  {micError && (
                    <div className="w-full mt-2 p-3 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-100 text-sm">
                      {micError}
                    </div>
                  )}
                  
                  <div className="flex flex-col gap-4 w-full mt-4 items-center">
                      {/* Primary Action: MIC - min 44px touch target */}
                      <button 
                        onClick={startMic} 
                        disabled={micLoading}
                        className="w-full min-h-[48px] bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 disabled:opacity-70 disabled:cursor-not-allowed text-white py-4 px-6 rounded-xl font-bold text-lg sm:text-xl transition-all transform active:scale-[0.98] shadow-lg flex items-center justify-center gap-3 touch-manipulation"
                      >
                        {micLoading ? (
                          <>Requesting mic permission...</>
                        ) : (
                          <><Mic size={28} /> ENABLE MIC</>
                        )}
                      </button>

                      {/* Subtle Manual Fallback - touch-friendly */}
                      <button 
                        onClick={handleManualBlow} 
                        className="mt-2 py-3 px-4 min-h-[44px] text-white/30 text-sm hover:text-white active:text-white/50 transition-colors hover:underline touch-manipulation"
                      >
                         ( tap here if mic doesn't work )
                      </button>
                  </div>
                </>
            ) : (
                <div className="animate-pulse space-y-4 py-4">
                   <p className="text-4xl font-bold text-emerald-300">
                     Okay, now BLOW! 🌬️
                   </p>
                   <p className="text-xl text-stone-200">
                     (Blow into the mic like it's a real cake)
                   </p>
                </div>
            )}
          </div>
        )}
      </div>

      {/* The Cake - touch-friendly tap area */}
      <div 
        className="cake-container relative mt-4 p-4 sm:p-6 cursor-pointer shrink-0 touch-manipulation active:scale-[0.98] transition-transform min-w-0"
        onClick={handleManualBlow}
      >
        {/* Cake Base - responsive for mobile */}
        <div className="w-56 h-28 sm:w-64 sm:h-32 bg-gradient-to-r from-rose-200 to-rose-300 rounded-lg shadow-2xl relative flex items-end justify-center">
            <div className="absolute top-0 w-full h-full bg-white opacity-20 rounded-lg" />
            <div className="absolute -bottom-4 w-64 sm:w-72 h-4 bg-stone-800/50 rounded-full blur-md" />
            
            {/* Candles Layout */}
            <div className="absolute -top-10 sm:-top-12 w-full flex flex-wrap justify-center gap-0.5 sm:gap-1 px-2 sm:px-4">
                {candles.map((isLit, i) => (
                    <div key={i} className="relative flex flex-col items-center mx-[2px] mb-2">
                        {/* Flame */}
                        <div className={`w-3 h-5 rounded-full bg-gradient-to-t from-orange-500 via-yellow-300 to-white 
                                        ${isLit ? 'candle-flame' : 'opacity-0 duration-500'} 
                                        ${!isLit ? 'smoke' : ''}`}>
                        </div>
                        {/* Stick */}
                        <div className="w-1 h-8 bg-blue-300 rounded-sm shadow-sm" style={{ backgroundColor: ['#bfdbfe', '#fbcfe8', '#ddd6fe'][i % 3]}}></div>
                    </div>
                ))}
            </div>
        </div>
        
        {/* Text on Cake */}
        <div className="absolute top-[60%] left-0 w-full text-center">
            <span className="serif text-rose-800 font-bold tracking-widest text-lg opacity-60">HAPPY 23</span>
        </div>
      </div>

        {allExtinguished && (
            <div className="mt-12 opacity-0 animate-[fadeIn_2s_ease-out_forwards] text-center">
                <p className="serif text-3xl italic text-stone-200 mb-4">
                    "Happy Birthday."
                </p>
                <p className="text-sm text-stone-500 uppercase tracking-widest animate-bounce">
                    Scroll Down ↓
                </p>
            </div>
        )}
    </div>
  );
};