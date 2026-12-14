import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useMCU } from '../context/MCUContext';
import { MCUItem, NavView } from '../types/mcu';
import { ProgressGauge } from '../components/home/ProgressGauge';
import { GemMetrics } from '../components/home/GemMetrics';
import { NextUpStack } from '../components/home/NextUpStack';
import { DoomsdayPortalCard, MapPortalCard } from '../components/home/PortalCards';
import { UpcomingReleases } from '../components/home/UpcomingReleases';
import { PREP_MILESTONES } from '../data/doomsdayData';
import { fadeUp } from '../utils/motion';

interface DashboardViewProps {
  onNavigate: (view: NavView) => void;
}

// Especiales que sí entran en "Siguiente en tu lista"
const ALLOWED_SPOTLIGHT_SPECIAL_IDS = new Set(['guardians-galaxy-holiday-special', 'punisher-one-last-kill']);

/** Nombre corto de una saga sin fase numerada, para el portal del mapa y el saludo. */
const shortGroupName = (group?: string): string => {
  if (!group) return "UCM";
  const map: Record<string, string> = {
    "Saga The Defenders": "Defenders",
    "Saga X-Men": "X-Men",
    "Saga Spider-Man": "Spider-Man",
    "Saga Los 4 Fantásticos": "4 Fantásticos",
    "Multiverso Animado": "Animado",
    "Serie ABC": "ABC",
    "Especiales UCM": "Especiales",
  };
  return map[group] ?? group.replace(/^Saga /, "");
};

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate }) => {
  const { stats, settings, openDetailModal, availableItems, upcomingItems, watchedIds, toggleWatched, items } =
    useMCU();

  // Pendientes en orden recomendado
  const nextUpList = useMemo<MCUItem[]>(
    () =>
      availableItems
        .filter((item) => {
          if (watchedIds.has(item.id)) return false;
          if (item.tipo === 'special' && !ALLOWED_SPOTLIGHT_SPECIAL_IDS.has(item.id)) return false;
          return true;
        })
        .sort(
          (a, b) => (a.ordenRecomendado ?? a.ordenCronologico) - (b.ordenRecomendado ?? b.ordenCronologico)
        ),
    [availableItems, watchedIds]
  );

  const [nextUpIndex, setNextUpIndex] = useState(0);
  useEffect(() => {
    if (nextUpIndex > 0 && nextUpIndex >= nextUpList.length) setNextUpIndex(Math.max(0, nextUpList.length - 1));
  }, [nextUpList.length, nextUpIndex]);

  const current = nextUpList[nextUpIndex];
  // Grupo del título actual: una fase numerada ("Fase 4") o una saga aparte ("Saga The Defenders").
  const currentGroup = current?.fase;
  const phaseNumber = currentGroup?.match(/^Fase (\d+)$/)?.[1];
  const portalLabel = phaseNumber
    ? { kicker: "FASE", value: phaseNumber }
    : { kicker: "SAGA", value: shortGroupName(currentGroup) };

  // Avance de "Camino a Doomsday": imprescindibles vistas (ambas partes cuando son dos)
  const doomsdayPct = useMemo(() => {
    const done = PREP_MILESTONES.filter(
      (m) => watchedIds.has(m.productionId) && (!m.additionalProductionId || watchedIds.has(m.additionalProductionId))
    ).length;
    return PREP_MILESTONES.length ? Math.round((done / PREP_MILESTONES.length) * 100) : 0;
  }, [watchedIds]);

  const question = !current
    ? '¡Completaste el UCM!'
    : phaseNumber
      ? `¿Seguimos con la Fase ${phaseNumber}?`
      : currentGroup
        ? `¿Seguimos con ${shortGroupName(currentGroup)}?`
        : '¿Seguimos con tu maratón?';

  const handleMarkWatched = useCallback((item: MCUItem) => toggleWatched(item.id), [toggleWatched]);
  const handleNavigateUpcoming = useCallback(() => onNavigate('upcoming'), [onNavigate]);
  const handleNavigateDoomsday = useCallback(() => onNavigate('doomsday'), [onNavigate]);
  const handleNavigateRoadmap = useCallback(() => onNavigate('roadmap'), [onNavigate]);

  return (
    <div className="select-none w-full max-w-[1376px] 3xl:max-w-[1720px] mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 md:gap-6 lg:gap-x-12 lg:gap-y-6">
        {/* Saludo + medidor + gemas */}
        <div className="lg:col-span-4 flex flex-col gap-5 md:gap-6 lg:justify-center lg:px-7">
          <motion.div {...fadeUp(0.08, { y: 20, duration: 1.05 })} className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="md:hidden w-11 h-11 rounded-full overflow-hidden border border-white/25 bg-white/10 shrink-0 cursor-pointer"
              aria-label="Mi perfil"
            >
              {settings.profilePicUrl ? (
                <img src={settings.profilePicUrl} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="text-sm font-semibold text-white">{settings.userName.charAt(0).toUpperCase()}</span>
              )}
            </button>
            <div className="min-w-0">
              <p className="font-sans font-bold text-[13px] md:text-sm text-zinc-400 truncate">Hola, {settings.userName}</p>
              <h1 className="font-display font-bold text-[20px] md:text-[26px] text-white leading-tight">{question}</h1>
            </div>
          </motion.div>
          <motion.div {...fadeUp(0.22, { y: 24, duration: 1.1 })} className="mt-1 md:mt-4 lg:mt-14">
            <ProgressGauge watched={stats.watched} total={stats.total} percentage={stats.percentage} />
          </motion.div>
          <div className="mt-0 lg:mt-5">
            <GemMetrics stats={stats} onNavigate={onNavigate} baseDelay={0.4} />
          </div>
        </div>

        {/* Siguiente en tu lista */}
        <div className="lg:col-span-8 md:self-center lg:self-stretch">
          <NextUpStack
            list={nextUpList}
            index={nextUpIndex}
            onChangeIndex={setNextUpIndex}
            onMarkWatched={handleMarkWatched}
            onOpenDetail={openDetailModal}
            onNavigateUpcoming={handleNavigateUpcoming}
            baseDelay={0.3}
          />
        </div>

        {/* Accesos: Doomsday y Mapa */}
        <div className="grid grid-cols-2 gap-3 md:gap-6 md:col-span-2 lg:col-span-6">
          <motion.div {...fadeUp(0.52, { y: 24, scale: 0.98, duration: 1.1 })}>
            <DoomsdayPortalCard
              percentage={doomsdayPct}
              imageUrl="/doomsday-card.webp"
              onClick={handleNavigateDoomsday}
            />
          </motion.div>
          <motion.div {...fadeUp(0.68, { y: 24, scale: 0.98, duration: 1.1 })}>
            <MapPortalCard
              kicker={portalLabel.kicker}
              value={portalLabel.value}
              currentTitle={current?.titulo}
              onClick={handleNavigateRoadmap}
            />
          </motion.div>
        </div>

        {/* Próximos estrenos */}
        <div className="md:col-span-2 lg:col-span-6 min-w-0">
          <UpcomingReleases items={upcomingItems} onOpenDetail={openDetailModal} baseDelay={0.78} />
        </div>
      </div>
    </div>
  );
};
