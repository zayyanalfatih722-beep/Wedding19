import { motion } from "motion/react";

export default function Bokeh() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Bokeh 1: Soft Blush Pink Blob Top-Left */}
      <motion.div
        className="absolute w-[350px] h-[350px] md:w-[600px] md:h-[600px] rounded-full filter blur-[100px] opacity-[0.25]"
        style={{ background: "#F5E7EC", top: "-10%", left: "-10%" }}
        animate={{
          x: [0, 50, -30, 0],
          y: [0, -40, 40, 0],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Bokeh 2: Warm Golden Amber Blob Bottom-Right */}
      <motion.div
        className="absolute w-[400px] h-[400px] md:w-[700px] md:h-[700px] rounded-full filter blur-[120px] opacity-[0.18]"
        style={{ background: "#D8B98C", bottom: "10%", right: "-15%" }}
        animate={{
          x: [0, -60, 40, 0],
          y: [0, 50, -50, 0],
        }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Bokeh 3: Deep Royal Maroon Ambient Center */}
      <motion.div
        className="absolute w-[300px] h-[300px] md:w-[500px] md:h-[500px] rounded-full filter blur-[130px] opacity-[0.08]"
        style={{ background: "#7A1F36", top: "40%", left: "30%" }}
        animate={{
          scale: [1, 1.2, 0.9, 1],
          opacity: [0.06, 0.1, 0.05, 0.06],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Bokeh 4: Dusty Rose Golden Hour Ray Overlay */}
      <motion.div
        className="absolute w-[380px] h-[380px] md:w-[650px] md:h-[650px] rounded-full filter blur-[110px] opacity-[0.15]"
        style={{ background: "#D9B7C5", bottom: "-5%", left: "-10%" }}
        animate={{
          x: [0, 40, -30, 0],
          y: [0, 30, -30, 0],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
    </div>
  );
}
