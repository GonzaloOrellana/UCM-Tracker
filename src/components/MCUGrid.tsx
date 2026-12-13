import React from 'react';
import { motion } from 'framer-motion';
import { MCUItem } from '../types/mcu';
import { MCUCard } from './MCUCard';
import { SearchX } from 'lucide-react';
import { useMCU } from '../context/MCUContext';

interface MCUGridProps {
  items: MCUItem[];
  /** Id de la primera pendiente en orden recomendado (se resalta como "Siguiente") */
  nextId?: string;
  onOpenDetail: (item: MCUItem) => void;
}

export const MCUGrid: React.FC<MCUGridProps> = ({ items, nextId, onOpenDetail }) => {
  const { resetFilters, watchedIds, toggleWatched } = useMCU();

  const handleToggleWatched = React.useCallback(
    (id: string) => {
      toggleWatched(id);
    },
    [toggleWatched]
  );

  if (items.length === 0) {
    return (
      <div className="glass-panel rounded-3xl p-8 sm:p-10 text-center my-10 max-w-md mx-auto space-y-5 shadow-xl animate-fade-in">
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
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.4, ease: 'easeOut' }}
      className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-[13px] gap-y-[18px] md:gap-x-4 md:gap-y-7 lg:gap-x-6 lg:gap-y-8"
    >
      {items.map((item) => (
        <MCUCard
          key={item.id}
          item={item}
          isWatched={watchedIds.has(item.id)}
          isNext={item.id === nextId}
          onOpenDetail={onOpenDetail}
          onToggleWatched={handleToggleWatched}
        />
      ))}
    </motion.div>
  );
};
