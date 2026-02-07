import React, { useEffect, useRef, useState } from "react";

interface GooeyTextProps {
  texts: string[];
  morphTime?: number;
  cooldownTime?: number;
  className?: string;
}

export const GooeyText: React.FC<GooeyTextProps> = ({
  texts,
  morphTime = 1.5,
  cooldownTime = 0.5,
  className = "",
}) => {
  const text1Ref = useRef<HTMLSpanElement>(null);
  const text2Ref = useRef<HTMLSpanElement>(null);
  const [textIndex, setTextIndex] = useState(0);
  
  // State to track which text is currently "active" in the morph cycle
  // We use standard DOM manipulation for performance in the animation loop if needed,
  // but React state + CSS transitions is cleaner for this specific effect.

  useEffect(() => {
    let morph = 0;
    let cooldown = cooldownTime;
    let time = new Date();
    let offset = 0;
    
    let textIdx = textIndex % texts.length;
    let nextTextIdx = (textIndex + 1) % texts.length;

    const el1 = text1Ref.current;
    const el2 = text2Ref.current;

    if (!el1 || !el2) return;

    // Set initial text
    el1.textContent = texts[textIdx];
    el2.textContent = texts[nextTextIdx];
    
    // Initial State
    el1.style.filter = "";
    el1.style.opacity = "1";
    el2.style.filter = "blur(30px)";
    el2.style.opacity = "0";

    let animationFrameId: number;
    let lastTime = Date.now();
    let cooldownCounter = 0;

    const animate = () => {
        const now = Date.now();
        const dt = (now - lastTime) / 1000;
        lastTime = now;

        if (cooldownCounter > 0) {
            cooldownCounter -= dt;
            // Ensure first text is fully visible, second is hidden during cooldown
            el1.style.filter = "";
            el1.style.opacity = "1";
            el2.style.filter = "blur(30px)";
            el2.style.opacity = "0";
        } else {
            morph += dt;
            // Calculate fraction (0 to 1)
            let fraction = Math.min(morph / morphTime, 1);
            
            // Ease it a bit
            // ease-in-out
            const ease = fraction < 0.5 ? 2 * fraction * fraction : -1 + (4 - 2 * fraction) * fraction;

            // Morph logic
            // Text 1 fades out and blurs
            // Text 2 fades in and unblurs
            
            // Blur intensity
            const maxBlur = 20;
            
            // 0 -> 1
            // opacity 1 -> 0
            // blur 0 -> max
            el1.style.filter = `blur(${ease * maxBlur}px)`;
            el1.style.opacity = `${Math.pow(1 - ease, 0.5)}`; // Slow fade

            // opacity 0 -> 1
            // blur max -> 0
            el2.style.filter = `blur(${(1 - ease) * maxBlur}px)`;
            el2.style.opacity = `${Math.pow(ease, 0.5)}`; // Fast fade in

            if (fraction === 1) {
                // Swap logic
                cooldownCounter = cooldownTime;
                morph = 0;
                
                // Swap indices
                textIdx = nextTextIdx;
                nextTextIdx = (nextTextIdx + 1) % texts.length;

                // Set content
                el1.textContent = texts[textIdx];
                el2.textContent = texts[nextTextIdx];
            }
        }

        animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
        cancelAnimationFrame(animationFrameId);
    };
  }, [texts, morphTime, cooldownTime]);

  return (
    <div className={`relative w-full h-32 md:h-48 flex items-center justify-center filter-gooey ${className}`}>
      {/* The SVG Filter definition */}
      <svg className="absolute hidden">
        <defs>
          <filter id="goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>
      
      {/* Container with filter applied via CSS class or inline style */}
      <div 
        style={{ filter: "url(#goo)" }} 
        className="relative w-full h-full flex items-center justify-center"
      >
        <span
          ref={text1Ref}
          className="absolute text-center w-full select-none will-change-[filter,opacity] text-stone-800"
        />
        <span
          ref={text2Ref}
          className="absolute text-center w-full select-none will-change-[filter,opacity] text-stone-800"
        />
      </div>
    </div>
  );
};