// Refresh GitHub Sync state - Update force change detection
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import OpeningCinematic from "./components/OpeningCinematic";
import Hero from "./components/Hero";
import AudioPlayer from "./components/AudioPlayer";
import FloatingPetals from "./components/FloatingPetals";
import Bokeh from "./components/Bokeh";
import Ayat from "./components/Ayat";
import Mempelai from "./components/Mempelai";
import Countdown from "./components/Countdown";
import Acara from "./components/Acara";
import KisahCinta from "./components/KisahCinta";
import Galeri from "./components/Galeri";
import Gift from "./components/Gift";
import RsvpUcapan from "./components/RsvpUcapan";
import Penutup from "./components/Penutup";
import Footer from "./components/Footer";
import AdminPanel from "./components/AdminPanel";
import { doc, getDoc } from "firebase/firestore";
import { db } from "./firebase";

export default function App() {
  const [currentPath, setCurrentPath] = useState(
    typeof window !== "undefined" ? window.location.pathname : "/"
  );
  const [currentHash, setCurrentHash] = useState(
    typeof window !== "undefined" ? window.location.hash : ""
  );
  const [currentSearch, setCurrentSearch] = useState(
    typeof window !== "undefined" ? window.location.search : ""
  );
  
  const [showCinematic, setShowCinematic] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [playRequested, setPlayRequested] = useState(false);
  
  const invitationRef = useRef<HTMLDivElement | null>(null);

  // Theme Customization settings
  const [enablePetals, setEnablePetals] = useState(true);
  const [enableBokeh, setEnableBokeh] = useState(true);

  useEffect(() => {
    // 1. Instant fallback loading from local storage
    const localPetals = localStorage.getItem("zcc_theme_petals");
    const localBokeh = localStorage.getItem("zcc_theme_bokeh");
    if (localPetals !== null) setEnablePetals(localPetals === "true");
    if (localBokeh !== null) setEnableBokeh(localBokeh === "true");

    // 2. Load live data from Firestore database
    const fetchThemeSettings = async () => {
      try {
        const snap = await getDoc(doc(db, "settings", "theme"));
        if (snap.exists()) {
          const themeData = snap.data();
          if (themeData) {
            if (typeof themeData.enablePetals === "boolean") {
              setEnablePetals(themeData.enablePetals);
              localStorage.setItem("zcc_theme_petals", String(themeData.enablePetals));
            }
            if (typeof themeData.enableBokeh === "boolean") {
              setEnableBokeh(themeData.enableBokeh);
              localStorage.setItem("zcc_theme_bokeh", String(themeData.enableBokeh));
            }
          }
        }
      } catch (err) {
        console.warn("Failed to load theme settings in App.tsx:", err);
      }
    };

    fetchThemeSettings();

    // 3. Dynamic listener to instantly sync with Admin Panel toggles
    const handleThemeUpdateEvent = () => {
      const livePetals = localStorage.getItem("zcc_theme_petals");
      const liveBokeh = localStorage.getItem("zcc_theme_bokeh");
      if (livePetals !== null) setEnablePetals(livePetals === "true");
      if (liveBokeh !== null) setEnableBokeh(liveBokeh === "true");
    };

    window.addEventListener("zcc-theme-updated", handleThemeUpdateEvent);
    return () => window.removeEventListener("zcc-theme-updated", handleThemeUpdateEvent);
  }, []);

  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
      setCurrentHash(window.location.hash);
      setCurrentSearch(window.location.search);
    };
    
    window.addEventListener("popstate", handleLocationChange);
    window.addEventListener("hashchange", handleLocationChange);
    
    // Check initially
    handleLocationChange();

    return () => {
      window.removeEventListener("popstate", handleLocationChange);
      window.removeEventListener("hashchange", handleLocationChange);
    };
  }, []);

  const queryParams = new URLSearchParams(currentSearch);
  const isAdmin = 
    currentPath === "/admin" || 
    currentPath.startsWith("/admin/") || 
    currentHash === "#admin" || 
    currentHash.startsWith("#admin/") || 
    queryParams.get("page") === "admin" || 
    queryParams.get("admin") === "true";

  // Handle cinematic completion: transition directly and smoothly to unlocked main Hero page
  const handleCinematicComplete = () => {
    setIsTransitioning(true);
    
    // Smooth delay to allow transition overlay to mount before swapping views
    setTimeout(() => {
      setShowCinematic(false);
      setIsOpen(true);
    }, 450);

    // Fade out and disable the transition overlay
    setTimeout(() => {
      setIsTransitioning(false);
    }, 1300);
  };

  // Body overflow locking: lock whenever main content is not unlocked yet
  useEffect(() => {
    if (isAdmin) {
      document.body.style.overflow = "unset";
      return;
    }
    if (!isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen, isAdmin]);

  if (isAdmin) {
    return <AdminPanel />;
  }

  return (
    <div className="relative w-full min-h-screen selection:bg-royal-maroon selection:text-champagne-gold overflow-x-hidden">
      
      {/* 1. Background Music floating controller - always mounted for continuous playback */}
      <AudioPlayer playRequested={playRequested} />

      {/* 2. Cinematic Opening Overlay (13.5 Seconds with integrated Start Gate) */}
      <AnimatePresence>
        {showCinematic && (
          <motion.div
            key="cinematic"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="fixed inset-0 z-50"
          >
            <OpeningCinematic 
              onComplete={handleCinematicComplete} 
              onStartMusic={() => setPlayRequested(true)} 
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. Main Site Structure (revealed and unlocked after cinematic) */}
      {isOpen && (
        <div 
          className="relative w-full min-h-screen transition-colors duration-1000"
          style={{
            backgroundColor: "#FAF9F6", // Warm Ivory / Soft White
            backgroundImage: `
              radial-gradient(circle at center, rgba(255, 255, 255, 0.95) 0%, rgba(250, 249, 246, 0.2) 80%),
              linear-gradient(90deg, rgba(122, 31, 54, 0.003) 1px, transparent 1px),
              linear-gradient(0deg, rgba(122, 31, 54, 0.003) 1px, transparent 1px)
            `,
            backgroundSize: "100% 100%, 4px 4px, 4px 4px"
          }}
        >
          
          {/* Subtle champagne glow in the center */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(216,184,123,0.06)_0%,_transparent_75%)] pointer-events-none" />

          {/* Floral Watercolors in Corners of the Website Background */}
          {/* Top-left floral watercolor */}
          <div className="absolute top-0 left-0 w-64 h-64 md:w-96 md:h-96 opacity-[0.04] pointer-events-none mix-blend-multiply select-none">
            <svg className="w-full h-full text-champagne-gold" viewBox="0 0 200 200" fill="none">
              <path d="M0 0 Q60 20 80 80 T160 160 T200 200" stroke="currentColor" strokeWidth="0.5" />
              <path d="M0 0 Q20 60 80 80 T160 160" stroke="currentColor" strokeWidth="0.5" />
              <circle cx="40" cy="80" r="15" fill="currentColor" className="opacity-10" />
              <circle cx="100" cy="50" r="25" fill="currentColor" className="opacity-10" />
              <circle cx="70" cy="140" r="20" fill="currentColor" className="opacity-10" />
            </svg>
          </div>
          {/* Bottom-right floral watercolor */}
          <div className="absolute bottom-0 right-0 w-64 h-64 md:w-96 md:h-96 opacity-[0.04] pointer-events-none mix-blend-multiply select-none">
            <svg className="w-full h-full text-champagne-gold" viewBox="0 0 200 200" fill="none">
              <path d="M200 200 Q140 180 120 120 T40 40 T0 0" stroke="currentColor" strokeWidth="0.5" />
              <circle cx="160" cy="120" r="15" fill="currentColor" className="opacity-10" />
              <circle cx="100" cy="150" r="25" fill="currentColor" className="opacity-10" />
              <circle cx="130" cy="60" r="20" fill="currentColor" className="opacity-10" />
            </svg>
          </div>

          {/* Soft Light Rays */}
          <div className="absolute top-1/3 left-1/4 w-[500px] h-[500px] rounded-full bg-[radial-gradient(circle_at_center,_rgba(217,183,197,0.08)_0%,_rgba(255,253,251,0)_70%)] filter blur-3xl pointer-events-none" />
          <div className="absolute bottom-1/3 right-1/4 w-[600px] h-[600px] rounded-full bg-[radial-gradient(circle_at_center,_rgba(216,185,140,0.08)_0%,_rgba(255,253,251,0)_70%)] filter blur-3xl pointer-events-none" />

          {/* Main Unlocked Content */}
          <AnimatePresence>
            {isOpen && (
              <motion.div
                ref={invitationRef}
                initial={{ opacity: 0, filter: "blur(12px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                className="relative w-full z-10"
              >
                {/* 4 Soft Bokeh Background Ornaments */}
                {enableBokeh && <Bokeh />}

                {/* 8 Floating Petals Overlay */}
                {enablePetals && <FloatingPetals />}

                {/* Hero Section displayed beautifully as the header page (without Button, allowing instant scroll) */}
                <Hero onOpen={() => {}} isOpen={true} />

                {/* Ayat Section */}
                <Ayat />

                {/* Mempelai Profiles */}
                <Mempelai />

                {/* Event Countdown */}
                <Countdown />

                {/* Akad & Resepsi Cards */}
                <Acara />

                {/* Love Story Carousel */}
                <KisahCinta />

                {/* Masonry Gallery with lightbox */}
                <Galeri />

                {/* Digital Gift Transfer Cards */}
                <Gift />

                {/* RSVP Form and Real-time Guest Wishes */}
                <RsvpUcapan />

                {/* Closing Message */}
                <Penutup />

                {/* Signature Minimalist Footer */}
                <Footer />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* 5. Luxury Cinematic Transition Overlay (Fade + Blur + Light Sweep) */}
      <AnimatePresence>
        {isTransitioning && (
          <motion.div
            key="transition-screen"
            initial={{ opacity: 0, filter: "blur(20px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, filter: "blur(20px)" }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center bg-[#160408] overflow-hidden"
          >
            {/* Soft Wine Gradient Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#2D0A12] via-[#1A0307] to-[#0A0002]" />
            
            {/* Gold Light Sweep */}
            <motion.div
              initial={{ x: "-150%" }}
              animate={{ x: "150%" }}
              transition={{ duration: 1.2, ease: "easeInOut" }}
              className="absolute inset-0 bg-gradient-to-r from-transparent via-[#EAD2B0]/25 to-transparent skew-x-12 pointer-events-none"
            />

            {/* Glowing Champagne Gold Text */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: [0, 0.9, 0], scale: [0.95, 1.02, 1.05] }}
              transition={{ duration: 1.2, ease: "easeInOut" }}
              className="relative z-10 flex flex-col items-center justify-center text-center px-4"
            >
              <span className="font-serif italic text-xl md:text-2xl text-[#EAD2B0] tracking-[0.25em] uppercase">
                Asri & Rizki
              </span>
              <div className="h-[0.5px] w-12 bg-[#EAD2B0]/30 mt-3" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
