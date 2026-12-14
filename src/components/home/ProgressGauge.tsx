import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { SMOOTH_EASE } from '../../utils/motion';

interface ProgressGaugeProps {
  watched: number;
  total: number;
  percentage: number;
}

// Geometría del medidor (Figma · "Medidor de progreso"): semicírculo de 353 px de ancho.
const W = 353;
const CX = W / 2;
const CY = 198;
const R_BAND = 150; // radio medio de la banda de progreso
const BAND = 46; // grosor de la banda
const R_TICKS_OUT = 119;

const polar = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: CX - r * Math.cos(a), y: CY - r * Math.sin(a) };
};

const arcPath = (r: number) => {
  const s = polar(r, 0);
  const e = polar(r, 180);
  return `M ${s.x} ${s.y} A ${r} ${r} 0 0 1 ${e.x} ${e.y}`;
};

// Marcas cada 6°, mayores cada 30°
const TICKS = Array.from({ length: 31 }, (_, i) => i * 6);

/** Medidor semicircular de progreso total del UCM. */
export const ProgressGauge: React.FC<ProgressGaugeProps> = ({ watched, total, percentage }) => {
  const pct = Math.max(0, Math.min(100, percentage));
  const isInitialMount = useRef(true);

  useEffect(() => {
    isInitialMount.current = false;
  }, []);

  return (
    <div className="relative w-full max-w-[353px] mx-auto select-none">
      {/* Brillo rojo detrás del dial */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 -translate-x-1/2 top-10 w-[85%] h-[80%] rounded-full blur-[30px] pointer-events-none"
        style={{ background: 'radial-gradient(closest-side, rgba(200,29,37,0.35), rgba(200,29,37,0))' }}
      />

      <svg viewBox={`0 0 ${W} 222`} className="relative w-full h-auto" role="img" aria-label={`${pct}% del UCM visto`}>
        <defs>
          <linearGradient id="gauge-red" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#C81D25" />
            <stop offset="100%" stopColor="#E62429" />
          </linearGradient>
          <linearGradient id="gauge-glass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.10" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.03" />
          </linearGradient>
        </defs>

        {/* Banda glass */}
        <path d={arcPath(R_BAND)} fill="none" stroke="url(#gauge-glass)" strokeWidth={BAND} strokeLinecap="round" />
        <path d={arcPath(R_BAND + BAND / 2)} fill="none" stroke="#FFFFFF" strokeOpacity={0.18} strokeWidth={1} />
        <path d={arcPath(R_BAND - BAND / 2)} fill="none" stroke="#FFFFFF" strokeOpacity={0.1} strokeWidth={1} />

        {/* Progreso */}
        {pct > 0 && (
          <motion.path
            d={arcPath(R_BAND)}
            fill="none"
            stroke="url(#gauge-red)"
            strokeWidth={BAND}
            strokeLinecap="round"
            pathLength={100}
            initial={{ strokeDasharray: '0 100' }}
            animate={{ strokeDasharray: `${pct} 100` }}
            transition={{
              duration: isInitialMount.current ? 1.75 : 1.1,
              delay: isInitialMount.current ? 0.52 : 0,
              ease: SMOOTH_EASE,
            }}
          />
        )}

        {/* Marcas */}
        {TICKS.map((deg) => {
          const major = deg % 30 === 0;
          const a = polar(R_TICKS_OUT, deg);
          const b = polar(R_TICKS_OUT - (major ? 12 : 6), deg);
          return (
            <line
              key={deg}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="#FFFFFF"
              strokeOpacity={major ? 0.5 : 0.2}
              strokeWidth={major ? 2 : 1}
              strokeLinecap="round"
            />
          );
        })}
      </svg>

      {/* Centro */}
      <div className="absolute inset-x-0 bottom-1 flex flex-col items-center">
        <span className="font-display font-extrabold text-white text-[48px] leading-none tracking-tight">
          {pct}%
        </span>
        <span className="mt-2.5 font-sans font-bold text-[13px] text-zinc-300">
          {watched} de {total} vistos
        </span>
      </div>
    </div>
  );
};
