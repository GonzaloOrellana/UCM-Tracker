import React, { useState, useMemo, useDeferredValue } from 'react';
import { FilterState, MCUItem } from '../types/mcu';

export const defaultFilters: FilterState = {
  search: '',
  phase: 'all',
  type: 'all',
  priority: 'all',
  status: 'all',
  order: 'recommended',
};

export function useMCUFilters(items: MCUItem[], watchedIds: Set<string>) {
  const [filters, setFiltersState] = useState<FilterState>(defaultFilters);
  const deferredSearch = useDeferredValue(filters.search);

  const filteredItems = useMemo(() => {
    const trimmedSearch = deferredSearch.trim().toLowerCase();

    return items
      .filter((item) => {
        // Search Query (diferido para que el teclado móvil responda a 60 fps)
        if (trimmedSearch) {
          const matchTitle = item.titulo.toLowerCase().includes(trimmedSearch);
          const matchOriginal = item.tituloOriginal?.toLowerCase().includes(trimmedSearch);
          if (!matchTitle && !matchOriginal) {
            return false;
          }
        }

        // Phase Filter
        if (filters.phase !== 'all' && item.fase !== filters.phase) {
          return false;
        }

        // Type Filter
        if (filters.type !== 'all' && item.tipo !== filters.type) {
          return false;
        }

        // Priority Filter
        if (filters.priority !== 'all' && item.prioridad !== filters.priority) {
          return false;
        }

        // Watched Filter
        if (filters.status === 'watched' && !watchedIds.has(item.id)) {
          return false;
        }
        if (filters.status === 'unwatched' && watchedIds.has(item.id)) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (filters.order === 'chronological') {
          return a.ordenCronologico - b.ordenCronologico;
        }
        if (filters.order === 'recommended') {
          return (a.ordenRecomendado ?? a.ordenCronologico) - (b.ordenRecomendado ?? b.ordenCronologico);
        }
        return a.ordenEstreno - b.ordenEstreno;
      });
  }, [items, deferredSearch, filters.phase, filters.type, filters.priority, filters.status, filters.order, watchedIds]);

  const setFilters = React.useCallback((newFilters: Partial<FilterState>) => {
    setFiltersState((prev) => ({ ...prev, ...newFilters }));
  }, []);

  const resetFilters = React.useCallback(() => {
    setFiltersState(defaultFilters);
  }, []);

  return {
    filters,
    filteredItems,
    setFilters,
    resetFilters,
  };
}
