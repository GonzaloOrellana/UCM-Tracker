import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { MCUItem } from '../types/mcu';
import { MCUCard } from './MCUCard';
import { SearchX } from 'lucide-react';
import { useMCU } from '../context/MCUContext';
import { SMOOTH_EASE, fadeUp } from '../utils/motion';

/** Cantidad de tarjetas visibles inicialmente según el ancho para escalonar el primer lote. */
const getInitialBatchCount = () => {
  if (typeof window === 'undefined') return 18;
  const w = window.innerWidth;
  if (w < 640) return 6;
  if (w < 768) return 9;
  if (w < 1024) return 12;
  return 18;
};

interface MCUGridProps {
  items: MCUItem[];
  /** Id de la primera pendiente en orden recomendado (se resalta como "Siguiente") */
  nextId?: string;
  onOpenDetail: (item: MCUItem) => void;
}

export const MCUGrid: React.FC<MCUGridProps> = ({ items, nextId, onOpenDetail }) => {
  const { resetFilters, watchedIds, toggleWatched } = useMCU();
  const initialCount = useMemo(() => getInitialBatchCount(), []);
  const isInitialMountRef = useRef(true);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    isInitialMountRef.current = false;
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = () => setIsMobile(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const handleToggleWatched = React.useCallback(
    (id: string) => {
      toggleWatched(id);
    },
    [toggleWatched]
  );

  if (items.length === 0) {
    return (
      <motion.div
        {...fadeUp(isInitialMountRef.current ? 0.24 : 0.06, { y: 20, scale: 0.98, duration: 0.75 })}
        className="glass-panel rounded-3xl p-8 sm:p-10 text-center my-10 max-w-md mx-auto space-y-5 shadow-xl"
      >
        <div className="w-14 h-14 bg-[#C81D25]/10 border border-[#C81D25]/20 rounded-full flex items-center justify-center mx-auto text-[#C81D25] shadow-xs">
          <SearchX className="w-6 h-6 stroke-[1.75]" />
        </div>

        <div className="space-y-1">
          <h3 className="font-display font-bold text-lg text-white tracking-tight">
            No se encontraron producciones
          </h3>
          <p className="text-zinc-400 text-xs font-normal leading-relaxed max-w-xs mx-auto">
            No hay películas o series que coincidan con los filtros aplicados.
          </p>
        </div>

        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={resetFilters}
            className="px-6 py-2.5 bg-white text-[#12131A] text-xs font-bold rounded-full transition-all cursor-pointer active:scale-95"
          >
            Limpiar Filtros
          </button>
        </div>
      </motion.div>
    );
  }

  const isInitial = isInitialMountRef.current;
  // Evita mediciones FLIP masivas sobre ~100 tarjetas en celular; en escritorio compacto mantiene layout suave
  const enableLayout = !isMobile && items.length <= 24;

  return (
    <div className="relative -mx-4 px-4 -my-3 py-3 overflow-hidden">
      <div className="relative grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 3xl:grid-cols-7 gap-x-[13px] gap-y-[18px] md:gap-x-4 md:gap-y-7 lg:gap-x-6 lg:gap-y-8">
        {items.map((item, idx) => {
          const isWatched = watchedIds.has(item.id);
          const isNext = item.id === nextId;

          // Solo el primer lote visible anima con Framer Motion; el resto usa content-visibility: auto
          if (idx >= initialCount) {
            return (
              <div key={item.id} className="min-w-0 catalog-card-item">
                <MCUCard
                  item={item}
                  isWatched={isWatched}
                  isNext={isNext}
                  onOpenDetail={onOpenDetail}
                  onToggleWatched={handleToggleWatched}
                />
              </div>
            );
          }

          const enterDelay = isInitial ? 0.42 + idx * 0.06 : Math.min(idx, 8) * 0.03;
          const enterDuration = isInitial ? 1.0 : 0.45;

          return (
            <motion.div
              key={item.id}
              layout={enableLayout ? 'position' : false}
              initial={{
                opacity: 0,
                y: isInitial ? 24 : 14,
                scale: isInitial ? 0.97 : 0.96,
              }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                opacity: { duration: enterDuration, delay: enterDelay, ease: SMOOTH_EASE },
                y: { duration: enterDuration, delay: enterDelay, ease: SMOOTH_EASE },
                scale: { duration: enterDuration, delay: enterDelay, ease: SMOOTH_EASE },
                layout: { duration: 0.55, ease: SMOOTH_EASE },
              }}
              className="min-w-0"
            >
              <MCUCard
                item={item}
                isWatched={isWatched}
                isNext={isNext}
                onOpenDetail={onOpenDetail}
                onToggleWatched={handleToggleWatched}
              />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
