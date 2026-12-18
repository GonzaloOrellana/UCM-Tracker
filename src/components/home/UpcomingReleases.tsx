import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MCUItem } from '../../types/mcu';
import { fadeUp } from '../../utils/motion';
import { DoomsdayCountdown } from '../DoomsdayCountdown';

interface UpcomingReleasesProps {
  items: MCUItem[];
  onOpenDetail: (item: MCUItem) => void;
  baseDelay?: number;
}

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/** "18 dic 2026" si la fecha es exacta; "Mar 2027" si solo se conoce el mes. */
export const formatReleaseChip = (item: MCUItem): string => {
  const [y, m, d] = (item.fechaLanzamiento || '').split('-');
  const month = MONTHS[parseInt(m, 10) - 1];
  if (!y || !month) return 'Próximamente';
  if (item.fechaEsExacta === false) return `${month.charAt(0).toUpperCase()}${month.slice(1)} ${y}`;
  return `${parseInt(d, 10)} ${month} ${y}`;
};

/** Próximos estrenos: carrusel de pósters con fecha de estreno y contador para Doomsday. */
export const UpcomingReleases: React.FC<UpcomingReleasesProps> = React.memo(({ items, onOpenDetail, baseDelay = 0.78 }) => {
  const trackRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };

  return (
    <section className="h-full flex flex-col min-w-0">
      <motion.div
        {...fadeUp(baseDelay, { y: 18, duration: 1.0 })}
        className="flex items-center justify-between mb-5 md:mb-6"
      >
        <h2 className="font-display font-bold text-[19px] md:text-[22px] text-white">Próximos estrenos</h2>
        {items.length > 3 && (
          <div className="hidden md:flex items-center gap-2">
            <button
              type="button"
              aria-label="Anteriores"
              onClick={() => scroll(-1)}
              className="w-9 h-9 flex items-center justify-center text-white/70 hover:text-white transition-colors drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)] cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={2.5} />
            </button>
            <button
              type="button"
              aria-label="Siguientes"
              onClick={() => scroll(1)}
              className="w-9 h-9 flex items-center justify-center text-white/70 hover:text-white transition-colors drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)] cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" strokeWidth={2.5} />
            </button>
          </div>
        )}
      </motion.div>

      <div
        ref={trackRef}
        className="flex items-start gap-3 md:gap-5 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory scroll-px-5 md:scroll-px-0 -mx-5 px-5 md:mx-0 md:px-0"
      >
        {items.map((item, idx) => (
          <motion.button
            key={item.id}
            {...fadeUp(baseDelay + 0.12 + Math.min(idx, 6) * 0.085, { y: 22, scale: 0.97, duration: 1.0 })}
            type="button"
            onClick={() => onOpenDetail(item)}
            className="w-28 md:w-[106px] lg:w-[152px] shrink-0 snap-start text-left cursor-pointer group/poster"
          >
            <div className="relative h-[152px] md:h-[144px] lg:h-[228px] rounded-[18px] overflow-hidden border border-white/[0.12] bg-zinc-900">
              <img
                src={item.urlPoster}
                alt={item.titulo}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="block mt-1.5 font-sans font-bold text-[12px] text-white truncate">{item.titulo}</span>
            {item.id === 'up-avengers-doomsday' ? (
              <div className="mt-1">
                <DoomsdayCountdown compact />
              </div>
            ) : (
              <span className="block mt-0.5 font-sans text-[11px] text-zinc-400">{formatReleaseChip(item)}</span>
            )}
          </motion.button>
        ))}
      </div>
    </section>
  );
});

UpcomingReleases.displayName = 'UpcomingReleases';
