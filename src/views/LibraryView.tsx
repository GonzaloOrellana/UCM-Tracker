import React from 'react';
import { useMCU } from '../context/MCUContext';
import { MCUGrid } from '../components/MCUGrid';
import { FilterBar } from '../components/FilterBar';
import { ScrollToTopButton } from '../components/ScrollToTopButton';
import { MCUItem, NavView } from '../types/mcu';
import { countsForProgress } from '../data/productions';

interface LibraryViewProps {
  view: NavView;
  onSelectView: (view: NavView) => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({ view, onSelectView }) => {
  const { filteredItems, availableItems, watchedIds, openDetailModal } = useMCU();

  // "catalog" muestra los tres tipos; movies/series/specials acotan a uno
  const targetType = view === 'movies' ? 'movie' : view === 'series' ? 'series' : view === 'specials' ? 'special' : null;
  const sectionItems = React.useMemo(
    () => targetType ? filteredItems.filter((item) => item.tipo === targetType) : filteredItems,
    [filteredItems, targetType]
  );

  // "Siguiente": primera pendiente de este tipo en orden recomendado
  const nextId = React.useMemo(
    () =>
      availableItems
        .filter((i) => (!targetType || i.tipo === targetType) && countsForProgress(i) && !watchedIds.has(i.id))
        .sort(
          (a, b) => (a.ordenRecomendado ?? a.ordenCronologico) - (b.ordenRecomendado ?? b.ordenCronologico)
        )[0]?.id,
    [availableItems, watchedIds, targetType]
  );

  const handleOpenDetail = React.useCallback((item: MCUItem) => openDetailModal(item), [openDetailModal]);

  return (
    <div className="w-full max-w-[1376px] 3xl:max-w-[1720px] mx-auto">
      <FilterBar view={view} onSelectView={onSelectView} />

      <MCUGrid items={sectionItems} nextId={nextId} onOpenDetail={handleOpenDetail} />

      <ScrollToTopButton />
    </div>
  );
};
