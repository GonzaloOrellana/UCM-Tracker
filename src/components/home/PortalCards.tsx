import React from 'react';
import { PORTAL_CENTER, PORTAL_RADIUS, PORTAL_SPARKS } from './portalSparks';

interface DoomsdayPortalCardProps {
  percentage: number;
  imageUrl?: string;
  onClick: () => void;
}

/** Acceso glass a "Camino a Doomsday" con el avance de la preparación. */
export const DoomsdayPortalCard: React.FC<DoomsdayPortalCardProps> = ({ percentage, imageUrl, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="relative w-full h-[236px] md:h-[308px] lg:h-[330px] rounded-[28px] overflow-hidden text-left border border-emerald-400/35 bg-[#07130F] cursor-pointer group/doom shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] hover:border-emerald-400/60 transition-colors"
  >
    {imageUrl && (
      <img
        src={imageUrl}
        alt=""
        className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover/doom:scale-105"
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
      <span className="block font-display font-semibold text-[13px] md:text-[14px] text-white/90">Camino a Doomsday</span>
      <span className="block mt-1.5 font-display font-extrabold text-white text-[30px] md:text-[32px] leading-none">
        {percentage}
        <span className="text-[13px] font-semibold ml-0.5">%</span>
      </span>
      <span className="block mt-3 h-1.5 rounded-full bg-white/15 overflow-hidden">
        <span
          className="block h-full rounded-full bg-[#34D399] shadow-[0_0_8px_rgba(52,211,153,0.8)] transition-all duration-700"
          style={{ width: `${percentage}%` }}
        />
      </span>
    </div>
  </button>
);

interface MapPortalCardProps {
  /** "FASE" para fases numeradas, "SAGA" para sagas aparte (Defenders, X-Men…) */
  kicker: string;
  value: string;
  phasePercentage: number;
  currentTitle?: string;
  onClick: () => void;
}

/** Portal de chispas (estilo Doctor Strange) que lleva al mapa y marca la fase actual. */
export const MapPortalCard: React.FC<MapPortalCardProps> = ({ kicker, value, phasePercentage, currentTitle, onClick }) => {
  const pct = Math.max(0, Math.min(1, phasePercentage / 100));
  // Ángulo de avance (horario desde arriba). Mínimo visible para que el portal nunca quede vacío.
  const progressAngle = Math.max(24, pct * 360);
  const { x: CX, y: CY } = PORTAL_CENTER;
  const rad = (progressAngle * Math.PI) / 180;
  const dot = { x: CX + PORTAL_RADIUS * Math.sin(rad), y: CY - PORTAL_RADIUS * Math.cos(rad) };

  // Las chispas del Figma cubren ~190°: se repiten girando 180° para poder completar la vuelta.
  const copies = [0, 180].map((offset) => ({
    offset,
    sparks: PORTAL_SPARKS.filter(([, angle]) => angle + offset <= progressAngle),
  }));

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Mapa del UCM · ${kicker === 'FASE' ? `Fase ${value}` : value}`}
      className="relative w-full h-[236px] md:h-[308px] lg:h-[330px] rounded-[28px] overflow-hidden text-left border border-amber-500/30 bg-[#0A0806] cursor-pointer group/map hover:border-amber-400/60 transition-colors"
    >
      {/* Fondo: Dimensión Espejo (Doctor Strange) */}
      <img
        src="/mirror-dimension.jpg"
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover/map:scale-105"
      />
      {/* Oscurecido para que el portal y el texto se lean */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(42% 36% at 50% 38%, rgba(8,10,16,0.8) 0%, rgba(8,10,16,0.5) 60%, rgba(8,10,16,0) 100%), linear-gradient(180deg, rgba(8,10,16,0.45) 0%, rgba(8,10,16,0.3) 40%, rgba(8,10,16,0.88) 76%, rgba(8,10,16,0.96) 100%)',
        }}
      />

      {/* Portal de chispas (Figma): el arco crece con el avance de la fase */}
      <div className="absolute left-1/2 -translate-x-1/2 top-[14px] md:top-[44px] lg:top-[52px] w-[132px] h-[132px] md:w-[168px] md:h-[168px]">
        <svg
          viewBox={`${CX - 80} ${CY - 80} 160 160`}
          className="w-full h-full overflow-visible group-hover/map:rotate-6 transition-transform duration-700"
          aria-hidden="true"
        >
          <defs>
            <filter id="portal-spark-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="1.4" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <radialGradient id="portal-inner-glow">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx={CX} cy={CY} r={PORTAL_RADIUS + 8} fill="url(#portal-inner-glow)" />
          {/* Anillo punteado tenue */}
          <circle
            cx={CX}
            cy={CY}
            r={PORTAL_RADIUS}
            fill="none"
            stroke="#F59E0B"
            strokeOpacity="0.22"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray="0.01 3.27"
          />
          {/* Vuelta completa tenue: el portal se ve vivo aunque el avance sea bajo */}
          <g opacity="0.22">
            {[0, 180].map((offset) => (
              <g key={offset} transform={`rotate(${offset} ${CX} ${CY})`}>
                {PORTAL_SPARKS.filter(([, angle]) => offset === 0 || angle + offset <= 360).map(([d, , color, opacity, width, isStroke], i) =>
                  isStroke ? (
                    <path key={i} d={d} stroke={color} strokeOpacity={opacity} strokeWidth={width} strokeLinecap="round" fill="none" />
                  ) : (
                    <path key={i} d={d} fill={color} fillOpacity={opacity} />
                  )
                )}
              </g>
            ))}
          </g>
          {/* Avance real, brillante */}
          <g filter="url(#portal-spark-glow)">
            {copies.map(({ offset, sparks }) => (
              <g key={offset} transform={`rotate(${offset} ${CX} ${CY})`}>
                {sparks.map(([d, , color, opacity, width, isStroke], i) =>
                  isStroke ? (
                    <path key={i} d={d} stroke={color} strokeOpacity={opacity} strokeWidth={width} strokeLinecap="round" fill="none" />
                  ) : (
                    <path key={i} d={d} fill={color} fillOpacity={opacity} />
                  )
                )}
              </g>
            ))}
          </g>
          {/* Punto de avance */}
          <circle cx={dot.x} cy={dot.y} r="4.5" fill="#FFFFFF" style={{ filter: 'drop-shadow(0 0 6px #FDE68A)' }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display font-semibold text-[11px] md:text-[13px] tracking-[0.2em] text-white/80">{kicker}</span>
          <span
            className={`font-display font-bold leading-none text-white mt-0.5 text-center max-w-[78%] ${
              value.length <= 2 ? 'text-[34px] md:text-[42px]' : 'text-[15px] md:text-[18px]'
            }`}
          >
            {value}
          </span>
        </div>
      </div>

      <div className="absolute inset-x-4 bottom-4 md:inset-x-6 md:bottom-6">
        <span className="block font-display font-bold text-[19px] md:text-[24px] text-white">Mapa del UCM</span>
        {currentTitle && (
          <span className="block mt-1 font-sans text-[11px] text-white/70 truncate">Estás aquí: {currentTitle}</span>
        )}
      </div>
    </button>
  );
};
