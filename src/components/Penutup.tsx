import { motion } from "motion/react";
import { Sparkles } from "lucide-react";

export default function Penutup() {
  return (
    <section className="relative w-full py-24 px-6 md:px-12 bg-transparent flex flex-col items-center overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        className="luxury-premium-card w-full max-w-2xl p-8 md:p-12 text-center space-y-8 relative z-10"
      >
        {/* Message Content */}
        <p className="font-serif text-base md:text-lg italic text-deep-taupe/85 leading-relaxed max-w-xl mx-auto">
          "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir serta memberikan doa dan restu kepada kami."
        </p>

        <p className="font-serif text-sm text-deep-taupe/70 max-w-md mx-auto leading-relaxed">
          Atas kehadiran dan doa restunya kami ucapkan terima kasih.
        </p>

        <h3 className="font-serif text-base md:text-lg text-royal-maroon font-bold tracking-wider pt-2">
          Wassalamu'alaikum Warahmatullahi Wabarakatuh.
        </h3>

        {/* Signature and Names */}
        <div className="space-y-4 pt-6">
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-burgundy font-semibold block">
            Kami Yang Berbahagia
          </span>
          
          <div className="space-y-1">
            <h2 className="font-serif text-3xl md:text-4xl text-royal-maroon font-extrabold tracking-wide">
              Asri &amp; Rizki
            </h2>
            <p className="text-xs font-mono text-champagne-gold tracking-widest uppercase">BESERTA KELUARGA BESAR</p>
          </div>
        </div>

      </motion.div>
    </section>
  );
}
