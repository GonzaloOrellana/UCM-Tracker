import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, ChevronDown, Check, X } from 'lucide-react';
import { useMCU } from '../context/MCUContext';
import { MediaType, NavView, OrderMode } from '../types/mcu';

interface FilterBarProps {
  view: NavView;
  onSelectView: (view: NavView) => void;
}

const TYPE_TABS = [
  { view: 'movies', type: 'movie', label: 'Películas', gem: '/gema-de-realidad.png', glow: '#FB7185', stat: 'movies', noun: 'película' },
  { view: 'series', type: 'series', label: 'Series', gem: '/gema-de-la-mente.png', glow: '#FBBF24', stat: 'series', noun: 'serie' },
  { view: 'specials', type: 'special', label: 'Especiales', gem: '/gema-del-espacio.png', glow: '#38BDF8', stat: 'specials', noun: 'especial' },
] as const;

const ORDER_OPTIONS: { value: OrderMode; label: string }[] = [
  { value: 'recommended', label: 'Recomendado' },
  { value: 'release', label: 'De estreno' },
  { value: 'chronological', label: 'Cronológico' },
];

/**
 * Cabecera del Catálogo (Figma · "Catálogo"): título, selector por tipo con gemas,
 * buscador glass, chips de filtro rápido y orden.
 */
export const FilterBar: React.FC<FilterBarProps> = ({ view, onSelectView }) => {
  const { filters, setFilters, stats, availableItems } = useMCU();
  const [orderOpen, setOrderOpen] = useState(false);
  const orderRef = useRef<HTMLDivElement>(null);

  // Sin tipo elegido (vista "catalog") se ven películas, series y especiales juntas
  const activeTab = TYPE_TABS.find((t) => t.view === view);

  // Fases que existen para este tipo
  const phases = useMemo(() => {
    const set = new Set<string>();
    availableItems.forEach((i) => {
      if ((!activeTab || i.tipo === (activeTab.type as MediaType)) && /^Fase \d+$/.test(i.fase)) set.add(i.fase);
    });
    return [...set].sort((a, b) => parseInt(a.slice(5), 10) - parseInt(b.slice(5), 10));
  }, [availableItems, activeTab]);

  // Si la fase elegida no existe en este tipo, se limpia
  useEffect(() => {
    if (filters.phase !== 'all' && !phases.includes(filters.phase)) setFilters({ phase: 'all' });
  }, [phases, filters.phase, setFilters]);

  useEffect(() => {
    if (!orderOpen) return;
    const close = (e: MouseEvent) => {
      if (orderRef.current && !orderRef.current.contains(e.target as Node)) setOrderOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [orderOpen]);

  const noQuickFilter =
    !activeTab && filters.status === 'all' && filters.priority === 'all' && filters.phase === 'all';

  const chips: { key: string; label: string; active: boolean; onClick: () => void }[] = [
    {
      key: 'all',
      label: 'Todas',
      active: noQuickFilter,
      onClick: () => {
        setFilters({ status: 'all', priority: 'all', phase: 'all' });
        if (activeTab) onSelectView('catalog');
      },
    },
    {
      key: 'unwatched',
      label: 'Pendientes',
      active: filters.status === 'unwatched',
      onClick: () => setFilters({ status: filters.status === 'unwatched' ? 'all' : 'unwatched' }),
    },
    {
      key: 'watched',
      label: 'Vistas',
      active: filters.status === 'watched',
      onClick: () => setFilters({ status: filters.status === 'watched' ? 'all' : 'watched' }),
    },
    {
      key: 'esencial',
      label: 'Esenciales',
      active: filters.priority === 'esencial',
      onClick: () => {
        const hasOtherFilters = Boolean(activeTab) || filters.status !== 'all' || filters.phase !== 'all';
        const nextPriority = filters.priority === 'esencial' && !hasOtherFilters ? 'all' : 'esencial';
        setFilters({ priority: nextPriority, status: 'all', phase: 'all', type: 'all' });
        if (activeTab) onSelectView('catalog');
      },
    },
    ...phases.map((phase) => ({
      key: phase,
      label: phase,
      active: filters.phase === phase,
      onClick: () => setFilters({ phase: filters.phase === phase ? 'all' : phase }),
    })),
  ];

  const orderLabel = ORDER_OPTIONS.find((o) => o.value === filters.order)?.label ?? 'Recomendado';

  const orderControl = (
    <div ref={orderRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOrderOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={orderOpen}
        className="flex items-center gap-1 cursor-pointer text-[12px] lg:text-[13px] py-1"
      >
        <span className="font-sans text-white/50">Orden:</span>
        <span className="font-display font-bold text-white/90">{orderLabel}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-white/90 transition-transform ${orderOpen ? 'rotate-180' : ''}`} />
      </button>
      {orderOpen && (
        <ul
          role="listbox"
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
        </ul>
      )}
    </div>
  );

  return (
    <div className="mb-6 lg:mb-8">
      {/* Título + selector por tipo */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:gap-6">
        <h1 className="font-display font-bold text-white text-[32px] md:text-[34px] lg:text-[40px] leading-tight">
          Catálogo
        </h1>
        <div className="grid grid-cols-3 gap-1 p-1.5 md:p-0 rounded-[22px] md:w-[350px] lg:w-[532px]">
          {TYPE_TABS.map((t) => {
            const active = t.view === activeTab?.view;
            const s = stats[t.stat];
            return (
              <button
                key={t.view}
                type="button"
                onClick={() => onSelectView(active ? 'catalog' : t.view)}
                title={active ? `Ver todos los tipos` : `Ver solo ${t.label.toLowerCase()}`}
                aria-pressed={active}
                className={`h-14 lg:h-[58px] rounded-[17px] flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                  active ? 'glass-active shadow-lg' : 'border border-transparent hover:bg-white/5'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <span className="relative w-5 h-5 shrink-0">
                    <span
                      aria-hidden="true"
                      className="absolute inset-[1px] rounded-full blur-[8px]"
                      style={{ backgroundColor: t.glow, opacity: active ? 0.5 : 0.25 }}
                    />
                    <img src={t.gem} alt="" className={`relative w-5 h-5 object-contain ${active ? '' : 'opacity-60'}`} />
                  </span>
                  <span className={`font-display font-bold text-[13px] text-white ${active ? '' : 'opacity-60'}`}>
                    {t.label}
                  </span>
                </span>
                <span className={`font-display font-semibold text-[11px] text-white ${active ? 'opacity-75' : 'opacity-45'}`}>
                  {s.watched}/{s.total}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Buscador + chips + orden */}
      <div className="mt-4 md:mt-6 lg:mt-7 flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-4">
        <label className="glass-panel rounded-full h-[46px] flex items-center gap-2.5 px-4 lg:w-[220px] xl:w-[280px] 2xl:w-[400px] shrink-0">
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
        </label>

        <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-4 flex-1 min-w-0">
          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5 md:mx-0 md:px-0 flex-1 min-w-0">
            {chips.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={c.onClick}
                aria-pressed={c.active}
                className={`h-9 px-4 rounded-full shrink-0 font-display text-[13px] cursor-pointer transition-colors ${
                  c.active ? 'glass-chip-active font-bold' : 'glass-chip text-white/80 font-semibold hover:bg-white/10'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
          {orderControl}
        </div>
      </div>
    </div>
  );
};
