import React from 'react';
import { motion } from 'framer-motion';
import { NavView, ProgressStats } from '../../types/mcu';
import { SMOOTH_EASE, fadeUp } from '../../utils/motion';

interface GemMetricsProps {
  stats: ProgressStats;
  onNavigate: (view: NavView) => void;
  baseDelay?: number;
}

const METRICS = [
  { key: 'movies', label: 'Películas', gem: '/gema-de-realidad.webp', glow: '#FB7185', view: 'movies' },
  { key: 'series', label: 'Series', gem: '/gema-de-la-mente.webp', glow: '#FBBF24', view: 'series' },
  { key: 'specials', label: 'Especiales', gem: '/gema-del-espacio.webp', glow: '#38BDF8', view: 'specials' },
] as const;

/** Avance por tipo, cada uno con su gema del infinito. */
export const GemMetrics: React.FC<GemMetricsProps> = React.memo(({ stats, onNavigate, baseDelay = 0.4 }) => (
  <div className="flex items-center justify-between px-3.5 py-1 w-full max-w-[357px] mx-auto">
    {METRICS.map((m, i) => (
      <React.Fragment key={m.key}>
        {i > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: baseDelay + i * 0.1 - 0.04, ease: SMOOTH_EASE }}
            className="w-px h-7 bg-white/10 shrink-0"
            aria-hidden="true"
          />
        )}
        <motion.button
          {...fadeUp(baseDelay + i * 0.1, { y: 16, duration: 0.95 })}
          type="button"
          onClick={() => onNavigate(m.view)}
          title={`Ver ${m.label}`}
          className="flex items-center gap-2 cursor-pointer rounded-xl px-1 py-0.5 hover:bg-white/5 transition-colors"
        >
          <span className="relative w-9 h-9 flex items-center justify-center shrink-0">
            <span
              aria-hidden="true"
              className="absolute -inset-1.5 rounded-full pointer-events-none"
              style={{
                background: `radial-gradient(closest-side, ${m.glow} 0%, transparent 100%)`,
                opacity: 0.45,
              }}
            />
            <img src={m.gem} alt="" decoding="async" className="relative w-[30px] h-[30px] object-contain" />
          </span>
          <span className="flex flex-col items-start leading-none">
            <span className="font-sans text-[10px] text-zinc-400">{m.label}</span>
            <span className="font-display font-bold text-[15px] text-white mt-1">
              {stats[m.key].watched}/{stats[m.key].total}
            </span>
          </span>
        </motion.button>
      </React.Fragment>
    ))}
  </div>
));

GemMetrics.displayName = 'GemMetrics';
