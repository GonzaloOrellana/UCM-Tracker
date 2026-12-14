import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { SMOOTH_EASE } from '../../utils/motion';

interface DoomsdayPortalCardProps {
  percentage: number;
  imageUrl?: string;
  onClick: () => void;
}

/** Acceso glass a "Camino a Doomsday" con el avance de la preparación. */
export const DoomsdayPortalCard: React.FC<DoomsdayPortalCardProps> = React.memo(({ percentage, imageUrl, onClick }) => {
  const isInitialMount = useRef(true);

  useEffect(() => {
    isInitialMount.current = false;
  }, []);

  return (
    <button
      type="button"
      onClick={onClick}
      className="relative w-full h-[236px] md:h-[308px] lg:h-[330px] rounded-[28px] overflow-hidden text-left bg-[#07130F] cursor-pointer group/doom shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] border-2 border-transparent hover:border-emerald-400 focus-visible:border-emerald-400 outline-none transition-colors duration-300"
    >
      {imageUrl && (
        <img
          src={imageUrl}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
      )}
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(180deg, rgba(7,19,15,0.15) 0%, rgba(7,19,15,0.35) 45%, rgba(6,16,13,0.95) 100%)' }}
      />
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(90% 60% at 50% 100%, rgba(16,185,129,0.45) 0%, rgba(16,185,129,0) 100%)' }}
      />

      <div className="absolute inset-x-4 bottom-4 md:inset-x-6 md:bottom-6">
        <span className="block font-display font-bold text-[19px] md:text-[24px] leading-tight text-white">
          Camino a Doomsday
        </span>
        <span className="mt-2.5 flex items-center gap-2.5">
          <span className="block flex-1 h-1.5 rounded-full bg-white/15 overflow-hidden">
            <motion.span
              className="block h-full rounded-full bg-[#34D399] shadow-[0_0_8px_rgba(52,211,153,0.8)]"
              initial={{ width: '0%' }}
              animate={{ width: `${percentage}%` }}
              transition={{
                duration: isInitialMount.current ? 1.45 : 0.9,
                delay: isInitialMount.current ? 0.85 : 0,
                ease: SMOOTH_EASE,
              }}
            />
          </span>
          <span className="font-sans font-semibold text-[11px] md:text-[12px] text-white/70 tabular-nums shrink-0 leading-none">
            {percentage}%
          </span>
        </span>
      </div>
    </button>
  );
});

DoomsdayPortalCard.displayName = 'DoomsdayPortalCard';

interface MapPortalCardProps {
  /** "FASE" para fases numeradas, "SAGA" para sagas aparte (Defenders, X-Men…) */
  kicker: string;
  value: string;
  currentTitle?: string;
  onClick: () => void;
}

/** Acceso al mapa del UCM con la fase actual. */
export const MapPortalCard: React.FC<MapPortalCardProps> = React.memo(({ kicker, value, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={`Sagrada línea del tiempo · ${kicker === 'FASE' ? `Fase ${value}` : value}`}
    className="relative w-full h-[236px] md:h-[308px] lg:h-[330px] rounded-[28px] overflow-hidden text-left bg-[#0A0806] cursor-pointer group/map border-2 border-transparent hover:border-amber-400 focus-visible:border-amber-400 outline-none transition-colors duration-300"
  >
    <img
      src="/mapa-ucm.webp"
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      className="absolute inset-0 w-full h-full object-cover object-[55%_center]"
    />
    {/* Oscurecido inferior para que el texto se lea */}
    <div
      className="absolute inset-0"
      style={{ background: 'linear-gradient(180deg, rgba(8,10,16,0) 45%, rgba(8,10,16,0.85) 80%, rgba(8,10,16,0.95) 100%)' }}
    />

    <div className="absolute inset-x-4 bottom-4 md:inset-x-6 md:bottom-6">
      <span className="block font-display font-bold text-[19px] md:text-[24px] text-white">Sagrada línea del tiempo</span>
    </div>
  </button>
));

MapPortalCard.displayName = 'MapPortalCard';
