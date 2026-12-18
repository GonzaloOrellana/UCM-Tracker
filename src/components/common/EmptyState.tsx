import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { fadeUp } from '../../utils/motion';

/** Frases para cuando no hay resultados; se elige una al azar en cada aparición. */
const EMPTY_COPIES = [
  {
    title: 'Esta línea temporal está vacía',
    text: 'Ninguna producción coincide con esos filtros. Probá con otra variante.',
  },
  {
    title: 'Ni Uatu encuentra algo acá',
    text: 'El Vigilante lo ve todo, pero con estos filtros no hay nada para ver.',
  },
  {
    title: 'La TVA podó esta rama',
    text: 'No quedó ninguna producción en esta variante. Probá con otros filtros.',
  },
];

/** Portal del multiverso apagado: anillos de chispas sin energía, con un brillo rojo tenue. */
const DormantPortal: React.FC = () => {
  const reduceMotion = useReducedMotion();
  const spin = (duration: number, reverse = false) =>
    reduceMotion
      ? {}
      : {
          animate: { rotate: reverse ? -360 : 360 },
          transition: { duration, ease: 'linear' as const, repeat: Infinity },
        };

  return (
    <div className="relative w-[132px] h-[132px] mx-auto" aria-hidden="true">
      <div className="absolute inset-4 rounded-full bg-[#C81D25]/15 blur-2xl" />
      <motion.svg viewBox="0 0 132 132" className="absolute inset-0" {...spin(60)}>
        <circle cx="66" cy="66" r="60" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" strokeDasharray="2 7" strokeLinecap="round" />
      </motion.svg>
      <motion.svg viewBox="0 0 132 132" className="absolute inset-0" {...spin(38, true)}>
        <circle cx="66" cy="66" r="50" fill="none" stroke="rgba(200,29,37,0.5)" strokeWidth="2" strokeDasharray="14 10 4 10" strokeLinecap="round" />
      </motion.svg>
      <motion.svg viewBox="0 0 132 132" className="absolute inset-0" {...spin(24)}>
        <circle cx="66" cy="66" r="40" fill="none" stroke="rgba(255,255,255,0.24)" strokeWidth="1.25" strokeDasharray="1 5" strokeLinecap="round" />
      </motion.svg>
      <svg viewBox="0 0 132 132" className="absolute inset-0">
        <circle cx="66" cy="66" r="30" fill="#040714" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
        <circle cx="66" cy="66" r="3" fill="rgba(200,29,37,0.55)" />
      </svg>
    </div>
  );
};

interface EmptyStateProps {
  /** Acción para volver a mostrar resultados (ej.: limpiar filtros). */
  onAction?: () => void;
  actionLabel?: string;
  delay?: number;
}

/** Estado vacío del sitio: sin caja, portal apagado, texto con guiño Marvel y botón glass. */
export const EmptyState: React.FC<EmptyStateProps> = ({ onAction, actionLabel = 'Limpiar filtros', delay = 0.06 }) => {
  const copy = useMemo(() => EMPTY_COPIES[Math.floor(Math.random() * EMPTY_COPIES.length)], []);

  return (
    <motion.div
      {...fadeUp(delay, { y: 20, scale: 0.98, duration: 0.75 })}
      role="status"
      className="py-12 sm:py-16 text-center max-w-md mx-auto"
    >
      <DormantPortal />
      <h3 className="mt-6 font-display font-bold text-[20px] sm:text-[22px] text-white tracking-tight">{copy.title}</h3>
      <p className="mt-2 font-sans text-[14px] text-white/55 leading-relaxed max-w-xs mx-auto">{copy.text}</p>
      {onAction && (
        <button
          type="button"
          onClick={onAction}
          className="glass-btn mt-6 inline-flex items-center gap-2 h-10 px-5 rounded-full font-display font-semibold text-[13px] text-white cursor-pointer active:scale-95 transition-transform"
        >
          <RotateCcw className="w-4 h-4" strokeWidth={2.25} />
          {actionLabel}
        </button>
      )}
    </motion.div>
  );
};
