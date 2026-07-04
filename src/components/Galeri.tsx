import { motion } from "motion/react";
import { Sparkles, Quote } from "lucide-react";

export default function Galeri() {
  const blessings = [
    {
      title: "Rahmat Pernikahan",
      arabic: "بَارَكَ اللهُ لَكَ وَبَارَكَ عَلَيْكَ وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ",
      translation:
        "\"Semoga Allah memberikan berkah kepadamu, semoga Allah melimpahkan keberkahan atasmu, dan semoga Ia menghimpun kalian berdua dalam kebaikan.\"",
      source: "HR. Abu Dawud, Ahmad, dan Tirmidzi",
      badge: "Doa Rasulullah SAW"
    },
    {
      title: "Ikatan Suci (Ar-Rum 21)",
      arabic: "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُمْ مِنْ أَنْفُسِكُمْ أَزْوَاجًا لِتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُمْ مَوَدَّةً وَرَحْمَةً",
      translation:
        "\"Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu isteri-isteri dari jenismu sendiri, supaya kamu cenderung dan merasa tenteram kepadanya, dan dijadikan-Nya diantaramu rasa kasih dan sayang.\"",
      source: "Surah Ar-Rum Ayat 21",
      badge: "Kalam Ilahi"
    },
    {
      title: "Pilar Rumah Tangga",
      arabic: "اللَّهُمَّ اجْعَلْ هَذَا الْعَقْدَ عَقْدًا مُبَارَكًا مَعْصُوْمًا",
      translation:
        "\"Ya Allah, jadikanlah ikatan pernikahan ini ikatan yang penuh dengan berkah, yang terjaga dari keburukan, serta dipenuhi dengan kebahagiaan lahir dan batin.\"",
      source: "Doa Mempelai",
      badge: "Doa & Harapan"
    },
    {
      title: "Cinta Yang Abadi",
      arabic: null,
      translation:
        "\"Saling menjaga dalam ketaatan, melangkah bersama dengan penuh keikhlasan, saling melengkapi dalam setiap helaan nafas, hingga dipersatukan kembali di jannah-Nya.\"",
      source: "Kutipan Editorial",
      badge: "Untaian Hikmah"
    }
  ];

  return (
    <section className="relative w-full py-24 px-6 md:px-12 bg-transparent flex flex-col items-center overflow-hidden">
      {/* Header */}
      <div className="text-center max-w-lg mb-16 space-y-3 relative z-10">
        <span className="font-mono text-xs uppercase tracking-[0.3em] text-burgundy font-semibold block">
          DOA &amp; HARAPAN INDAH
        </span>
        <h2 className="font-serif text-3xl md:text-4xl text-royal-maroon font-bold tracking-wide">
          Wedding Blessings
        </h2>
        <div className="flex justify-center items-center gap-2 mt-2">
          <span className="h-[1px] w-8 bg-champagne-gold/60" />
          <Sparkles className="w-4 h-4 text-champagne-gold" />
          <span className="h-[1px] w-8 bg-champagne-gold/60" />
        </div>
      </div>

      {/* Blessings Grid (Premium Editorial Cards) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10 max-w-5xl w-full relative z-10">
        {blessings.map((blessing, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 1, delay: index * 0.15 }}
            className="luxury-premium-card relative flex flex-col justify-between p-8 md:p-10 overflow-hidden group"
          >
            {/* Elegant luxury arch background accent inside the card */}
            <div className="absolute top-0 right-0 w-24 h-24 border-r border-t border-champagne-gold/10 rounded-tr-2xl pointer-events-none group-hover:border-champagne-gold/30 transition-all duration-500" />
            <div className="absolute bottom-0 left-0 w-24 h-24 border-l border-b border-champagne-gold/10 rounded-bl-2xl pointer-events-none group-hover:border-champagne-gold/30 transition-all duration-500" />

            <div className="space-y-6">
              {/* Badge & Quote Icon */}
              <div className="flex justify-between items-center">
                <span className="px-3 py-1 rounded-full bg-royal-maroon/5 border border-royal-maroon/10 text-royal-maroon font-serif italic text-[10px] uppercase tracking-wider">
                  {blessing.badge}
                </span>
                <Quote className="w-5 h-5 text-champagne-gold/40" />
              </div>

              {/* Quranic Arabic typography if present */}
              {blessing.arabic && (
                <p className="font-serif text-xl md:text-2xl text-royal-maroon leading-loose text-right tracking-wide font-normal select-none pr-2">
                  {blessing.arabic}
                </p>
              )}

              {/* Translation Text */}
              <p className="font-serif italic text-sm text-deep-taupe/90 leading-relaxed text-center">
                {blessing.translation}
              </p>
            </div>

            {/* Author / Source */}
            <div className="mt-8 pt-4 border-t border-champagne-gold/10 flex justify-between items-center">
              <span className="font-sans text-[10px] uppercase tracking-widest text-deep-taupe/50">
                SUMBER DATA
              </span>
              <span className="font-serif text-xs font-semibold text-royal-maroon">
                {blessing.source}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
