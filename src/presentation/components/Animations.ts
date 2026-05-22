import { motion, AnimatePresence } from 'motion/react';

export const Motion = {
  div: motion.div,
  aside: motion.aside,
  section: motion.section,
  AnimatePresence: AnimatePresence
};

export const FadeIn = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.3 }
};

export const SlideInLeft = {
  initial: { x: -20, opacity: 0 },
  animate: { x: 0, opacity: 1 },
  exit: { x: -20, opacity: 0 }
};
