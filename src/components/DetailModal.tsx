import React, { useEffect } from 'react';
import { MCUItem } from '../types/mcu';
import { useMCU } from '../context/MCUContext';
import { X, Clock, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getPlatformInfo } from '../utils/platformHelper';
import { PriorityBadge } from './common/PriorityBadge';
import { PHASE_COLORS } from './MCUCard';
import { HORIZONTAL_POSTERS } from '../data/horizontalPosters';
import { SMOOTH_EASE } from '../utils/motion';

/** Colores por prioridad, los mismos del mazo "Siguiente en tu lista". */
const PRIORITY_THEME: Record<string, { mid: string; end: string }> = {
  esencial: { mid: 'rgba(168,21,28,0.78)', end: '#C81D25' },
  recomendada: { mid: 'rgba(4,120,87,0.78)', end: '#059669' },
  complementaria: { mid: 'rgba(180,83,9,0.78)', end: '#D97706' },
  opcional: { mid: 'rgba(63,63,70,0.8)', end: '#52525B' },
};

const TYPE_LABEL: Record<string, string> = { movie: 'Película', series: 'Serie', special: 'Especial' };

interface DetailModalProps {
  item: MCUItem | null;
  onClose: () => void;
}

const stagger = (delay: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 6 },
  transition: { duration: 0.55, delay, ease: SMOOTH_EASE },
});

const SectionLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="block font-sans text-[10px] md:text-[11px] font-bold uppercase tracking-[0.12em] text-white/45 mb-1.5">
    {children}
  </span>
);

export const DetailModal: React.FC<DetailModalProps> = ({ item, onClose }) => {
  const { watchedIds, ratings, toggleWatched, setRating } = useMCU();

  // Bloquea el scroll de fondo sin saltos de layout
  useEffect(() => {
    if (!item) return;
    const originalOverflow = document.body.style.overflow;
    const originalPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) document.body.style.paddingRight = `${scrollbarWidth}px`;
    return () => {
      document.body.style.overflow = originalOverflow;
      document.body.style.paddingRight = originalPaddingRight;
    };
  }, [item]);

  // Cierra con Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const isWatched = item ? watchedIds.has(item.id) : false;
  const currentRating = item ? ratings[item.id] : undefined;
  const platformInfo = getPlatformInfo(item?.urlOficial, item);
  const theme = PRIORITY_THEME[item?.prioridad ?? ''] ?? PRIORITY_THEME.esencial;
  const phaseColor = item ? PHASE_COLORS[item.fase] ?? '#F87171' : '#F87171';
  const heroImage = item ? item.urlPosterHorizontal || HORIZONTAL_POSTERS[item.id] || item.urlPoster : '';

  return (
    <AnimatePresence>
      {item && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
          {/* Fondo oscurecido */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: SMOOTH_EASE }}
            className="fixed inset-0 bg-[#05060A]/80 md:bg-[#05060A]/75 backdrop-blur-sm md:backdrop-blur-md cursor-pointer"
            onClick={onClose}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={item.titulo}
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.5, ease: SMOOTH_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[460px] md:max-w-[760px] xl:max-w-[860px] max-h-[92vh] flex flex-col rounded-[28px] overflow-hidden border border-white/[0.12] bg-[#0D0E17]/95 shadow-[0_30px_80px_-16px_rgba(0,0,0,0.9)] text-white"
          >
            <div className="overflow-y-auto custom-scrollbar">
              {/* Cabecera cinematográfica */}
              <div className="relative h-[220px] md:h-[300px] xl:h-[340px] shrink-0 overflow-hidden">
                <img
                  src={heroImage}
                  alt=""
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover object-[70%_center]"
                  onError={(e) => {
                    if (e.currentTarget.src !== item.urlPoster) e.currentTarget.src = item.urlPoster;
                  }}
                />
                {/* Degradado según la prioridad */}
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 32%, ${theme.mid} 82%, ${theme.end} 100%)`,
                  }}
                />
                <div className="absolute inset-0 hidden md:block bg-gradient-to-r from-black/50 via-black/10 to-transparent" />

                <div className="absolute top-4 left-5 md:top-6 md:left-8 drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)]">
                  <PriorityBadge priority={item.prioridad} variant="modal" />
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="absolute top-3 right-3 md:top-5 md:right-5 w-10 h-10 rounded-full glass-btn text-white flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                  title="Cerrar"
                  aria-label="Cerrar"
                >
                  <X className="w-[18px] h-[18px]" strokeWidth={2.2} />
                </button>

                <motion.div {...stagger(0.12)} className="absolute inset-x-5 bottom-4 md:inset-x-8 md:bottom-6">
                  <h2 className="font-display font-extrabold text-[28px] md:text-[44px] leading-[1.05] tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)] line-clamp-2">
                    {item.titulo}
                  </h2>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-sans font-bold text-[11px] md:text-sm text-white/85">
                    <span style={{ color: phaseColor }}>{item.fase}</span>
                    <span className="text-white/40">·</span>
                    <span>{TYPE_LABEL[item.tipo]}</span>
                    <span className="text-white/40">·</span>
                    <span>{item.anioLanzamiento}</span>
                    {item.duracion && (
                      <>
                        <span className="text-white/40">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-white/70" /> {item.duracion}
                        </span>
                      </>
                    )}
                  </p>
                </motion.div>
              </div>

              {/* Cuerpo */}
              <div className="p-5 md:p-8 grid gap-6 md:grid-cols-[1.35fr_1fr] md:gap-8">
                <motion.div {...stagger(0.2)} className="space-y-4 min-w-0">
                  {item.personajePrincipal && (
                    <div>
                      <SectionLabel>Personaje principal</SectionLabel>
                      <p className="font-sans text-sm font-semibold text-white">{item.personajePrincipal}</p>
                    </div>
                  )}
                  <div>
                    <SectionLabel>Sinopsis</SectionLabel>
                    <p className="font-sans text-[13px] md:text-sm leading-relaxed text-white/75 select-text">
                      {item.resumen || 'Sin descripción disponible.'}
                    </p>
                  </div>
                </motion.div>

                <motion.div {...stagger(0.28)} className="flex flex-col gap-5 min-w-0">
                  {/* Puntuación */}
                  <div>
                    <div className="flex items-center justify-between">
                      <SectionLabel>Tu puntuación</SectionLabel>
                      {currentRating !== undefined && (
                        <button
                          type="button"
                          onClick={() => setRating(item.id, null)}
                          className="mb-1.5 font-sans text-[11px] text-white/45 hover:text-white transition-colors cursor-pointer"
                        >
                          Quitar nota
                        </button>
                      )}
                    </div>
                    <div className="relative grid grid-cols-10">
                      {/* Barra que se carga hasta la nota */}
                      <span
                        aria-hidden="true"
                        className="absolute top-0 h-8 rounded-full bg-gradient-to-r from-white/[0.06] to-white/[0.18] transition-[width,opacity] duration-[450ms] ease-out motion-reduce:transition-none pointer-events-none"
                        style={{
                          left: 'calc(5% - 16px)',
                          width: currentRating ? `calc(${(currentRating - 1) * 10}% + 32px)` : '32px',
                          opacity: currentRating ? 1 : 0,
                        }}
                      />
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                        const isSelected = currentRating === num;
                        const isBelow = currentRating != null && num < currentRating;
                        return (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setRating(item.id, isSelected ? null : num)}
                            className="group relative h-8 flex items-center justify-center cursor-pointer"
                            title={`Puntuar con ${num}`}
                            aria-pressed={isSelected}
                          >
                            {isSelected && (
                              <motion.span
                                layoutId="activeRatingPill"
                                className="absolute top-0 left-1/2 -ml-4 w-8 h-8 rounded-full bg-white shadow-[0_2px_10px_rgba(0,0,0,0.35)]"
                                transition={{ type: 'spring', stiffness: 400, damping: 30, mass: 0.8 }}
                              />
                            )}
                            <span
                              className={`relative font-sans text-[13px] transition-colors ${
                                isSelected
                                  ? 'text-[#12131A] font-bold'
                                  : isBelow
                                    ? 'text-white font-semibold'
                                    : 'text-white/55 group-hover:text-white font-medium'
                              }`}
                            >
                              {num}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className="flex flex-col gap-2.5 md:mt-auto">
                    <button
                      type="button"
                      onClick={() => toggleWatched(item.id)}
                      aria-pressed={isWatched}
                      className={`h-[50px] rounded-full flex items-center justify-center gap-2 font-sans font-bold text-[15px] cursor-pointer active:scale-[0.98] transition-all ${
                        isWatched
                          ? 'bg-gradient-to-b from-[#E62429] to-[#A8151C] border border-white/35 shadow-[0_0_14px_rgba(230,36,41,0.45)] text-white'
                          : 'bg-white text-[#12131A] shadow-[0_8px_16px_rgba(0,0,0,0.35)]'
                      }`}
                    >
                      <Check
                        className="w-[18px] h-[18px]"
                        strokeWidth={3}
                        style={{ color: isWatched ? undefined : theme.end }}
                      />
                      {isWatched ? 'Vista' : 'Marcar como vista'}
                    </button>

                    {platformInfo.inTheaters ? (
                      <div
                        title={platformInfo.tooltip}
                        className="h-[50px] rounded-full glass-btn flex items-center justify-center gap-2 font-sans font-semibold text-sm text-white/90"
                      >
                        {platformInfo.renderLeadingIcon('w-4 h-4')}
                        <span>{platformInfo.label}</span>
                      </div>
                    ) : (
                      <a
                        href={platformInfo.watchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={platformInfo.tooltip}
                        className="h-[50px] rounded-full glass-btn flex items-center justify-center gap-2 font-sans font-semibold text-sm text-white cursor-pointer active:scale-[0.98] transition-transform"
                      >
                        {platformInfo.renderLeadingIcon('w-4 h-4')}
                        <span>{platformInfo.label}</span>
                        {platformInfo.renderLogo('w-5 h-5')}
                      </a>
                    )}
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
