import { motion } from "motion/react";
import { Heart } from "lucide-react";

export default function Ayat() {
  return (
    <section className="relative w-full py-20 px-6 md:px-12 bg-transparent flex justify-center items-center overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        className="luxury-premium-card w-full max-w-3xl p-8 md:p-12 text-center relative space-y-8"
      >
        {/* Subtle top divider icon */}
        <div className="flex justify-center items-center gap-3 text-champagne-gold mb-2">
          <div className="h-[1px] w-12 bg-champagne-gold/50" />
          <Heart className="w-5 h-5 text-burgundy fill-current" />
          <div className="h-[1px] w-12 bg-champagne-gold/50" />
        </div>

        {/* Beautiful Arabic typography */}
        <div className="space-y-4">
          <p className="font-serif text-2xl md:text-3xl text-royal-maroon font-semibold tracking-wide leading-loose dir-rtl select-none">
            وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً ۚ إِنَّ فِي ذَٰلِكَ لَآيَاتٍ لِّقَوْمٍ يَتَفَكَّرُونَ
          </p>
        </div>

        {/* Latin Transliteration */}
        <p className="font-serif italic text-sm text-deep-taupe/80 max-w-2xl mx-auto leading-relaxed border-t border-champagne-gold/20 pt-6">
          "Wa min āyātihī an khalaqa lakum min anfusikum azwājal litaskunū ilaihā wa ja'ala bainakum mawaddataw wa rahmah, inna fī żālika la'āyātil liqaumiy yatafakkarūn."
        </p>

        {/* Translation */}
        <div className="space-y-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-burgundy font-semibold block">
            QS AR-RUM AYAT 21
          </span>
          <p className="font-sans text-xs md:text-sm text-deep-taupe/70 leading-relaxed max-w-2xl mx-auto">
            "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu isteri-isteri dari jenismu sendiri, supaya kamu cenderung dan merasa tenteram kepadanya, dan dijadikan-Nya diantaramu rasa kasih dan sayang. Sesungguhnya pada yang demikian itu benar-benar terdapat tanda-tanda bagi kaum yang berfikir."
          </p>
        </div>
      </motion.div>
    </section>
  );
}
