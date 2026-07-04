import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Mail } from "lucide-react";

interface OpeningProps {
  onComplete: () => void;
  onStartMusic: () => void;
}

export default function OpeningCinematic({ onComplete, onStartMusic }: OpeningProps) {
  const [hasStarted, setHasStarted] = useState(false);
  const [currentScene, setCurrentScene] = useState<1 | 2 | 3>(1);
  const [progress, setProgress] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Extract guest name from URL parameter "to"
  const getGuestName = () => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const to = params.get("to");
      if (to) {
        return decodeURIComponent(to).trim().toUpperCase();
      }
    }
    return "TAMU UNDANGAN";
  };

  const guestName = getGuestName();

  // 1. Scene Timing and Progress Bar control
  useEffect(() => {
    if (!hasStarted) return;

    const totalDuration = 13500; // 13.5 Seconds cinematic intro
    const intervalTime = 100;
    const increment = (100 / (totalDuration / intervalTime));

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + increment;
      });
    }, intervalTime);

    // Timers for scene switches
    const scene2Timer = setTimeout(() => {
      setCurrentScene(2);
    }, 4500);

    const scene3Timer = setTimeout(() => {
      setCurrentScene(3);
    }, 9000);

    const completeTimer = setTimeout(() => {
      onComplete();
    }, totalDuration);

    return () => {
      clearInterval(progressInterval);
      clearTimeout(scene2Timer);
      clearTimeout(scene3Timer);
      clearTimeout(completeTimer);
    };
  }, [onComplete, hasStarted]);

  // 2. High-Performance HTML5 Canvas for Floating Gold Dust Particles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (canvas) {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
      }
    };
    window.addEventListener("resize", handleResize);

    const particleCount = 55;
    const particles: Array<{
      x: number;
      y: number;
      size: number;
      speedY: number;
      speedX: number;
      opacity: number;
      pulseSpeed: number;
      angle: number;
    }> = [];

    // Instantiate premium soft golden particles
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 1.6 + 0.6,
        speedY: -(Math.random() * 0.35 + 0.15), // Floating upwards
        speedX: Math.random() * 0.16 - 0.08,    // Gentle drift
        opacity: Math.random() * 0.6 + 0.15,
        pulseSpeed: Math.random() * 0.02 + 0.01,
        angle: Math.random() * Math.PI * 2,
      });
    }

    const drawParticles = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        // Apply physics
        p.y += p.speedY;
        p.angle += p.pulseSpeed;
        p.x += Math.sin(p.angle) * 0.1 + p.speedX;

        // Wrap around off-screen boundaries
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10 || p.x > width + 10) {
          p.x = Math.random() * width;
        }

        const currentOpacity = Math.max(0.08, Math.min(0.8, p.opacity + Math.sin(p.angle) * 0.2));

        // Drawing glowing radial particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2.5, 0, Math.PI * 2);
        
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.2);
        gradient.addColorStop(0, `rgba(234, 210, 176, ${currentOpacity})`); // Champagne Gold
        gradient.addColorStop(0.4, `rgba(216, 185, 140, ${currentOpacity * 0.5})`); // Soft Gold
        gradient.addColorStop(1, "rgba(216, 185, 140, 0)");
        
        ctx.fillStyle = gradient;
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(drawParticles);
    };

    drawParticles();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-[#160408] z-50 flex flex-col justify-between items-center p-6 md:p-12 overflow-hidden select-none">
      <style>{`
        @keyframes slow-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-slow-spin {
          animation: slow-spin 28s linear infinite;
        }
        @keyframes gold-shimmer-fast {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .gold-shimmer-text {
          background: linear-gradient(90deg, #EAD2B0 0%, #FFF5E6 25%, #EAD2B0 50%, #D5B07E 75%, #EAD2B0 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: gold-shimmer-fast 6s linear infinite;
        }
        @keyframes float-sparkle {
          0%, 100% { opacity: 0; transform: scale(0.6) translateY(0); }
          50% { opacity: 0.85; transform: scale(1.15) translateY(-6px); }
        }
        .animate-sparkle-1 {
          animation: float-sparkle 3.5s ease-in-out infinite;
        }
        .animate-sparkle-2 {
          animation: float-sparkle 4.5s ease-in-out infinite 1.8s;
        }
        .animate-sparkle-3 {
          animation: float-sparkle 4.0s ease-in-out infinite 0.8s;
        }
      `}</style>
      
      {/* 3. CINEMATIC BACKGROUND WRAPPER (Slow, seamless zoom) */}
      <motion.div
        initial={{ scale: 1.0 }}
        animate={{ scale: 1.08 }}
        transition={{ duration: 15, ease: "linear" }}
        className="absolute inset-0 z-0 pointer-events-none"
      >
        {/* Soft Wine Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#2D0A12] via-[#1A0307] to-[#0A0002]" />
        
        {/* Soft Glowing Light in the center (Breathing glow effect) */}
        <motion.div
          animate={{ opacity: [0.15, 0.28, 0.15] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 bg-[radial-gradient(circle_at_center,_#EAD2B0_0%,_transparent_65%)] mix-blend-screen"
        />
      </motion.div>

      {/* 4. GOLDEN FLOATING DUST PARTICLES LAYER */}
      <canvas ref={canvasRef} className="absolute inset-0 z-10 pointer-events-none mix-blend-screen opacity-90" />

      {/* 5. FILM GRAIN & VIGNETTE LAYERS */}
      <div className="absolute inset-0 z-10 pointer-events-none noise-grain opacity-[0.045] mix-blend-overlay" />
      <div className="absolute inset-0 z-10 pointer-events-none cinematic-vignette opacity-90" />

      {/* 6. UPPER BRANDING EMBLEM */}
      <AnimatePresence>
        {hasStarted && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 0.9, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 1.2 }}
            className="text-center mt-12 relative z-20"
          >
            <div className="font-serif text-lg md:text-xl tracking-[0.35em] font-light text-white opacity-95 uppercase select-none">
              Asri & Rizki
            </div>
            <span className="font-mono text-[8px] tracking-[0.45em] text-[#D8B87B]/60 block mt-2.5 uppercase font-semibold">
              The Wedding Celebration
            </span>
            <div className="h-[0.5px] w-14 bg-gradient-to-r from-transparent via-[#D8B87B]/40 to-transparent mx-auto mt-3.5" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 7. MAIN CONTENT CANVAS */}
      <div className="w-full max-w-xl text-center px-4 flex-1 flex flex-col justify-center items-center relative z-20 min-h-[300px]">
        <AnimatePresence mode="wait">
          {!hasStarted ? (
            <motion.div
              key="gate-screen"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, filter: "blur(15px)", scale: 1.05 }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center space-y-7 md:space-y-8 w-full"
            >
              {/* 1. Emblem Luxury A & R (Circular Typography dengan animasi berputar pelan) */}
              <div className="relative w-40 h-40 flex items-center justify-center select-none">
                {/* Floating sparkle dots */}
                <div className="absolute top-1 left-2 w-1 h-1 bg-[#FFF5E6] rounded-full animate-sparkle-1" />
                <div className="absolute bottom-3 right-4 w-1.5 h-1.5 bg-[#EAD2B0] rounded-full animate-sparkle-2" />
                <div className="absolute top-1/2 -right-2 w-1 h-1 bg-[#FFFDFB] rounded-full animate-sparkle-3" />

                {/* Rotating Circular Typography */}
                <div className="absolute inset-0 animate-slow-spin">
                  <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_4px_12px_rgba(234,210,176,0.2)]">
                    <defs>
                      <path id="circlePath-luxury" d="M 50,50 m -38,0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0" />
                      <linearGradient id="gold-shimmer-grad-luxury" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#EAD2B0" />
                        <stop offset="50%" stopColor="#FFF5E6" />
                        <stop offset="100%" stopColor="#EAD2B0" />
                      </linearGradient>
                    </defs>
                    <text className="font-mono text-[5.8px] tracking-[0.16em] fill-[url(#gold-shimmer-grad-luxury)] font-bold">
                      <textPath href="#circlePath-luxury" startOffset="0%">
                        ASRI & RIZKI • THE WEDDING CELEBRATION • ASRI & RIZKI • THE WEDDING CELEBRATION •
                      </textPath>
                    </text>
                  </svg>
                </div>

                {/* Inner initials "A & R" */}
                <div className="flex flex-col items-center justify-center z-10">
                  <span className="font-serif text-3xl text-transparent bg-clip-text bg-gradient-to-b from-[#FFF5E6] via-[#EAD2B0] to-[#D5B07E] font-extralight tracking-wider select-none leading-none">
                    A & R
                  </span>
                </div>
                
                {/* Thin luxury gold frame inside */}
                <div className="absolute w-[94px] h-[94px] rounded-full border border-[#EAD2B0]/20 pointer-events-none" />
                <div className="absolute w-[86px] h-[86px] rounded-full border border-dashed border-[#EAD2B0]/10 pointer-events-none" />
              </div>

              {/* 2. Personalized Recipient Section (KEPADA YTH & Nama Tamu) */}
              <div className="flex flex-col items-center space-y-1 py-3 px-6 rounded-2xl bg-white/[0.02] border border-[#D8B87B]/10 max-w-xs w-full backdrop-blur-md select-none">
                <span className="font-mono text-[7.5px] tracking-[0.3em] text-[#D8B87B]/50 uppercase font-bold">
                  KEPADA YTH.
                </span>
                <span className="font-mono text-[8px] tracking-[0.2em] text-[#D8B87B]/60 uppercase">
                  BAPAK / IBU / SAUDARA / I
                </span>
                <div className="h-[0.5px] w-20 bg-gradient-to-r from-transparent via-[#D8B87B]/30 to-transparent my-1" />
                <h2 className="font-serif text-base sm:text-lg text-[#FFFDFB] font-medium uppercase tracking-[0.15em] leading-snug break-words max-w-[240px] text-center">
                  {guestName}
                </h2>
              </div>

              {/* 3. Buka Undangan Trigger Button */}
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  setHasStarted(true);
                  if (typeof window !== "undefined") {
                    window.dispatchEvent(new Event("play-wedding-music"));
                  }
                  onStartMusic();
                }}
                className="mt-2 px-9 py-3.5 rounded-full bg-[#7A1F36] text-[#F5E7EC] font-serif text-[11px] tracking-[0.25em] uppercase font-bold shadow-[0_8px_25px_rgba(122,31,54,0.35)] hover:shadow-[0_12px_30px_rgba(122,31,54,0.5)] border border-[#D8B87B]/20 transition-all duration-300 flex items-center justify-center gap-2.5 cursor-pointer group"
              >
                <Mail className="w-4 h-4 text-[#F5E7EC]/90 group-hover:rotate-6 transition-transform duration-300" />
                Buka Undangan
              </motion.button>
            </motion.div>
          ) : (
            <div className="w-full flex flex-col items-center justify-center space-y-4">
              {/* Scene 1 */}
              {currentScene === 1 && (
                <motion.div
                  key="scene-1"
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  variants={{
                    hidden: {},
                    visible: { transition: { staggerChildren: 1.3 } },
                    exit: { 
                      opacity: 0, 
                      filter: "blur(15px)", 
                      y: -15, 
                      transition: { duration: 1.5, ease: [0.25, 1, 0.5, 1] } 
                    }
                  }}
                  className="flex flex-col items-center justify-center space-y-6 md:space-y-8 py-8"
                >
                  <motion.p
                    variants={{
                      hidden: { opacity: 0, y: 15, filter: "blur(10px)" },
                      visible: { 
                        opacity: 0.7, 
                        y: 0, 
                        filter: "blur(0px)", 
                        transition: { duration: 2.2, ease: [0.25, 1, 0.5, 1] } 
                      }
                    }}
                    className="font-serif italic text-xs md:text-sm text-[#F5E7EC]/70 tracking-[0.16em] font-light"
                  >
                    "Setiap kisah cinta..."
                  </motion.p>
                  
                  <motion.h2
                    variants={{
                      hidden: { opacity: 0, y: 25, filter: "blur(15px)" },
                      visible: { 
                        opacity: 0.95, 
                        y: 0, 
                        filter: "blur(0px)", 
                        transition: { duration: 2.5, ease: [0.25, 1, 0.5, 1] } 
                      }
                    }}
                    className="font-serif text-[15px] sm:text-[17px] md:text-lg tracking-[0.25em] uppercase font-light text-center leading-relaxed text-[#EAD2B0] max-w-md"
                  >
                    berawal dari sebuah pertemuan.
                  </motion.h2>
                </motion.div>
              )}

              {/* Scene 2 */}
              {currentScene === 2 && (
                <motion.div
                  key="scene-2"
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  variants={{
                    hidden: {},
                    visible: { transition: { staggerChildren: 1.3 } },
                    exit: { 
                      opacity: 0, 
                      filter: "blur(15px)", 
                      y: -15, 
                      transition: { duration: 1.5, ease: [0.25, 1, 0.5, 1] } 
                    }
                  }}
                  className="flex flex-col items-center justify-center space-y-6 md:space-y-8 py-8"
                >
                  <motion.p
                    variants={{
                      hidden: { opacity: 0, y: 15, filter: "blur(10px)" },
                      visible: { 
                        opacity: 0.7, 
                        y: 0, 
                        filter: "blur(0px)", 
                        transition: { duration: 2.2, ease: [0.25, 1, 0.5, 1] } 
                      }
                    }}
                    className="font-serif italic text-xs md:text-sm text-[#F5E7EC]/70 tracking-[0.16em] font-light"
                  >
                    "Dua hati."
                  </motion.p>
                  
                  <motion.h2
                    variants={{
                      hidden: { opacity: 0, y: 25, filter: "blur(15px)" },
                      visible: { 
                        opacity: 0.95, 
                        y: 0, 
                        filter: "blur(0px)", 
                        transition: { duration: 2.5, ease: [0.25, 1, 0.5, 1] } 
                      }
                    }}
                    className="font-serif text-[15px] sm:text-[17px] md:text-lg tracking-[0.25em] uppercase font-light text-center leading-relaxed text-[#EAD2B0] max-w-md"
                  >
                    Satu perjalanan.
                  </motion.h2>
                </motion.div>
              )}

              {/* Scene 3 */}
              {currentScene === 3 && (
                <motion.div
                  key="scene-3"
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  variants={{
                    hidden: {},
                    visible: { transition: { staggerChildren: 1.3 } },
                    exit: { 
                      opacity: 0, 
                      filter: "blur(15px)", 
                      y: -15, 
                      transition: { duration: 1.5, ease: [0.25, 1, 0.5, 1] } 
                    }
                  }}
                  className="flex flex-col items-center justify-center space-y-6 md:space-y-8 py-8"
                >
                  <motion.p
                    variants={{
                      hidden: { opacity: 0, y: 15, filter: "blur(10px)" },
                      visible: { 
                        opacity: 0.7, 
                        y: 0, 
                        filter: "blur(0px)", 
                        transition: { duration: 2.2, ease: [0.25, 1, 0.5, 1] } 
                      }
                    }}
                    className="font-serif italic text-xs md:text-sm text-[#F5E7EC]/70 tracking-[0.16em] font-light text-center"
                  >
                    "Bukan tentang bagaimana kami bertemu..."
                  </motion.p>
                  
                  <motion.h2
                    variants={{
                      hidden: { opacity: 0, y: 25, filter: "blur(15px)" },
                      visible: { 
                        opacity: 0.95, 
                        y: 0, 
                        filter: "blur(0px)", 
                        transition: { duration: 2.5, ease: [0.25, 1, 0.5, 1] } 
                      }
                    }}
                    className="font-serif text-[15px] sm:text-[17px] md:text-lg tracking-[0.25em] uppercase font-light text-center leading-relaxed text-[#EAD2B0] max-w-md"
                  >
                    Melainkan tentang bagaimana kami memilih untuk tetap bersama.
                  </motion.h2>
                </motion.div>
              )}
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* 8. BOTTOM PROGRESS TRACKER & SKIP ACTION */}
      <AnimatePresence>
        {hasStarted && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 1.0 }}
            className="w-full max-w-sm space-y-4 mb-16 relative z-20 px-4 flex flex-col items-center"
          >
            <div className="w-full space-y-1.5 opacity-60">
              <div className="flex justify-between items-center text-[8px] font-mono tracking-[0.25em] text-[#D8B87B]/80">
                <span>MEMPERKENALKAN</span>
                <span>{Math.min(100, Math.floor(progress))}%</span>
              </div>
              <div className="h-[1px] w-full bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-[#D8B87B]"
                  style={{ width: `${progress}%` }}
                  transition={{ duration: 0.1 }}
                />
              </div>
            </div>

            <button
              onClick={onComplete}
              className="px-6 py-2 rounded-full border border-[#D8B87B]/15 text-[#D8B87B]/70 font-mono text-[8.5px] uppercase tracking-[0.3em] bg-white/[0.02] hover:bg-[#D8B87B] hover:text-[#2D0A12] hover:border-transparent transition-all duration-500 focus:outline-none cursor-pointer hover:shadow-[0_0_15px_rgba(216,184,123,0.15)]"
            >
              Lewati Intro
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
