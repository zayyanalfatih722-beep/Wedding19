import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, ChevronRight, Heart, Sparkles } from "lucide-react";

export default function KisahCinta() {
  const [activeIndex, setActiveIndex] = useState(0);

  const stories = [
    {
      title: "Awal Pertemuan",
      story: "Di antara jutaan langkah yang ada di dunia, Allah mempertemukan kami pada waktu yang telah Dia tetapkan. Dari sebuah pertemuan sederhana, tumbuh sebuah harapan yang perlahan berubah menjadi cinta."
    },
    {
      title: "Belajar Mencintai",
      story: "Cinta bukan tentang menemukan seseorang yang sempurna, melainkan memilih untuk tetap bersama dalam setiap keadaan. Dari setiap tawa, doa, dan ujian, kami belajar untuk saling menerima dan menguatkan."
    },
    {
      title: "Menuju Satu Janji",
      story: "Dengan restu kedua orang tua serta doa keluarga dan sahabat, kami memutuskan melangkah menuju ikatan suci. Sebuah janji yang akan kami jaga dengan cinta, kesetiaan, dan kepercayaan."
    },
    {
      title: "Awal Selamanya",
      story: "Hari ini bukanlah akhir dari perjalanan, melainkan awal dari kehidupan baru yang akan kami jalani bersama. Semoga Allah SWT senantiasa melimpahkan keberkahan dalam setiap langkah kami."
    }
  ];

  const handleNext = () => {
    setActiveIndex((prev) => (prev === stories.length - 1 ? 0 : prev + 1));
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? stories.length - 1 : prev - 1));
  };

  return (
    <section className="relative w-full py-24 px-6 md:px-12 bg-transparent flex flex-col items-center overflow-hidden">
      {/* Title Header */}
      <div className="text-center max-w-lg mb-16 space-y-3 relative z-10">
        <span className="font-mono text-xs uppercase tracking-[0.3em] text-burgundy font-semibold block">
          KISAH CINTA KAMI
        </span>
        <h2 className="font-serif text-3xl md:text-4xl text-royal-maroon font-bold tracking-wide">
          Our Love Story
        </h2>
        <div className="flex justify-center items-center gap-2">
          <div className="h-[1px] w-8 bg-champagne-gold" />
          <Heart className="w-4 h-4 text-burgundy fill-current" />
          <div className="h-[1px] w-8 bg-champagne-gold" />
        </div>
      </div>

      {/* Carousel Core Slider */}
      <div className="relative w-full max-w-2xl min-h-[300px] flex items-center justify-center z-10 px-4 md:px-10">
        
        {/* Navigation Arrow Left */}
        <button
          onClick={handlePrev}
          className="absolute left-0 z-20 p-3 rounded-full bg-pearl-white/80 border border-champagne-gold/30 text-royal-maroon hover:bg-royal-maroon hover:text-pearl-white transition-all duration-300 shadow-md focus:outline-none cursor-pointer"
          aria-label="Previous Slide"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Carousel Content Card Container with Premium Glassmorphism */}
        <div className="w-full overflow-hidden min-h-[250px] flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeIndex}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.6, ease: "easeInOut" }}
              className="luxury-premium-card w-full p-8 md:p-12 relative text-center flex flex-col justify-between"
            >
              <div className="absolute top-4 right-6 text-champagne-gold/30">
                <Sparkles className="w-10 h-10" />
              </div>

              <div className="space-y-6">
                <span className="font-mono text-[10px] uppercase tracking-[0.4em] text-burgundy font-bold block">
                  CHAPTER 0{activeIndex + 1}
                </span>
                
                <h3 className="font-serif text-2xl text-royal-maroon font-bold tracking-wide">
                  {stories[activeIndex].title}
                </h3>

                <p className="font-serif text-base md:text-lg italic text-deep-taupe/80 leading-relaxed max-w-lg mx-auto">
                  "{stories[activeIndex].story}"
                </p>
              </div>

              {/* Card Bottom Accent */}
              <div className="mt-8 flex justify-center text-champagne-gold/60">
                <div className="h-[1px] w-24 bg-gradient-to-r from-transparent via-champagne-gold to-transparent" />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation Arrow Right */}
        <button
          onClick={handleNext}
          className="absolute right-0 z-20 p-3 rounded-full bg-pearl-white/80 border border-champagne-gold/30 text-royal-maroon hover:bg-royal-maroon hover:text-pearl-white transition-all duration-300 shadow-md focus:outline-none cursor-pointer"
          aria-label="Next Slide"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

      </div>

      {/* Pagination Dot Indicator */}
      <div className="flex gap-2.5 mt-8 z-10">
        {stories.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setActiveIndex(idx)}
            className={`h-2.5 rounded-full transition-all duration-500 cursor-pointer ${
              idx === activeIndex
                ? "w-8 bg-royal-maroon"
                : "w-2.5 bg-royal-maroon/20 hover:bg-royal-maroon/40"
            }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>

    </section>
  );
}
