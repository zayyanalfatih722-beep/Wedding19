import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Calendar, ChevronDown } from "lucide-react";

interface HeroProps {
  onOpen: () => void;
  isOpen: boolean;
}

// Organic petal path SVG for realistic cherry-blossom style flower petals
const PetalSVG = () => (
  <svg viewBox="0 0 30 30" className="w-full h-full fill-[#F5E1E6] stroke-[#F2D1D9]/40 stroke-[0.3]">
    <path d="M15 0 C22 10 30 18 25 25 C20 30 10 30 5 25 C0 18 8 10 15 0 Z" />
  </svg>
);

// High-fidelity thin Gold ornament divider
const ThinGoldOrnament = () => (
  <div className="w-40 h-3 flex items-center justify-center text-[#D8B87B]/60 my-1 select-none">
    <svg viewBox="0 0 100 10" className="w-full h-full fill-none stroke-current stroke-[0.5]">
      <path d="M 0 5 H 42 L 46 2 L 50 5 L 54 8 L 58 5 H 100" />
      <circle cx="50" cy="5" r="1.2" className="fill-[#D8B87B]" />
    </svg>
  </div>
);

// Drifting petals configurations (few items, moving slowly to avoid clutter)
const DRIFT_PETALS = [
  { id: 1, x: "8%", size: 15, delay: 0, duration: 18, rotate: 45 },
  { id: 2, x: "28%", size: 11, delay: 4, duration: 22, rotate: -20 },
  { id: 3, x: "55%", size: 17, delay: 1.5, duration: 25, rotate: 90 },
  { id: 4, x: "82%", size: 13, delay: 5, duration: 20, rotate: 15 },
  { id: 5, x: "42%", size: 14, delay: 8, duration: 24, rotate: -60 },
  { id: 6, x: "72%", size: 10, delay: 3.5, duration: 19, rotate: 110 }
];

export default function Hero({ onOpen, isOpen }: HeroProps) {
  const [scrollY, setScrollY] = useState(0);

  // Parallax scroll event listener
  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Compute smooth parallax translate offsets and fades
  const parallaxY = scrollY * 0.16;
  const fadeOpacity = Math.max(0, 1 - scrollY / 650);

  return (
    <div 
      className="w-full min-h-[100svh] h-[100svh] flex items-center justify-center p-3 sm:p-6 overflow-hidden relative select-none"
      style={{
        backgroundColor: "#FAF9F6", // Warm Ivory / Soft Cream
        backgroundImage: `
          radial-gradient(circle at center, rgba(255, 255, 255, 0.95) 0%, rgba(250, 249, 246, 0.2) 80%),
          linear-gradient(to right, rgba(122,31,54,0.012) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(122,31,54,0.012) 1px, transparent 1px),
          linear-gradient(45deg, rgba(216,184,123,0.006) 1px, transparent 1px),
          linear-gradient(-45deg, rgba(216,184,123,0.006) 1px, transparent 1px)
        `,
        backgroundSize: "100% 100%, 12px 12px, 12px 12px, 24px 24px, 24px 24px"
      }}
    >
      {/* Injecting CSS Keyframes directly for fine Champagne Gold Shimmer and animations */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes champagneShimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        .champagne-shimmer-luxury {
          background: linear-gradient(
            to right,
            #5F0F23 0%,
            #5F0F23 38%,
            #D8B87B 50%,
            #5F0F23 62%,
            #5F0F23 100%
          );
          background-size: 200% auto;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: champagneShimmer 7s infinite linear;
        }
      `}} />

      {/* Floating Soft Pink Petals (Limited quantity, drifting beautifully) */}
      {DRIFT_PETALS.map((petal) => (
        <motion.div
          key={petal.id}
          initial={{ x: petal.x, y: "-10%", rotate: petal.rotate, opacity: 0 }}
          animate={{
            y: "110svh",
            x: [`calc(${petal.x} - 25px)`, `calc(${petal.x} + 45px)`, `calc(${petal.x} - 15px)`],
            rotate: [petal.rotate, petal.rotate + 180, petal.rotate + 360],
            opacity: [0, 0.75, 0.75, 0]
          }}
          transition={{
            duration: petal.duration,
            repeat: Infinity,
            delay: petal.delay,
            ease: "linear"
          }}
          style={{ position: "absolute", width: petal.size, height: petal.size }}
          className="pointer-events-none z-30"
        >
          <PetalSVG />
        </motion.div>
      ))}

      {/* 1. BACKGROUND FADE IN FOR THE MAIN CARD */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
        style={{
          transform: `translateY(${parallaxY}px)`,
          opacity: fadeOpacity,
          backgroundColor: "#FAF1F2", // Soft Cream with Mauve/Pink-tint
          backgroundImage: `
            linear-gradient(to right, rgba(122,31,54,0.015) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(122,31,54,0.015) 1px, transparent 1px)
          `,
          backgroundSize: "10px 10px",
          boxShadow: `
            inset 0 0 35px rgba(122, 31, 54, 0.035),
            inset 0 2px 12px rgba(122, 31, 54, 0.01),
            0 30px 70px -15px rgba(122, 31, 54, 0.08),
            0 0 30px rgba(216, 184, 123, 0.15)
          `
        }}
        className="w-[93%] sm:w-full max-w-[415px] h-[91svh] sm:h-[810px] rounded-[24px] border border-[#D8B87B]/30 relative flex flex-col justify-between items-center p-6 sm:p-8 overflow-hidden z-20"
      >
        {/* Soft champagne spotlight centered behind the names */}
        <div 
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            background: "radial-gradient(circle at center, rgba(216, 184, 123, 0.08) 0%, rgba(250, 241, 242, 0) 70%)"
          }}
        />

        {/* Outer classic elegant margin line */}
        <div className="absolute inset-3 sm:inset-4.5 rounded-[18px] border border-[#D8B87B]/15 pointer-events-none z-10" />

        {/* Top spacing */}
        <div className="h-4" />

        {/* COMPREHENSIVE SEQUENTIAL LAYOUT (ALL ELEMENTS CENTERED) */}
        <div className="w-full flex-1 flex flex-col justify-center items-center text-center space-y-6 z-10">
          
          {/* A. "THE WEDDING OF" */}
          <motion.span
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 0.85, y: 0 }}
            transition={{ duration: 1.1, delay: 0.3 }}
            className="font-serif text-[10px] sm:text-[11px] uppercase tracking-[0.45em] text-[#5F0F23] font-semibold"
          >
            THE WEDDING OF
          </motion.span>

          {/* B. UPPER THIN GOLD ORNAMENT */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, delay: 0.5 }}
          >
            <ThinGoldOrnament />
          </motion.div>

          {/* C. ASRI MAULIYANA */}
          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.4, delay: 0.8, ease: "easeOut" }}
            className="font-serif font-light tracking-[0.14em] leading-tight champagne-shimmer-luxury select-none uppercase w-full"
            style={{ 
              fontSize: "clamp(22px, 5.8vw, 30px)",
              fontFamily: "'Playfair Display', 'Cormorant Garamond', Georgia, serif"
            }}
          >
            ASRI MAULIYANA
          </motion.h1>

          {/* D. "&" SYMBOL */}
          <motion.p
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, delay: 1.1 }}
            className="font-serif text-xl sm:text-2xl text-[#D8B87B] italic font-light my-0 leading-none select-none"
            style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif" }}
          >
            &
          </motion.p>

          {/* E. RIZKI BALIA */}
          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.4, delay: 1.4, ease: "easeOut" }}
            className="font-serif font-light tracking-[0.14em] leading-tight champagne-shimmer-luxury select-none uppercase w-full"
            style={{ 
              fontSize: "clamp(22px, 5.8vw, 30px)",
              fontFamily: "'Playfair Display', 'Cormorant Garamond', Georgia, serif"
            }}
          >
            RIZKI BALIA
          </motion.h1>

          {/* F. LOWER THIN GOLD ORNAMENT */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, delay: 1.7 }}
          >
            <ThinGoldOrnament />
          </motion.div>

          {/* G. SAVE THE DATE & 19 OKTOBER 2026 */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 2.0 }}
            className="flex flex-col items-center space-y-1.5"
          >
            <span className="font-serif tracking-[0.25em] text-[10px] font-bold uppercase text-[#5F0F23]/60">
              SAVE THE DATE
            </span>
            <div className="inline-flex items-center gap-1.5 text-[#5F0F23]">
              <Calendar className="w-3.5 h-3.5 text-[#D8B87B]" />
              <span className="font-serif text-[12.5px] sm:text-[13px] font-semibold tracking-wider uppercase">
                19 Oktober 2026
              </span>
            </div>
          </motion.div>

        </div>

        {/* H. SCROLL DOWN GUIDE (APPEARS LAST) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 2.5 }}
          className="w-full flex flex-col items-center pb-2 z-10"
        >
          <div 
            onClick={() => {
              window.scrollTo({
                top: window.innerHeight,
                behavior: "smooth"
              });
            }}
            className="flex flex-col items-center gap-1 cursor-pointer group"
          >
            <span className="font-serif text-[9px] tracking-[0.3em] text-[#5F0F23]/60 uppercase group-hover:text-[#5F0F23] transition-colors duration-300">
              SCROLL KE BAWAH
            </span>
            <motion.div
              animate={{ y: [0, 4, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            >
              <ChevronDown className="w-4 h-4 text-[#7A1F36]/80 group-hover:text-[#7A1F36] transition-colors duration-300" />
            </motion.div>
          </div>
        </motion.div>

      </motion.div>
    </div>
  );
}
