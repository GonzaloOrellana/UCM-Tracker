import React from 'react';
import { MCUPriority } from '../../types/mcu';

export interface PriorityInfo {
  icon: string;
  label: string;
  tooltip: string;
  pillClasses: string;
  textClasses: string;
  modalPillClasses: string;
  dotClasses: string;
}

export const PRIORITY_CONFIG: Record<MCUPriority, PriorityInfo> = {
  esencial: {
    icon: '🔥',
    label: 'Esencial',
    tooltip: 'Esencial: Sin esto perdés una parte importante de la experiencia.',
    pillClasses: 'tactile-priority-esencial',
    textClasses: 'text-red-400',
    modalPillClasses: 'bg-red-500/15 border-red-400/30 text-red-300',
    dotClasses: 'bg-[#EF4444] shadow-[0_0_8px_rgba(239,68,68,0.85)]',
  },
  recomendada: {
    icon: '🟢',
    label: 'Recomendada',
    tooltip: 'Recomendada: Importante para personajes o historia.',
    pillClasses: 'tactile-priority-recomendada',
    textClasses: 'text-emerald-400',
    modalPillClasses: 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300',
    dotClasses: 'bg-[#10B981] shadow-[0_0_8px_rgba(16,185,129,0.85)]',
  },
  complementaria: {
    icon: '🟡',
    label: 'Complementaria',
    tooltip: 'Complementaria: Aporta contexto, pero no es fundamental.',
    pillClasses: 'tactile-priority-complementaria',
    textClasses: 'text-amber-400',
    modalPillClasses: 'bg-amber-500/15 border-amber-400/30 text-amber-300',
    dotClasses: 'bg-[#F59E0B] shadow-[0_0_8px_rgba(245,158,11,0.85)]',
  },
  opcional: {
    icon: '⚪',
    label: 'Opcional',
    tooltip: 'Opcional: Principalmente para completar el universo.',
    pillClasses: 'tactile-priority-opcional',
    textClasses: 'text-zinc-300',
    modalPillClasses: 'bg-white/[0.08] border-white/[0.16] text-zinc-300',
    dotClasses: 'bg-zinc-400',
  },
};

interface PriorityBadgeProps {
  priority?: MCUPriority;
  variant?: 'card' | 'modal';
  className?: string;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = React.memo(({
  priority,
  variant = 'card',
  className = '',
}) => {
  if (!priority) return null;

  const config = PRIORITY_CONFIG[priority];
  if (!config) return null;

  if (variant === 'modal') {
    // Solo el texto en el color de su prioridad, sin contenedor ni punto
    return (
      <span
        className={`font-display text-[11px] md:text-xs font-bold tracking-[0.16em] uppercase ${config.textClasses} ${className}`}
        title={config.tooltip}
      >
        {config.label}
      </span>
    );
  }

  // Default 'card' variant: compact icon, expands on hover
  return (
    <div
      title={config.tooltip}
      className={`absolute top-2.5 left-2.5 z-20 h-[22px] w-[22px] sm:group-hover:w-auto p-0 sm:group-hover:px-2 flex items-center justify-center gap-1 rounded-full text-[8.5px] font-sans font-bold tracking-tight uppercase tactile-priority-pill transition-all duration-300 max-w-[calc(100%-3rem)] ${config.pillClasses} ${className}`}
    >
      <span className="text-[11px] leading-none flex items-center justify-center shrink-0">
        {config.icon}
      </span>
      <span className="hidden sm:group-hover:inline transition-all duration-200 truncate">
        {config.label}
      </span>
    </div>
  );
});
