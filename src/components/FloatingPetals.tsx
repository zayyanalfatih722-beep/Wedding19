import { motion } from "motion/react";

export default function FloatingPetals() {
  // Let's configure exactly 8 beautiful floating petals with different sizes, colors, and delay timings
  // Configured exactly 4 soft floating petals drifting down the sides to keep the center clean
  const petals = [
    { id: 1, size: 12, left: "5%", delay: 0, duration: 22, rotate: 45 },
    { id: 2, size: 14, left: "85%", delay: 4, duration: 24, rotate: 15 },
    { id: 3, size: 10, left: "12%", delay: 2, duration: 26, rotate: 80 },
    { id: 4, size: 15, left: "92%", delay: 6, duration: 28, rotate: -30 },
  ];

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-25">
      {petals.map((petal) => (
        <motion.div
          key={petal.id}
          className="absolute rounded-full"
          style={{
            left: petal.left,
            width: petal.size,
            height: petal.size + 4,
            background: "linear-gradient(135deg, #D9B7C5 0%, #8F2942 100%)",
            opacity: 0.7,
            borderRadius: "60% 40% 60% 40%",
          }}
          initial={{ y: -50, x: 0, rotate: petal.rotate, opacity: 0 }}
          animate={{
            y: "110vh",
            x: [0, 40, -40, 20],
            rotate: [petal.rotate, petal.rotate + 180, petal.rotate + 360],
            opacity: [0, 0.7, 0.5, 0],
          }}
          transition={{
            duration: petal.duration,
            repeat: Infinity,
            delay: petal.delay,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
}
