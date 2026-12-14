import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronDown, Check, X } from 'lucide-react';
import { useMCU } from '../context/MCUContext';
import { MCUPriority, NavView, OrderMode } from '../types/mcu';
import { SMOOTH_EASE, fadeUp } from '../utils/motion';

interface FilterBarProps {
  view: NavView;
  onSelectView: (view: NavView) => void;
}

const TYPE_TABS = [
  { view: 'movies', type: 'movie', label: 'Películas', gem: '/gema-de-realidad.webp', glow: '#FB7185', stat: 'movies', noun: 'película' },
  { view: 'series', type: 'series', label: 'Series', gem: '/gema-de-la-mente.webp', glow: '#FBBF24', stat: 'series', noun: 'serie' },
  { view: 'specials', type: 'special', label: 'Especiales', gem: '/gema-del-espacio.webp', glow: '#38BDF8', stat: 'specials', noun: 'especial' },
] as const;

const PRIORITY_FILTERS: {
  value: MCUPriority;
  label: string;
}[] = [
  { value: 'esencial', label: 'Esencial' },
  { value: 'recomendada', label: 'Recomendada' },
  { value: 'complementaria', label: 'Complementaria' },
  { value: 'opcional', label: 'Opcional' },
];

const ORDER_OPTIONS: { value: OrderMode; label: string }[] = [
  { value: 'recommended', label: 'Recomendado' },
  { value: 'release', label: 'De estreno' },
  { value: 'chronological', label: 'Cronológico' },
];

/**
 * Cabecera del Catálogo (Figma · "Catálogo"): título, selector por tipo con gemas,
 * buscador glass, filtros por prioridad/pendientes y orden.
 */
export const FilterBar: React.FC<FilterBarProps> = ({ view, onSelectView }) => {
  const { filters, setFilters, stats } = useMCU();
  const [orderOpen, setOrderOpen] = useState(false);
  const orderRef = useRef<HTMLDivElement>(null);

  // Sin tipo elegido (vista "catalog") se ven películas, series y especiales juntas
  const activeTab = TYPE_TABS.find((t) => t.view === view);

  // Limpiar filtros obsoletos (fase o vistas) si quedaron activos en memoria
  useEffect(() => {
    if (filters.phase !== 'all' || filters.status === 'watched') {
      setFilters({
        phase: 'all',
        status: filters.status === 'watched' ? 'all' : filters.status,
      });
    }
  }, [filters.phase, filters.status, setFilters]);

  useEffect(() => {
    if (!orderOpen) return;
    const close = (e: MouseEvent) => {
      if (orderRef.current && !orderRef.current.contains(e.target as Node)) setOrderOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [orderOpen]);

  const isPendingActive = filters.status === 'unwatched';
  const orderLabel = ORDER_OPTIONS.find((o) => o.value === filters.order)?.label ?? 'Recomendado';

  const orderControl = (
    <motion.div
      ref={orderRef}
      {...fadeUp(0.6, { y: 14, duration: 0.95 })}
      className="relative shrink-0"
    >
      <button
        type="button"
        onClick={() => setOrderOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={orderOpen}
        className="flex items-center gap-1 cursor-pointer text-[12px] lg:text-[13px] py-1"
      >
        <span className="font-sans text-white/50">Orden:</span>
        <span className="font-display font-bold text-white/90">{orderLabel}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-white/90 transition-transform duration-300 ${orderOpen ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {orderOpen && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.32, ease: SMOOTH_EASE }}
            className="absolute z-30 mt-2 left-0 md:left-auto md:right-0 min-w-[180px] glass-panel rounded-2xl p-1.5 shadow-2xl"
          >
            {ORDER_OPTIONS.map((o) => (
              <li key={o.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={filters.order === o.value}
                  onClick={() => {
                    setFilters({ order: o.value });
                    setOrderOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-left font-display text-[13px] cursor-pointer transition-colors ${
                    filters.order === o.value ? 'bg-white/15 text-white font-bold' : 'text-white/75 hover:bg-white/10'
                  }`}
                >
                  {o.label}
                  {filters.order === o.value && <Check className="w-4 h-4" />}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.div>
  );

  return (
    <div className="mb-6 lg:mb-8">
      {/* Título + selector por tipo */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:gap-6">
        <motion.h1
          {...fadeUp(0.06, { y: 18, duration: 1.0 })}
          className="font-display font-bold text-white text-[32px] md:text-[34px] lg:text-[40px] leading-tight"
        >
          Catálogo
        </motion.h1>
        <div className="grid grid-cols-3 gap-1 p-1.5 md:p-0 rounded-[22px] md:w-[350px] lg:w-[532px]">
          {TYPE_TABS.map((t, idx) => {
            const active = t.view === activeTab?.view;
            const s = stats[t.stat];
            return (
              <motion.button
                key={t.view}
                {...fadeUp(0.16 + idx * 0.09, { y: 16, duration: 0.95 })}
                type="button"
                onClick={() => onSelectView(active ? 'catalog' : t.view)}
                title={active ? `Ver todos los tipos` : `Ver solo ${t.label.toLowerCase()}`}
                aria-pressed={active}
                className="relative h-14 lg:h-[58px] rounded-[17px] flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors border border-transparent hover:bg-white/5"
              >
                {active && (
                  <motion.span
                    layoutId="catalog-type-pill"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    aria-hidden="true"
                    transition={{ duration: 0.48, ease: SMOOTH_EASE }}
                    className="absolute inset-0 rounded-[17px] glass-active shadow-lg"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <span className="relative w-5 h-5 shrink-0">
                    <span
                      aria-hidden="true"
                      className="absolute -inset-1.5 rounded-full pointer-events-none transition-opacity duration-300"
                      style={{
                        background: `radial-gradient(closest-side, ${t.glow} 0%, transparent 100%)`,
                        opacity: active ? 0.5 : 0.25,
                      }}
                    />
                    <img
                      src={t.gem}
                      alt=""
                      decoding="async"
                      className={`relative w-5 h-5 object-contain transition-opacity duration-300 ${active ? '' : 'opacity-60'}`}
                    />
                  </span>
                  <span className={`font-display font-bold text-[13px] text-white transition-opacity duration-300 ${active ? '' : 'opacity-60'}`}>
                    {t.label}
                  </span>
                </span>
                <span className={`relative z-10 font-display font-semibold text-[11px] text-white transition-opacity duration-300 ${active ? 'opacity-75' : 'opacity-45'}`}>
                  {s.watched}/{s.total}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Buscador + chips + orden */}
      <div className="mt-4 md:mt-6 lg:mt-7 flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-4">
        <motion.label
          {...fadeUp(0.28, { y: 16, duration: 0.95 })}
          className="glass-panel rounded-full h-[46px] flex items-center gap-2.5 px-4 lg:w-[220px] xl:w-[280px] 2xl:w-[400px] shrink-0"
        >
          <Search className="w-[18px] h-[18px] text-white/60 shrink-0" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => setFilters({ search: e.target.value })}
            placeholder={`Buscar ${activeTab?.noun ?? 'producción'}…`}
            aria-label={`Buscar ${activeTab?.noun ?? 'producción'}`}
            className="flex-1 min-w-0 bg-transparent outline-none border-none font-sans text-[14px] text-white placeholder:text-white/45"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => setFilters({ search: '' })}
              aria-label="Borrar búsqueda"
              className="text-white/60 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </motion.label>

        <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-4 flex-1 min-w-0">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar -mx-5 px-5 md:mx-0 md:px-0 flex-1 min-w-0">
            {PRIORITY_FILTERS.map((p, idx) => {
              const active = filters.priority === p.value;
              return (
                <motion.button
                  key={p.value}
                  {...fadeUp(0.36 + idx * 0.06, { y: 14, duration: 0.9 })}
                  type="button"
                  onClick={() => setFilters({ priority: active ? 'all' : p.value, phase: 'all' })}
                  aria-pressed={active}
                  className={`relative h-9 px-3.5 rounded-full shrink-0 flex items-center font-display text-[13px] cursor-pointer transition-colors ${
                    active ? 'text-[#12131A] font-bold' : 'text-white/65 font-semibold hover:text-white'
                  }`}
                >
                  <AnimatePresence>
                    {active && (
                      <motion.span
                        layoutId="catalog-priority-pill"
                        initial={{ opacity: 0, scale: 0.92 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.92 }}
                        aria-hidden="true"
                        transition={{ duration: 0.42, ease: SMOOTH_EASE }}
                        className="absolute inset-0 rounded-full glass-chip-active"
                      />
                    )}
                  </AnimatePresence>
                  <span className="relative z-10">{p.label}</span>
                </motion.button>
              );
            })}

            <motion.span
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.52, ease: SMOOTH_EASE }}
              className="w-px h-4 bg-white/15 mx-1 shrink-0"
            />

            <motion.button
              {...fadeUp(0.54, { y: 14, duration: 0.9 })}
              type="button"
              onClick={() => setFilters({ status: isPendingActive ? 'all' : 'unwatched', phase: 'all' })}
              aria-pressed={isPendingActive}
              className={`relative h-9 px-3.5 rounded-full shrink-0 flex items-center font-display text-[13px] cursor-pointer transition-colors ${
                isPendingActive ? 'text-[#12131A] font-bold' : 'text-white/65 font-semibold hover:text-white'
              }`}
            >
              <AnimatePresence>
                {isPendingActive && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    aria-hidden="true"
                    transition={{ duration: 0.35, ease: SMOOTH_EASE }}
                    className="absolute inset-0 rounded-full glass-chip-active"
                  />
                )}
              </AnimatePresence>
              <span className="relative z-10">Pendientes</span>
            </motion.button>
          </div>
          {orderControl}
        </div>
      </div>
    </div>
  );
};
