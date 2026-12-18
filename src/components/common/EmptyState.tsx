import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { fadeUp } from '../../utils/motion';

/**
 * Estado vacío con la estética del TempPad de la TVA (serie Loki):
 * pantalla ámbar con grilla, texto monoespaciado y el logo de la TVA.
 * El naranja es solo de este cartel; el resto del sitio mantiene su paleta.
 */

const AMBER = '#FF8A2A';
const MONO = { fontFamily: '"VT323", ui-monospace, "Courier New", monospace' };

/** Frases de cabecera; se elige una al azar en cada aparición. */
const HEADERS = ['BÚSQUEDA PODADA', 'RAMA SIN EVENTOS', 'LÍNEA TEMPORAL VACÍA'];

/** Logo de la TVA (vector provisto por Zalo, redibujado en SVG). */
export const TvaLogo: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 1887 800" className={className} role="img" aria-label="TVA">
    <g fill="#FF6409">
      <polygon points="0,0 235,0 0,357" />
      <rect x="236" y="0" width="284" height="800" />
      <polygon points="520,0 980,0 1190,377 960,800" />
      <polygon points="1447,0 1887,800 1425,800 1215,422" />
    </g>
    <g fill="#B73D00">
      <polygon points="1095,0 1398,0 1190,377 1038,102" />
      <polygon points="1215,422 1368,697 1311,800 1008,800" />
    </g>
  </svg>
);

/** Íconos de línea al estilo de la pantalla del TempPad. */
const TimeDoorIcon = () => (
  <svg viewBox="0 0 48 56" className="w-10 h-12" fill="none" stroke={AMBER} strokeWidth="2.2" strokeLinejoin="round">
    <path d="M8 6 L36 2 L36 50 L8 54 Z" />
    <path d="M36 2 L42 6 L42 52 L36 50" />
    <path d="M13 12 L31 9.5 L31 44 L13 47 Z" opacity="0.6" />
  </svg>
);

const FolderIcon = () => (
  <svg viewBox="0 0 56 44" className="w-12 h-10" fill="none" stroke={AMBER} strokeWidth="2.2" strokeLinejoin="round">
    <path d="M4 8 H20 L25 13 H52 V40 H4 Z" />
    <path d="M4 18 H52" opacity="0.6" />
  </svg>
);

const SideMarks = () => (
  <div className="hidden sm:flex flex-col items-center justify-center gap-3 pr-1" aria-hidden="true">
    {['✕', '◆', '●', '✕', '■'].map((m, i) => (
      <span key={i} className="text-[11px] leading-none" style={{ color: AMBER, opacity: 0.7 }}>
        {m}
      </span>
    ))}
  </div>
);

const pad = (n: number) => String(n).padStart(2, '0');

interface EmptyStateProps {
  /** Acción para volver a mostrar resultados (ej.: limpiar filtros). */
  onAction?: () => void;
  actionLabel?: string;
  delay?: number;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ onAction, actionLabel = 'Limpiar filtros', delay = 0.06 }) => {
  const header = useMemo(() => HEADERS[Math.floor(Math.random() * HEADERS.length)], []);
  const stamp = useMemo(() => {
    const d = new Date();
    return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
  }, []);

  return (
    <motion.div {...fadeUp(delay, { y: 20, scale: 0.98, duration: 0.75 })} role="status" className="py-10 sm:py-14 px-1">
      {/* Carcasa del dispositivo */}
      <div className="mx-auto max-w-[560px] rounded-[22px] p-[10px] bg-gradient-to-b from-zinc-500/40 via-zinc-700/40 to-zinc-800/50 border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.55)]">
        {/* Pantalla */}
        <div
          className="relative rounded-[14px] overflow-hidden p-3 sm:p-4"
          style={{
            backgroundColor: '#140904',
            backgroundImage:
              'linear-gradient(rgba(255,138,42,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(255,138,42,0.09) 1px, transparent 1px)',
            backgroundSize: '14px 14px',
            boxShadow: 'inset 0 0 40px rgba(0,0,0,0.85), inset 0 0 90px rgba(255,120,30,0.08)',
          }}
        >
          {/* Scanlines CRT */}
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{ backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.35) 0 1px, transparent 1px 3px)' }}
            aria-hidden="true"
          />

          {/* Marco interno */}
          <div className="relative flex gap-3 sm:gap-4 border-2 rounded-[4px] p-3 sm:p-4" style={{ borderColor: AMBER, ...MONO }}>
            <SideMarks />

            <div className="hidden sm:grid grid-rows-2 gap-4 pr-2" aria-hidden="true">
              <div className="flex flex-col items-center gap-1">
                <TimeDoorIcon />
                <span className="text-[14px] leading-none tracking-wider" style={{ color: AMBER }}>
                  TIMEDOOR
                </span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <FolderIcon />
                <span className="text-[14px] leading-none tracking-wider" style={{ color: AMBER }}>
                  DIRECTORIO
                </span>
              </div>
            </div>

            <div className="flex-1 min-w-0 flex flex-col">
              <p className="text-[22px] sm:text-[26px] leading-[1.05] tracking-wide" style={{ color: AMBER }}>
                {header}
                <span className="opacity-80">////</span>
              </p>
              <p className="text-[22px] sm:text-[26px] leading-[1.05] tracking-wide" style={{ color: AMBER }}>
                <span className="underline underline-offset-4">S</span>ELECCIONÁ PROGRAMA
              </p>

              <p className="mt-2 text-[17px] sm:text-[19px] leading-tight" style={{ color: AMBER, opacity: 0.75 }}>
                0 PRODUCCIONES EN ESTA RAMA. PROBÁ CON OTRA VARIANTE.
              </p>

              <div className="mt-3 flex flex-col items-start gap-1">
                {onAction && (
                  <button
                    type="button"
                    onClick={onAction}
                    className="group text-[22px] sm:text-[24px] leading-none tracking-wide cursor-pointer px-1 -mx-1 rounded-[2px] transition-colors hover:bg-[#FF8A2A] hover:text-[#140904] focus-visible:bg-[#FF8A2A] focus-visible:text-[#140904] outline-none"
                  >
                    <span className="text-[#FF8A2A] group-hover:text-[#140904] group-focus-visible:text-[#140904]">
                      1.{actionLabel.toUpperCase()}
                      <span className="inline-block w-[0.55em] ml-1 animate-pulse">▌</span>
                    </span>
                  </button>
                )}
              </div>

              <div className="mt-auto pt-4 flex items-end justify-between gap-3">
                <span className="text-[13px] sm:text-[15px] leading-none tracking-wider" style={{ color: AMBER, opacity: 0.7 }}>
                  {stamp} &nbsp; 8232.467 // 5751.202
                </span>
                <TvaLogo className="w-16 sm:w-20 h-auto shrink-0" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
