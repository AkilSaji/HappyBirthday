import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ParallaxBackground } from './components/ParallaxBackground';
import { CakeInteraction } from './components/CakeInteraction';
import { Hero } from './components/Hero';
import { GooeyText } from './components/GooeyText';
import { FloatingCollage } from './components/FloatingCollage';
import { MessageCircle, Heart, Moon, Sun } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const imgBase = (import.meta.env.BASE_URL || "/").replace(/\/$/, "") + "/";

const App: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isNight, setIsNight] = useState(false);
  const [showFlower, setShowFlower] = useState(false);
  const [cakeDone, setCakeDone] = useState(false); // State to track if candles are blown

  useEffect(() => {
    window.scrollTo(0, 0);
    if (typeof window.history !== 'undefined' && window.history.scrollRestoration) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  // Effect for initial animations (Sections 1-8)
  useEffect(() => {
    // Master Timeline
    const ctx = gsap.context(() => {
      
      // 1. (Old intro animation removed as we now use Hero component)

      // 2. Dialogue Trigger
      const tlDialogue = gsap.timeline({
        scrollTrigger: {
          trigger: "#section-meeting",
          start: "top center",
          end: "bottom center",
          toggleActions: "play none none reverse"
        }
      });
      tlDialogue
        .from(".bubble-left", { x: -50, opacity: 0, duration: 0.8, ease: "back.out(1.7)" })
        .from(".bubble-right", { x: 50, opacity: 0, duration: 0.8, ease: "back.out(1.7)" }, "+=0.3")
        .from(".thought-bubble", { scale: 0, opacity: 0, duration: 0.8, ease: "elastic.out(1, 0.5)" }, "+=0.5");

      // 3. Train Acceleration (Blur effect)
      gsap.to(".blur-overlay", {
        opacity: 0.6,
        scrollTrigger: {
          trigger: "#section-goodbye",
          start: "top bottom",
          end: "center center",
          scrub: true
        }
      });
      
      // Remove blur after
      gsap.to(".blur-overlay", {
        opacity: 0,
        scrollTrigger: {
          trigger: "#section-dms",
          start: "top bottom",
          end: "top center",
          scrub: true
        }
      });

      // 4. DMs sliding in
      gsap.utils.toArray(".chat-msg").forEach((msg: any, i) => {
        gsap.from(msg, {
          y: 30,
          opacity: 0,
          duration: 0.6,
          ease: "power2.out",
          scrollTrigger: {
            trigger: msg,
            start: "top 80%",
          }
        });
      });

      // 5. Particles / Comfort
      gsap.from(".comfort-particle", {
        scale: 0,
        opacity: 0,
        stagger: 0.2,
        duration: 1.5,
        ease: "elastic.out(1, 0.3)",
        scrollTrigger: {
          trigger: "#section-comfort",
          start: "top 70%"
        }
      });

      // 6. Admiration Words (Old GSAP removed, now handled by GooeyText component internally)
      
      // 7. Night Mode Transition
      ScrollTrigger.create({
        trigger: "#section-honesty",
        start: "top center",
        onEnter: () => setIsNight(true),
        onLeaveBack: () => setIsNight(false)
      });

    }, containerRef);

    return () => ctx.revert();
  }, []);

  // Separate Effect for Final Section (Only runs when cake is done)
  useEffect(() => {
    if (!cakeDone) return;

    // Small delay to ensure DOM is ready
    const timer = setTimeout(() => {
        // Refresh ScrollTrigger because document height changed
        ScrollTrigger.refresh();

        const ctx = gsap.context(() => {
            // 9. Flower Bloom and Final Photo
            const tlFinal = gsap.timeline({
                scrollTrigger: {
                trigger: "#section-final",
                start: "top 60%",
                onEnter: () => setShowFlower(true)
                }
            });

            tlFinal
                .from(".final-flower", {
                scale: 0,
                rotation: -45,
                opacity: 0,
                duration: 2,
                ease: "elastic.out(1, 0.5)"
                })
                .from(".final-photo", {
                y: 50,
                opacity: 0,
                duration: 1.5,
                ease: "power3.out"
                }, "-=1.0");
        }, containerRef);

        return () => ctx.revert();
    }, 100);

    return () => clearTimeout(timer);
  }, [cakeDone]);

  return (
    <div 
      ref={containerRef} 
      id="app-container"
      className={`relative min-h-screen transition-colors duration-[2000ms] ease-in-out ${isNight ? 'bg-slate-900 text-stone-200' : 'bg-[#FDFCF8] text-stone-900'}`}
    >
      
      {/* Background Layer */}
      <ParallaxBackground />
      
      {/* Speed Blur Overlay */}
      <div className="blur-overlay fixed inset-0 bg-stone-100 mix-blend-multiply opacity-0 pointer-events-none z-10" 
           style={{ filter: 'blur(2px) motion-blur(horizontal)' }}></div>

      {/* Content Container - mobile safe areas, touch-friendly padding */}
      <div className="relative z-20 max-w-2xl mx-auto px-4 sm:px-6 pb-[max(10rem,calc(env(safe-area-inset-bottom)+6rem))]">
        
        {/* SECTION 1: Intro (Hero) */}
        <section id="section-intro" className="min-h-screen">
          <Hero />
        </section>

        {/* SECTION 2: Meeting */}
        <section id="section-meeting" className="min-h-[80vh] flex flex-col justify-center py-12 sm:py-20">
          <div className="text-center mb-12">
            <span className="border-b-2 border-stone-400 pb-1 text-stone-500 font-medium">18th February</span>
          </div>
          
          <div className="relative space-y-8">
            {/* Left Dialogue */}
            <div className="bubble-left self-start max-w-[90%] sm:max-w-[80%]">
               <div className={`p-4 sm:p-6 rounded-2xl rounded-tl-none shadow-md ${isNight ? 'bg-slate-800' : 'bg-white border border-stone-200'}`}>
                 <p className="serif text-xl sm:text-2xl italic font-medium text-stone-800">"Enghotta? Bangalorillotte ahno?"</p>
               </div>
            </div>

            {/* Right Dialogue */}
            <div className="bubble-right ml-auto max-w-[90%] sm:max-w-[80%] flex justify-end">
               <div className={`p-4 sm:p-6 rounded-2xl rounded-tr-none shadow-md ${isNight ? 'bg-rose-50' : 'bg-rose-50 border border-rose-100 text-stone-900'}`}>
                 <p className="serif text-xl sm:text-2xl font-medium">You smiled and said — "Aaahhh"</p>
               </div>
            </div>

            {/* Thought Bubble - repositioned for mobile */}
            <div className="thought-bubble absolute -top-28 sm:-top-36 -right-2 md:-right-24 rotate-6 flex flex-col items-center">
               {/* Funny Reaction Image */}
               <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-white shadow-xl overflow-hidden mb-[-20px] z-10 bg-stone-100">
                  <img 
                    src={`${imgBase}reaction.jpg`} 
                    alt="Funny reaction" 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      // Fallback if local file isn't found
                      (e.target as HTMLImageElement).src = "https://media1.tenor.com/m/26_r92G42BIAAAAd/confused-huh.gif";
                    }}
                  />
               </div>
               
               {/* Text Bubble */}
               <div className="bg-white border-2 border-stone-200 px-6 py-4 rounded-3xl rounded-tr-none shadow-xl z-20 transform -rotate-3">
                 <p className="text-xl md:text-2xl font-bold text-stone-800 font-sans leading-tight">
                   (Thinking: 'Ith ethaa<br/> ee allavalathi?' 😄)
                 </p>
               </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: Missed Goodbye */}
        <section id="section-goodbye" className="min-h-[60vh] flex items-center justify-center text-center">
          <div>
            <h2 className="serif text-4xl sm:text-5xl text-stone-500 px-4 font-medium">
              Didn’t even get to say goodbye.
            </h2>
            <div className="mt-6 w-24 h-1.5 bg-stone-300 mx-auto rounded-full" />
          </div>
        </section>

        {/* SECTION 4: DMs */}
        <section id="section-dms" className="min-h-screen flex flex-col justify-center py-12 sm:py-24">
          <p className="text-center mb-8 text-stone-600 font-medium text-lg">
             So I decided to perform a cheeky "Bangalore Techie" slide...
          </p>

          {/* Screenshot Display */}
          <div className="chat-msg w-full flex justify-center mb-10">
              <div className="relative transform -rotate-2 hover:rotate-0 transition-all duration-500 group">
                  <div className="absolute inset-0 bg-stone-800 rounded-lg transform translate-x-2 translate-y-2 opacity-20"></div>
                  <img 
                    src={`${imgBase}linkedin_dm.jpeg`} 
                    alt="The Slide" 
                    className="w-full max-w-sm rounded-lg border-4 border-white shadow-xl relative z-10 bg-stone-100"
                    onError={(e) => {
                         // Fallback UI to show placeholder if image missing
                         (e.target as HTMLImageElement).src = "https://placehold.co/400x300/e2e8f0/475569?text=Insert+linkedin_dm.jpeg";
                    }}
                  />
              </div>
          </div>
          
          <div className="space-y-6 max-w-md mx-auto w-full font-medium">
            {/* My Message */}
            <div className="chat-msg flex items-end gap-2 flex-row-reverse">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center overflow-hidden text-white font-bold text-xs shrink-0 shadow-sm">
                A
              </div>
              <div className="px-5 py-3 rounded-2xl rounded-br-none bg-blue-100 text-blue-900 text-base shadow-md border border-blue-200">
                Heyy network engineer... didn't get to say goodbye... When did u leave?
              </div>
            </div>

            {/* Her Response 1 */}
            <div className="chat-msg flex items-end gap-2">
              <div className="w-8 h-8 rounded-full bg-stone-300 flex items-center justify-center overflow-hidden text-stone-700 font-bold shrink-0">
                <span className="text-xs">AV</span>
              </div>
              <div className={`px-5 py-3 rounded-2xl rounded-bl-none text-base ${isNight ? 'bg-slate-700' : 'bg-white shadow-md border border-stone-100 text-stone-800'}`}>
                Hloo
              </div>
            </div>

            {/* Her Response 2 */}
             <div className="chat-msg flex items-end gap-2">
              <div className="w-8 h-8 opacity-0 shrink-0"></div> {/* Spacer for alignment */}
              <div className={`px-5 py-3 rounded-2xl rounded-bl-none text-base ${isNight ? 'bg-slate-700' : 'bg-white shadow-md border border-stone-100 text-stone-800'}`}>
                I think around 6am
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5: Comfort */}
        <section id="section-comfort" className="min-h-[80vh] flex flex-col items-center justify-center relative">
          
          {/* Decorative Floating Particles */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="comfort-particle absolute top-1/4 left-1/4 w-12 h-12 bg-rose-200 rounded-full blur-xl opacity-60 mix-blend-multiply"></div>
            <div className="comfort-particle absolute top-1/3 right-1/4 w-20 h-20 bg-blue-200 rounded-full blur-xl opacity-60 mix-blend-multiply"></div>
            <div className="comfort-particle absolute bottom-1/4 left-1/3 w-16 h-16 bg-green-200 rounded-full blur-xl opacity-60 mix-blend-multiply"></div>
          </div>

          <div className="relative text-center z-10">
            <Heart className={`w-12 h-12 mx-auto mb-6 ${isNight ? 'text-rose-400' : 'text-rose-400'} animate-pulse`} fill="currentColor" />
            <h2 className="serif text-4xl md:text-6xl mb-6 text-stone-800">Talking to you feels comfortable.</h2>
            <p className="text-stone-500 font-medium text-lg">Maybe I will take you to coffee one day😁</p>
          </div>
        </section>

        {/* SECTION 6: Admiration */}
        <section id="section-admiration" className="min-h-screen flex flex-col justify-center items-center">
            <div className="space-y-12 text-center w-full">
                <p className="text-sm uppercase tracking-widest text-stone-500 font-bold">What makes you different</p>
                
                {/* Gooey Text Effect */}
                <GooeyText 
                  texts={["Realism", "Practicality", "Clarity", "Aswathy"]} 
                  morphTime={2}
                  cooldownTime={0.5}
                  className="serif text-6xl md:text-8xl font-bold"
                />
                
                <p className="pt-8 text-xl font-medium text-stone-600 max-w-sm mx-auto">
                    I’ve honestly never met someone who thinks quite like you before.
                </p>
            </div>
        </section>

        {/* SECTION 6.5: Floating Collage (NEW) */}
        <section id="section-collage">
            <FloatingCollage />
        </section>

        {/* SECTION 7: Honesty (Night Mode Triggered) */}
        <section id="section-honesty" className="min-h-[70vh] flex flex-col justify-center items-center text-center px-4">
            <div className="bg-slate-800/80 backdrop-blur-md p-6 sm:p-10 rounded-3xl border border-slate-600/50 max-w-lg shadow-2xl w-full">
                <Moon className="w-10 h-10 text-yellow-200 mx-auto mb-6 opacity-90" />
                <p className="serif text-2xl sm:text-3xl mb-6 leading-relaxed text-slate-100">
                    "Maybe one day I’ll get blocked. <br/>
                    Or we'll drift apart like strangers on a platform."
                </p>
                <p className="text-slate-400 font-normal text-base">
                    Still... it's good to know you exist.
                </p>
            </div>
        </section>

        {/* SECTION 8: Cake - scroll-margin for mobile so it comes into view */}
        <section id="section-cake" className="min-h-[100dvh] min-h-screen flex flex-col justify-center py-12 scroll-mt-[15vh] relative z-30 overflow-visible">
             <CakeInteraction onCakeDone={() => setCakeDone(true)} />
        </section>

        {/* SECTION 9: Final Wish - Only rendered when cake is blown */}
        {cakeDone && (
            <section id="section-final" className="min-h-screen flex flex-col justify-center items-center text-center px-4 pb-20 animate-[fadeIn_1s_ease-out]">
                
                <div className={`final-flower mb-8 transition-transform duration-1000 ${showFlower ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}>
                    <svg width="120" height="120" viewBox="0 0 100 100" className="fill-rose-300">
                        <path d="M50 50 C50 20 20 20 20 50 C20 80 50 80 50 50 Z" className="opacity-90" transform="rotate(0 50 50)" />
                        <path d="M50 50 C50 20 80 20 80 50 C80 80 50 80 50 50 Z" className="opacity-90" transform="rotate(0 50 50)" />
                        <path d="M50 50 C20 50 20 20 50 20 C80 20 80 50 50 50 Z" className="opacity-90" transform="rotate(90 50 50)" />
                        <path d="M50 50 C20 50 20 80 50 80 C80 80 80 50 50 50 Z" className="opacity-90" transform="rotate(90 50 50)" />
                        <circle cx="50" cy="50" r="12" className="fill-yellow-200" />
                    </svg>
                </div>

                {/* Final Photo Reveal */}
                <div className="final-photo mb-12 w-64 h-80 sm:w-72 sm:h-96 relative group mx-auto transform rotate-2 hover:rotate-0 transition-transform duration-700">
                <div className="absolute inset-0 bg-white p-3 shadow-2xl rounded-sm transform rotate-[-3deg] opacity-90"></div>
                <div className="absolute inset-0 bg-stone-200/50 rounded-sm"></div>
                <img 
                    src={`${imgBase}aswathy.png`} 
                    alt="Aswathy" 
                    className="relative w-full h-full object-cover rounded-sm sepia-[.3] group-hover:sepia-0 transition-all duration-700"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1616091093729-c0463945ef9b?q=80&w=800&auto=format&fit=crop";
                    }}
                />
                </div>

                <h1 className="serif text-5xl sm:text-6xl md:text-7xl mb-6 sm:mb-8 text-rose-200 drop-shadow-lg">
                    Happy 23rd Birthday,<br/> Aswathy 🌸
                </h1>
                
                <p className="text-xl sm:text-2xl font-medium text-white max-w-lg mx-auto leading-relaxed drop-shadow-md px-2">
                    May this year be gentle, strong,<br/>
                    and full of days that don’t end in tears.
                </p>

                <div className="mt-16 sm:mt-24 py-4 opacity-40 text-sm text-slate-500 hover:text-slate-300 active:text-slate-200 transition-colors cursor-pointer touch-manipulation" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
                    <p>Scroll up to take the train again.</p>
                </div>
            </section>
        )}
    
      </div>
    </div>
  );
};

export default App;