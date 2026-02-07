import React, { useState, useEffect } from 'react';
import { useMic } from '../contexts/MicContext';
import { Mic } from 'lucide-react';

interface MicGateProps {
  children: React.ReactNode;
}

const isMobile = () => 
  typeof window !== 'undefined' && 
  (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth < 768);

export const MicGate: React.FC<MicGateProps> = ({ children }) => {
  const { requestPermission } = useMic();
  const [showGate, setShowGate] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isMobile()) setShowGate(false);
  }, []);

  const handleAllow = async () => {
    setLoading(true);
    await requestPermission();
    setLoading(false);
    setShowGate(false);
    window.scrollTo(0, 0);
  };

  if (!showGate) return <>{children}</>;

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-stone-100 px-6 text-center">
      <div className="max-w-sm space-y-6">
        <div className="flex justify-center">
          <div className="rounded-full bg-rose-100 p-6">
            <Mic className="w-16 h-16 text-rose-600" />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-stone-900 serif">
          Allow Microphone
        </h2>
        <p className="text-stone-600 leading-relaxed">
          This experience needs your microphone so you can blow out the candles later. Tap below to allow.
        </p>
        <button
          onClick={handleAllow}
          disabled={loading}
          className="w-full min-h-[52px] px-6 py-4 bg-stone-900 text-white rounded-xl font-semibold text-lg active:scale-[0.98] disabled:opacity-70 touch-manipulation"
        >
          {loading ? 'Requesting...' : 'Allow Microphone'}
        </button>
      </div>
    </div>
  );
};
