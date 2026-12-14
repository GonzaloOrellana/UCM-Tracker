import React from 'react';
import { motion } from 'framer-motion';
import { useMCU } from '../context/MCUContext';
import { formatDateDisplay } from '../utils/dateUtils';
import { DoomsdayCountdown } from '../components/DoomsdayCountdown';
import { fadeUp, fadeUpInView } from '../utils/motion';

export const UpcomingView: React.FC = () => {
  const { upcomingItems } = useMCU();

  return (
    <div className="space-y-6">
      
      {/* 6-Column Responsive Grid matching production cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 3xl:grid-cols-7 gap-4 sm:gap-5">
        {upcomingItems.map((item, idx) => {
          const motionProps =
            idx < 12
              ? fadeUp(0.08 + idx * 0.09, { y: 24, scale: 0.97, duration: 1.05 })
              : fadeUpInView((idx % 6) * 0.08, { y: 24, scale: 0.97, duration: 1.05, amount: 0.05 });

          return (
            <motion.div
              key={item.id}
              {...motionProps}
              title={`Aún no estrenada • Disponible ${item.fechaEsExacta === false ? 'en' : 'el'} ${formatDateDisplay(item.fechaLanzamiento, item.fechaEsExacta)}`}
              className="flex flex-col select-none cursor-default"
            >
              {/* Poster Image Container */}
              <div className="relative aspect-[2/3] w-full rounded-2xl overflow-hidden bg-zinc-900 border border-white/10 shadow-lg shadow-black/40">
                <img
                  src={item.urlPoster}
                  alt={item.titulo}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                {item.fechaEsExacta === false && (
                  <div className="absolute top-2 right-2 bg-amber-500/90 text-zinc-950 font-bold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full shadow-md backdrop-blur-xs">
                    Estimada
                  </div>
                )}
              </div>

              {/* Title & Metadata Text UNDERNEATH Poster */}
              <div className="mt-2 space-y-0.5 px-0.5">
                <h3 className="font-display text-sm font-bold tracking-tight text-white line-clamp-1">
                  {item.titulo}
                </h3>
                {item.id === 'up-avengers-doomsday' && (
                  <div className="py-1">
                    <DoomsdayCountdown compact />
                  </div>
                )}
                <div className="flex items-center gap-1.5">
                  <p className="text-xs text-white/70 font-semibold truncate">
                    {formatDateDisplay(item.fechaLanzamiento, item.fechaEsExacta)}
                  </p>
                  {item.fechaEsExacta === false && (
                    <span className="text-[10px] text-amber-400/90 font-medium" title="Fecha de estreno estimada">
                      (Est.)
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

    </div>
  );
};

