import React from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

export const ScrollProgressRail: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 inset-x-0 h-[2.5px] bg-[#191818] dark:bg-white origin-left z-50 pointer-events-none mix-blend-difference"
    />
  );
};
