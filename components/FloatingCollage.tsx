import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const photos = ["/photo1.jpeg", "/photo2.jpeg", "/photo3.jpeg", "/photo4.jpeg"];

export const FloatingCollage: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      
      // 1. Entrance: Cards fly in from bottom - animate y/scale only so photos always visible
      gsap.from(".collage-card", {
        y: 80,
        scale: 0.9,
        stagger: 0.12,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 85%",
          toggleActions: "play none none none",
        }
      });

      // 2. Ambient Motion: "Always moving here and there"
      // We use a random loop for each card to make it feel organic (like floating in water/air)
      const cards = gsap.utils.toArray(".collage-card");
      cards.forEach((card: any, i) => {
        // Randomize the float parameters for each card
        const xMove = Math.random() * 20 + 10; // 10 to 30px
        const yMove = Math.random() * 20 + 10;
        const duration = Math.random() * 3 + 4; // 4 to 7 seconds
        
        gsap.to(card, {
          x: `random(-${xMove}, ${xMove})`,
          y: `random(-${yMove}, ${yMove})`,
          rotation: `random(-3, 3)`,
          duration: duration,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: Math.random() * 2 // Random start time
        });

        // 3. Parallax Scroll: Some cards move faster than others when scrolling
        const speed = (i % 2 === 0 ? 1 : -0.5) * 50; // Some go up, some go down slightly
        gsap.to(card, {
            yPercent: (i + 1) * 10, // Move based on index
            ease: "none",
            scrollTrigger: {
                trigger: containerRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: 1
            }
        });
      });

    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="relative min-h-[85vh] md:min-h-screen w-full flex items-center justify-center overflow-hidden py-12 md:py-20 my-12 md:my-20">
      
      {/* Section Title */}
      <div className="absolute top-10 md:top-20 text-center z-10 w-full px-4 pointer-events-none">
        <h2 className="serif text-4xl md:text-5xl text-stone-800/80 font-medium tracking-wide">
            Snapshots of You
        </h2>
        <p className="text-stone-500 mt-2 font-medium">Moments frozen in time.</p>
      </div>

      {/* Floating Container */}
      <div className="relative w-full max-w-6xl h-[65vh] md:h-[100vh] mx-auto perspective-[1000px]">
         {photos.map((src, i) => (
             <div 
                key={i}
                className={`collage-card absolute p-2 md:p-3 bg-white shadow-xl rounded-sm transition-all duration-300 hover:scale-110 hover:z-50 hover:shadow-2xl cursor-pointer opacity-100
                    ${getPositionClass(i)}
                `}
                style={{ zIndex: 10 + i }}
             >
                {/* Image Frame */}
                <div className="overflow-hidden bg-stone-100 w-full h-full relative">
                    <img 
                        src={src} 
                        alt={`Aswathy ${i+1}`} 
                        loading="eager"
                        className="w-full h-full min-w-[80px] min-h-[100px] object-cover sepia-[.2] hover:sepia-0 transition-all duration-500"
                        onError={(e) => {
                            (e.target as HTMLImageElement).src = `https://placehold.co/300x400/e2e8f0/475569?text=Photo+${i+1}`;
                        }}
                    />
                    {/* Glossy overlay effect */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-black/5 to-white/20 pointer-events-none mix-blend-overlay"></div>
                </div>
                {/* Tape effect (pure css decoration) */}
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-12 h-4 bg-white/40 backdrop-blur-sm rotate-[-2deg] shadow-sm border border-white/20"></div>
             </div>
         ))}
      </div>
    </div>
  );
};

// Returns responsive positioning classes for scattered layout
function getPositionClass(index: number) {
    // We define positions for mobile (base) and desktop (md)
    // Layout: Scattered around the center
    const positions = [
        // 1. Top Leftish
        "top-[15%] left-[5%] w-32 h-44 md:w-56 md:h-72 -rotate-6",
        
        // 2. Top Rightish
        "top-[10%] right-[5%] w-36 h-48 md:w-64 md:h-80 rotate-3",
        
        // 3. Bottom Leftish
        "bottom-[20%] left-[8%] w-40 h-52 md:w-60 md:h-80 rotate-[-3deg]",
        
        // 4. Bottom Rightish
        "bottom-[15%] right-[8%] w-28 h-40 md:w-52 md:h-64 rotate-6",
        
        // 5. Center
        "top-[45%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-44 h-60 md:w-72 md:h-96 rotate-1 z-20"
    ];
    return positions[index % positions.length];
}