import React from "react";
import { ArrowDown } from "lucide-react";
import { useMic } from "../contexts/MicContext";

export const Hero: React.FC = () => {
  const { requestPermission } = useMic();

  const scrollToStart = async () => {
      await requestPermission();
      document.getElementById('section-meeting')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center z-30 relative">
      <div className="container mx-auto px-4">
        <div className="flex gap-8 py-20 lg:py-40 items-center justify-center flex-col">
          
          <div className="flex gap-6 flex-col items-center text-center">
            <h1 className="text-4xl sm:text-5xl md:text-8xl max-w-5xl tracking-tight font-medium serif text-stone-900 leading-[1.1] px-2">
              To the girl who <span className="text-rose-500 italic block md:inline">escaped the train.</span>
            </h1>

            <p className="text-lg md:text-2xl leading-relaxed text-stone-500 max-w-2xl italic mt-2 font-light">
              (But couldn't escape the LinkedIn slide.)
            </p>

            <p className="text-base md:text-lg leading-relaxed text-stone-600 max-w-xl mt-6">
              Sorry for not showing. I hope you won't mind—I made this website to cheer you up. So here it starts.
            </p>

            <div className="w-16 h-1 bg-stone-200 rounded-full mt-4"></div>

            <p className="text-sm font-semibold uppercase tracking-widest text-stone-400 mt-2">
              A Birthday Story
            </p>
          </div>
          
          <div className="flex flex-row gap-3 mt-10">
            <button 
                onClick={scrollToStart}
                className="group flex items-center gap-2 px-8 py-4 min-h-[48px] min-w-[48px] bg-stone-900 text-stone-50 rounded-full font-medium transition-all hover:bg-stone-700 hover:scale-105 active:scale-95 shadow-xl border border-stone-800 touch-manipulation"
            >
              Begin Journey <ArrowDown className="w-4 h-4 group-hover:translate-y-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};