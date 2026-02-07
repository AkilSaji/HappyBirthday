import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const ParallaxBackground: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mountainRef = useRef<HTMLDivElement>(null);
  const treesRef = useRef<HTMLDivElement>(null);
  const tracksRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountainRef.current || !treesRef.current || !tracksRef.current) return;

    // Distant Mountains - Slow
    gsap.to(mountainRef.current, {
      xPercent: -20,
      ease: "none",
      scrollTrigger: {
        trigger: "#app-container",
        start: "top top",
        end: "bottom bottom",
        scrub: true,
      }
    });

    // Closer Trees - Medium
    gsap.to(treesRef.current, {
      xPercent: -50,
      ease: "none",
      scrollTrigger: {
        trigger: "#app-container",
        start: "top top",
        end: "bottom bottom",
        scrub: true,
      }
    });

    // Tracks/Foreground - Fast (Simulates speed)
    gsap.to(tracksRef.current, {
      xPercent: -80,
      ease: "none",
      scrollTrigger: {
        trigger: "#app-container",
        start: "top top",
        end: "bottom bottom",
        scrub: 0.1, // Subtle smoothing
      }
    });

  }, []);

  return (
    <div ref={containerRef} className="fixed inset-0 w-full h-full pointer-events-none z-0 overflow-hidden">
      {/* Sky Gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-stone-100 to-stone-200 opacity-80" />

      {/* Sun/Moon Glow - Subtle */}
      <div className="absolute top-10 right-20 w-32 h-32 bg-orange-100 rounded-full blur-3xl opacity-60" />

      {/* Distant Landscape */}
      <div ref={mountainRef} className="absolute bottom-0 left-0 w-[150%] h-1/2 flex items-end opacity-40">
        <svg viewBox="0 0 1200 300" preserveAspectRatio="none" className="w-full h-full fill-stone-400">
           <path d="M0,300 L0,150 C150,200 300,50 450,150 C600,250 750,100 900,180 C1050,260 1200,150 1200,300 Z" />
        </svg>
      </div>

      {/* Passing Trees/Bushes */}
      <div ref={treesRef} className="absolute bottom-0 left-0 w-[200%] h-1/3 flex items-end opacity-30">
        <svg viewBox="0 0 1200 200" preserveAspectRatio="none" className="w-full h-full fill-stone-500">
           <path d="M0,200 L0,100 C50,120 80,80 120,150 C200,180 250,50 350,120 C450,190 500,80 600,150 C700,220 800,100 900,150 C1000,200 1100,50 1200,200 Z" />
        </svg>
      </div>

      {/* Window Reflection/Grit (Overlay) */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/dust.png')] opacity-10 mix-blend-overlay" />
      
      {/* Train Movement Vignette */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/5 via-transparent to-black/5 pointer-events-none" />
    </div>
  );
};