import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Copy, Check, Gift as GiftIcon, Heart, Sparkles } from "lucide-react";

export default function Gift() {
  const [copied, setCopied] = useState(false);
  const accountNo = "1148778791";
  const accountName = "Asri Mauliyana";

  const handleCopy = () => {
    const textToCopy = "1148778791";
    
    try {
      if (navigator && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard.writeText(textToCopy)
          .then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
          })
          .catch((err) => {
            console.warn("Clipboard API failed, using fallback: ", err);
            runFallbackCopy(textToCopy);
          });
      } else {
        runFallbackCopy(textToCopy);
      }
    } catch (err) {
      console.warn("Clipboard API crashed, using fallback: ", err);
      runFallbackCopy(textToCopy);
    }
  };

  const runFallbackCopy = (text: string) => {
    try {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "absolute";
      textArea.style.left = "-9999px";
      textArea.style.top = "0";
      textArea.setAttribute("readonly", "");
      document.body.appendChild(textArea);
      textArea.select();
      
      const successful = document.execCommand("copy");
      document.body.removeChild(textArea);
      
      if (successful) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } else {
        console.warn("Fallback copy unsuccessful");
      }
    } catch (err) {
      console.warn("Fallback copy crashed: ", err);
    }
  };

  return (
    <section className="relative w-full py-24 px-6 md:px-12 bg-transparent flex flex-col items-center overflow-hidden">
      
      {/* Outer Premium Floating Card */}
      <div className="luxury-premium-card w-full max-w-2xl p-8 md:p-12 relative z-10 flex flex-col items-center">
        
        {/* Header */}
        <div className="text-center max-w-lg mb-10 space-y-3">
          <span className="font-mono text-xs uppercase tracking-[0.3em] text-burgundy font-semibold block">
            WEDDING GIFT
          </span>
          <h2 className="font-serif text-2xl md:text-3xl text-royal-maroon font-bold tracking-wide">
            Kirim Kado / Amplop Digital
          </h2>
          <div className="flex justify-center items-center gap-2">
            <div className="h-[1px] w-8 bg-champagne-gold" />
            <GiftIcon className="w-4 h-4 text-burgundy" />
            <div className="h-[1px] w-8 bg-champagne-gold" />
          </div>
          <p className="font-serif text-xs md:text-sm italic text-deep-taupe/70 leading-relaxed pt-2">
            Doa restu Anda adalah karunia terindah bagi kami. Namun apabila Anda ingin memberikan tanda kasih berupa kado atau amplop digital, Anda dapat menyalurkannya melalui:
          </p>
        </div>

        {/* Premium Bank Card Frame */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="relative z-10 w-full max-w-[310px] sm:max-w-[340px] bg-white/95 text-deep-taupe rounded-2xl p-5 sm:p-6 shadow-md border border-champagne-gold/35 overflow-hidden"
        >
          {/* Background abstract overlay inside card */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-champagne-gold/10 via-transparent to-transparent pointer-events-none" />
          <div className="absolute top-2 right-4 text-champagne-gold/5">
            <Sparkles className="w-16 h-16" />
          </div>

          {/* Card Content Header */}
          <div className="flex justify-between items-start mb-6">
            <div>
              <span className="font-serif italic text-burgundy text-base font-semibold block">
                ZCC Signature Card
              </span>
              <p className="font-mono text-[8px] tracking-widest text-deep-taupe/60 uppercase">Digital Amplop Wedding</p>
            </div>
            <div className="px-2.5 py-1 rounded bg-royal-maroon/5 border border-royal-maroon/10">
              <span className="font-serif font-bold text-[10px] tracking-wider text-royal-maroon block">BSI</span>
            </div>
          </div>

          {/* Card Account Information */}
          <div className="space-y-4">
            <div className="space-y-0.5">
              <span className="font-mono text-[9px] uppercase tracking-widest text-deep-taupe/60 block">Nomor Rekening</span>
              <h3 className="font-mono text-lg sm:text-xl font-bold tracking-[0.08em] text-royal-maroon">
                {accountNo}
              </h3>
            </div>

            <div className="space-y-0.5">
              <span className="font-mono text-[9px] uppercase tracking-widest text-deep-taupe/60 block">Atas Nama Penerima</span>
              <p className="font-serif text-sm sm:text-base font-bold tracking-wide uppercase text-royal-maroon">
                {accountName}
              </p>
            </div>
          </div>

          {/* Action button in card */}
          <div className="mt-5 pt-4 border-t border-champagne-gold/20 flex justify-end">
            <button
              onClick={handleCopy}
              className="px-4 py-2 rounded-full bg-royal-maroon text-white font-serif text-[10px] font-bold tracking-wider uppercase shadow-sm hover:bg-burgundy active:scale-[0.98] transition-all duration-300 flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300 animate-pulse" />
                  REKENING DISALIN
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-white" />
                  SALIN REKENING
                </>
              )}
            </button>
          </div>
        </motion.div>

      </div>

      {/* Copy Toast Notification Alert - Super clean, high compatibility CSS-transition style */}
      <div 
        className={`fixed bottom-10 left-1/2 -translate-x-1/2 z-50 bg-[#7A1F36] px-6 py-3.5 rounded-full flex items-center gap-3 shadow-2xl border border-[#D8B98C]/30 text-white pointer-events-none transition-all duration-300 transform ${
          copied ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-4 scale-95"
        }`}
      >
        <Check className="w-4 h-4 text-[#D8B98C]" />
        <span className="font-serif text-xs tracking-wider uppercase font-semibold text-[#D8B98C]">
          Nomor Rekening Berhasil Disalin!
        </span>
      </div>
    </section>
  );
}
