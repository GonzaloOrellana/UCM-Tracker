import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronLeft, ChevronRight, Info } from 'lucide-react';
import { MCUItem } from '../../types/mcu';
import { useMCU } from '../../context/MCUContext';
import { DOOMSDAY_CAST, PREP_MILESTONES, QUICK_RECAP_ITEMS, PrepMilestone } from '../../data/doomsdayData';
import { DoomsdayWatchButton } from './DoomsdayWatchButton';
import { LiteYouTubeEmbed } from '../common/LiteYouTubeEmbed';
import { SMOOTH_EASE, fadeUp, fadeUpInView } from '../../utils/motion';

interface DoomsdayPrepTabProps {
  getProduction: (id: string) => MCUItem | undefined;
  baseDelay?: number;
}

const SectionTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h3 className="font-display text-[20px] md:text-[22px] font-bold text-white tracking-tight">{children}</h3>
);

/** Reparto: carrusel horizontal de fotos redondas con actor y personaje. */
const CastCarousel: React.FC = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const scroll = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };

  return (
    <div className="pt-5 space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-display text-[15px] md:text-[16px] font-bold text-white">Reparto</h4>
        <div className="hidden md:flex items-center gap-2">
          <button
            type="button"
            aria-label="Reparto anterior"
            onClick={() => scroll(-1)}
            className="w-8 h-8 flex items-center justify-center text-white/70 hover:text-white transition-colors drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)] cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" strokeWidth={2.5} />
          </button>
          <button
            type="button"
            aria-label="Reparto siguiente"
            onClick={() => scroll(1)}
            className="w-8 h-8 flex items-center justify-center text-white/70 hover:text-white transition-colors drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)] cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" strokeWidth={2.5} />
          </button>
        </div>
      </div>
      <div
        ref={trackRef}
        role="list"
        aria-label="Reparto de Avengers: Doomsday"
        className="flex gap-4 md:gap-5 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory -mx-5 px-5 scroll-px-5 md:mx-0 md:px-0 md:scroll-px-0"
      >
        {DOOMSDAY_CAST.map((member) => (
          <div key={member.id} role="listitem" className="w-[78px] md:w-[84px] shrink-0 snap-start text-center">
            <div className="mx-auto w-[68px] h-[68px] md:w-[76px] md:h-[76px] rounded-full overflow-hidden bg-zinc-900 border border-white/15 shadow-[0_0_0_3px_rgba(16,185,129,0.08)]">
              <img
                src={`/elenco/${member.id}.webp`}
                alt={member.actor}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="mt-2 font-display text-[12px] font-bold text-white leading-tight line-clamp-2">{member.actor}</p>
            <p className="mt-0.5 text-[11px] text-emerald-300/80 leading-tight line-clamp-2">{member.character}</p>
          </div>
        ))}
      </div>
      <p className="text-[10px] text-white/30">Fotos: Wikimedia Commons</p>
    </div>
  );
};

/** Fila desplegable de "Imprescindibles" (Figma · póster + título + año · Vista + chevron) */
const MilestoneRow: React.FC<{
  milestone: PrepMilestone;
  getProduction: (id: string) => MCUItem | undefined;
  isWatched: boolean;
  isOpen: boolean;
  onToggle: () => void;
}> = ({ milestone, getProduction, isWatched, isOpen, onToggle }) => {
  const prod = getProduction(milestone.productionId);
  const posterUrl = prod?.urlPoster || milestone.posterUrl;
  const panelId = `prep-${milestone.id}`;

  return (
    <div className="rounded-[20px] p-[11px]">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="w-full flex items-center gap-3 text-left cursor-pointer group"
      >
        <div className="w-12 h-[72px] rounded-[10px] overflow-hidden shrink-0 bg-zinc-950 border border-white/10">
          {posterUrl && (
            <img
              src={posterUrl}
              alt=""
              loading="lazy"
              className={`w-full h-full object-cover ${isWatched ? 'poster-watched' : ''}`}
            />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h4
            className={`font-display text-[16px] font-bold leading-tight truncate transition-colors ${
              isWatched ? 'text-white/55' : 'text-white group-hover:text-emerald-300'
            }`}
          >
            {milestone.title}
          </h4>
          <p className="mt-1 text-[13px] text-white/50 font-display">
            {milestone.year}
            {isWatched && ' · Vista'}
          </p>
        </div>
        <ChevronDown
          className={`w-[18px] h-[18px] shrink-0 text-white/60 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.42, ease: SMOOTH_EASE }}
            className="overflow-hidden"
          >
            <p className="pt-2.5 text-[14px] leading-[1.45] text-white/80">{milestone.whyItMatters}</p>
            <div className="pt-3 flex items-center gap-1.5 flex-wrap">
              {milestone.additionalProductionId ? (
                <>
                  <DoomsdayWatchButton prod={prod} label="X-Men 1" customTitle="Ver X-Men (2000) en Disney+" />
                  <DoomsdayWatchButton
                    prod={getProduction(milestone.additionalProductionId)}
                    label="X-Men 2"
                    customTitle="Ver X-Men 2 (2003) en Disney+"
                  />
                </>
              ) : prod && !milestone.isUpcoming ? (
                <DoomsdayWatchButton prod={prod} />
              ) : (
                <span className="text-[11px] text-amber-400 font-medium">Próximamente en cines</span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const DoomsdayPrepTab: React.FC<DoomsdayPrepTabProps> = ({ getProduction, baseDelay = 0.04 }) => {
  const { watchedIds } = useMCU();
  // Figma: la primera tarjeta aparece desplegada
  const [openId, setOpenId] = useState<string | null>(PREP_MILESTONES[0]?.id ?? null);

  const isMilestoneWatched = (m: PrepMilestone) =>
    watchedIds.has(m.productionId) && (!m.additionalProductionId || watchedIds.has(m.additionalProductionId));

  return (
    <motion.div
      key="tab-prep"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -12, transition: { duration: 0.35, ease: SMOOTH_EASE } }}
      transition={{ duration: 0.4, ease: SMOOTH_EASE }}
      className="space-y-[22px] md:space-y-8"
    >
      {/* Tráiler (arriba en celular/tablet, a la derecha en escritorio) + Sinopsis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-[22px] lg:gap-8 items-start">
        <motion.div {...fadeUp(baseDelay + 0.14, { y: 24, scale: 0.98, duration: 1.1 })} className="lg:order-2">
          <LiteYouTubeEmbed
            videoId="lAr_uspgHm8"
            title="Avengers: Doomsday | Tráiler Oficial"
            variant="glass"
            className="!rounded-[24px]"
          />
        </motion.div>

        <motion.div {...fadeUp(baseDelay, { y: 22, duration: 1.05 })} className="lg:order-1 space-y-2 min-w-0">
          <SectionTitle>Sinopsis</SectionTitle>
          <p className="text-[14px] md:text-[15px] lg:text-[16px] text-white/80 leading-[1.45] lg:leading-[1.6]">
            Tras el colapso inminente de múltiples realidades desatado por las constantes incursiones multiversales, los
            Vengadores, los Cuatro Fantásticos y héroes provenientes de distintas líneas temporales deberán unir fuerzas
            ante una crisis de proporciones cósmicas. Frente a ellos emerge el temible y brillante{' '}
            <strong className="text-white">Victor von Doom</strong> (Robert Downey Jr.), quien buscará remodelar el
            tejido mismo de la existencia bajo su propia voluntad suprema.
          </p>
          <p className="pt-0.5 text-[12px] text-white/50">
            Dirección: <strong className="text-white/70 font-semibold">Anthony y Joe Russo</strong>
          </p>
          <CastCarousel />
        </motion.div>
      </div>

      {/* Escritorio: Imprescindibles a la izquierda y el resumen a la derecha */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-[22px] md:gap-8 lg:gap-12 items-start">
      {/* Imprescindibles */}
      <section className="space-y-2">
        <motion.div {...fadeUpInView(0.05, { y: 20, duration: 1.0 })} className="space-y-2">
          <SectionTitle>Imprescindibles</SectionTitle>
          <div className="flex md:inline-flex md:w-auto max-w-full items-center gap-2 h-[34px] px-3 rounded-[14px] bg-emerald-500/10 border border-emerald-500/15 text-emerald-300 text-[12px]">
            <Info className="w-4 h-4 shrink-0 text-emerald-400" />
            <span className="truncate">Se da por sentado que ya viste toda la Saga del Infinito.</span>
          </div>
        </motion.div>

        <div className="pt-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-x-6 gap-y-3 items-start">
          {PREP_MILESTONES.map((milestone, idx) => (
            <motion.div
              key={milestone.id}
              {...fadeUpInView((idx % 3) * 0.1, { y: 22, duration: 1.0 })}
            >
              <MilestoneRow
                milestone={milestone}
                getProduction={getProduction}
                isWatched={isMilestoneWatched(milestone)}
                isOpen={openId === milestone.id}
                onToggle={() => setOpenId((prev) => (prev === milestone.id ? null : milestone.id))}
              />
            </motion.div>
          ))}
        </div>
      </section>

      {/* No hace falta volver a verlas: carrusel en celular, grilla en tablet/escritorio */}
      <section className="space-y-1">
        <motion.div {...fadeUpInView(0.05, { y: 20, duration: 1.0 })} className="space-y-1">
          <SectionTitle>No hace falta volver a verlas</SectionTitle>
          <p className="text-[12px] text-white/50">Con saber esto alcanza para entender Doomsday.</p>
        </motion.div>

        <div className="pt-4 -mx-5 px-5 md:mx-0 md:px-0 flex md:grid md:grid-cols-2 lg:grid-cols-1 gap-3 md:gap-x-6 md:gap-y-4 overflow-x-auto md:overflow-visible no-scrollbar snap-x snap-mandatory scroll-px-5">
          {QUICK_RECAP_ITEMS.map((recap, idx) => {
            const prod = getProduction(recap.productionId);
            const posterUrl = prod?.urlPoster || recap.posterUrl;
            return (
              <motion.article
                key={recap.id}
                {...fadeUpInView((idx % 3) * 0.1, { y: 22, duration: 1.0 })}
                className="w-[250px] md:w-auto shrink-0 snap-start rounded-[20px] p-[15px]"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-[60px] rounded-[8px] overflow-hidden shrink-0 bg-zinc-950 border border-white/10">
                    {posterUrl && <img src={posterUrl} alt="" loading="lazy" className="w-full h-full object-cover" />}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-display text-[15px] font-bold text-white leading-tight truncate">
                      {recap.shortTitle ?? recap.title}
                    </h4>
                    <p className="mt-0.5 text-[12px] text-white/50 font-display">{recap.year}</p>
                  </div>
                </div>
                <p className="pt-3 text-[14px] leading-[1.4] text-white/80">{recap.shortTakeaway ?? recap.keyTakeaway}</p>
              </motion.article>
            );
          })}
        </div>
      </section>
      </div>
    </motion.div>
  );
};
