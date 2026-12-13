import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { MCUItem } from '../types/mcu';

interface MCUCardProps {
  item: MCUItem;
  isWatched: boolean;
  /** Primera pendiente en orden recomendado */
  isNext?: boolean;
  onOpenDetail: (item: MCUItem) => void;
  onToggleWatched: (id: string) => void;
}

const PRIORITY_DOT: Record<string, { color: string; label: string }> = {
  esencial: { color: '#EF4444', label: 'Esencial' },
  recomendada: { color: '#10B981', label: 'Recomendada' },
  complementaria: { color: '#F59E0B', label: 'Complementaria' },
  opcional: { color: '#A1A1AA', label: 'Opcional' },
};

export const PHASE_COLORS: Record<string, string> = {
  'Fase 1': '#00A8FF',
  'Fase 2': '#38BDF8',
  'Fase 3': '#60A5FA',
  'Fase 4': '#C084FC',
  'Fase 5': '#F472B6',
  'Fase 6': '#A855F7',
};

/** Póster del Catálogo (Figma · "Póster"): visto en blanco y negro con check rojo. */
export const MCUCard = React.memo<MCUCardProps>(({ item, isWatched, isNext = false, onOpenDetail, onToggleWatched }) => {
  const [imageError, setImageError] = useState(false);
  const priority = item.prioridad ? PRIORITY_DOT[item.prioridad] : undefined;

  return (
    <div onClick={() => onOpenDetail(item)} className="flex flex-col cursor-pointer select-none group min-w-0">
      <div
        className={`relative aspect-[2/3] w-full rounded-[20px] overflow-hidden bg-[#1A1B26] transition-shadow duration-300 ${
          isNext
            ? 'border-2 border-[#E62429] shadow-[0_0_22px_rgba(230,36,41,0.45)]'
            : 'border border-white/[0.12] group-hover:shadow-[0_12px_30px_-8px_rgba(0,0,0,0.8)]'
        }`}
      >
        {!imageError ? (
          <img
            src={item.urlPoster}
            alt={item.titulo}
            onError={() => setImageError(true)}
            loading="lazy"
            className={`w-full h-full object-cover transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 ${
              isWatched ? 'poster-watched' : ''
            }`}
          />
        ) : (
          <div className="w-full h-full p-4 flex items-center justify-center text-center">
            <span className="font-display text-white text-base font-bold leading-snug">{item.titulo}</span>
          </div>
        )}

        {/* Sombra arriba y abajo para los controles */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 25%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.55) 100%)' }}
        />

        {priority && (
          <span
            title={priority.label}
            aria-label={`Prioridad: ${priority.label}`}
            className="absolute top-3 left-3 w-2.5 h-2.5 rounded-full border-2 border-black/40"
            style={{ backgroundColor: priority.color, boxShadow: `0 0 6px ${priority.color}CC` }}
          />
        )}

        {isNext && (
          <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-[#E62429] font-display font-bold text-[10px] tracking-[0.04em] text-white leading-none">
            SIGUIENTE
          </span>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWatched(item.id);
          }}
          aria-pressed={isWatched}
          aria-label={isWatched ? `Desmarcar ${item.titulo} como vista` : `Marcar ${item.titulo} como vista`}
          title={isWatched ? 'Vista · tocá para desmarcar' : 'Marcar como vista'}
          className={`absolute bottom-2.5 right-2.5 w-[38px] h-[38px] rounded-full flex items-center justify-center cursor-pointer transition-transform active:scale-90 ${
            isWatched
              ? 'bg-gradient-to-b from-[#E62429] to-[#A8151C] border border-white/35 shadow-[0_0_12px_rgba(230,36,41,0.6)] text-white'
              : 'bg-black/45 border border-white/30 backdrop-blur-md text-white/70 hover:text-white'
          }`}
        >
          <Check className="w-[17px] h-[17px]" strokeWidth={3} />
        </button>
      </div>

      <div className="mt-1.5 px-0.5">
        <h3
          className={`font-display font-bold text-[14px] lg:text-[15px] leading-tight truncate ${
            isWatched ? 'text-white/60' : 'text-white'
          }`}
        >
          {item.titulo}
        </h3>
        <p className="mt-1 font-sans text-[11px] text-white/50 truncate">
          <span className="font-bold" style={{ color: PHASE_COLORS[item.fase] ?? '#A1A1AA' }}>
            {item.fase}
          </span>
          {' · '}
          {item.anioLanzamiento}
          {item.fechaEsExacta === false && ' (estimada)'}
        </p>
      </div>
    </div>
  );
});
