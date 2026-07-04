import { useEffect, useState } from "react";
import { motion } from "motion/react";

export default function Countdown() {
  const targetDate = new Date("2026-10-19T08:30:00+07:00").getTime();
  
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const calculateTime = () => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor(
        (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
      );
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  const timeBlocks = [
    { label: "Hari", value: timeLeft.days },
    { label: "Jam", value: timeLeft.hours },
    { label: "Menit", value: timeLeft.minutes },
    { label: "Detik", value: timeLeft.seconds },
  ];

  return (
    <section className="relative w-full py-12 px-6 bg-transparent flex flex-col items-center overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        className="luxury-premium-card w-full max-w-xl py-6 px-8 relative z-10 overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-4"
      >
        {/* Left Side Label */}
        <div className="text-center sm:text-left space-y-0.5">
          <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-burgundy font-bold block">
            MENGHITUNG HARI
          </span>
          <p className="font-serif text-sm text-royal-maroon font-bold tracking-wide">
            Save The Date
          </p>
        </div>

        {/* Sleek Horizontal Countdown Strip */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {timeBlocks.map((block, index) => (
            <div key={block.label} className="flex items-center">
              {/* Number and Label unit */}
              <div className="flex flex-col items-center min-w-[50px] sm:min-w-[60px]">
                <span className="font-serif text-2xl sm:text-3xl font-light tracking-wide text-royal-maroon">
                  {String(block.value).padStart(2, "0")}
                </span>
                <span className="font-sans text-[8px] uppercase tracking-[0.15em] text-deep-taupe/60 mt-0.5 font-semibold">
                  {block.label}
                </span>
              </div>

              {/* Champagne Gold line separator, except for the last element */}
              {index < timeBlocks.length - 1 && (
                <div className="h-6 w-[0.75px] bg-champagne-gold/35 mx-1 sm:mx-2" />
              )}
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}

