import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronUp } from 'lucide-react';
import { SMOOTH_EASE } from '../utils/motion';

export const ScrollToTopButton: React.FC = () => {
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 350) {
        setShowButton(true);
      } else {
        setShowButton(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <AnimatePresence>
      {showButton && (
        <motion.button
          initial={{ opacity: 0, scale: 0.85, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: 16 }}
          transition={{ duration: 0.45, ease: SMOOTH_EASE }}
          onClick={scrollToTop}
          title="Volver arriba"
          aria-label="Volver arriba"
          className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] md:bottom-6 right-5 md:right-6 z-40 p-3 rounded-full glass-btn text-white shadow-2xl cursor-pointer transition-all duration-200 group active:scale-95 flex items-center justify-center"
        >
          <ChevronUp className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform duration-200 stroke-[2.5]" />
        </motion.button>
      )}
    </AnimatePresence>
  );
};
