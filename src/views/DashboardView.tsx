import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useMCU } from '../context/MCUContext';
import { MCUItem, NavView } from '../types/mcu';
import { ProgressGauge } from '../components/home/ProgressGauge';
import { GemMetrics } from '../components/home/GemMetrics';
import { NextUpStack } from '../components/home/NextUpStack';
import { DoomsdayPortalCard, MapPortalCard } from '../components/home/PortalCards';
import { UpcomingReleases } from '../components/home/UpcomingReleases';
import { PREP_MILESTONES } from '../data/doomsdayData';

interface DashboardViewProps {
  onNavigate: (view: NavView) => void;
}

// Especiales que sí entran en "Siguiente en tu lista"
const ALLOWED_SPOTLIGHT_SPECIAL_IDS = new Set(['guardians-galaxy-holiday-special', 'punisher-one-last-kill']);

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: [0.25, 1, 0.3, 1] as const },
});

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
  const groupPercentage = useMemo(() => {
    if (!currentGroup) return 0;
    const groupItems = availableItems.filter((i) => i.fase === currentGroup);
    if (!groupItems.length) return 0;
    return Math.round((groupItems.filter((i) => watchedIds.has(i.id)).length / groupItems.length) * 100);
  }, [availableItems, watchedIds, currentGroup]);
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

  return (
    <div className="animate-fade-in select-none w-full max-w-[1376px] mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 md:gap-6 lg:gap-x-12 lg:gap-y-6">
        {/* Saludo + medidor + gemas */}
        <motion.div {...fadeUp(0)} className="lg:col-span-4 flex flex-col gap-5 md:gap-6 lg:justify-center lg:px-7">
          <div className="flex items-center gap-3">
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
          </div>
          <div className="mt-1 md:mt-4 lg:mt-14">
            <ProgressGauge watched={stats.watched} total={stats.total} percentage={stats.percentage} />
          </div>
          <div className="mt-0 lg:mt-5">
            <GemMetrics stats={stats} onNavigate={onNavigate} />
          </div>
        </motion.div>

        {/* Siguiente en tu lista */}
        <motion.div {...fadeUp(0.1)} className="lg:col-span-8 md:self-center lg:self-stretch">
          <NextUpStack
            list={nextUpList}
            index={nextUpIndex}
            onChangeIndex={setNextUpIndex}
            onMarkWatched={(item) => toggleWatched(item.id)}
            onOpenDetail={openDetailModal}
            onNavigateUpcoming={() => onNavigate('upcoming')}
          />
        </motion.div>

        {/* Accesos: Doomsday y Mapa */}
        <motion.div {...fadeUp(0.2)} className="grid grid-cols-2 gap-3 md:gap-6 md:col-span-2 lg:col-span-6">
          <DoomsdayPortalCard
            percentage={doomsdayPct}
            imageUrl="/doomsday-card.jpg"
            onClick={() => onNavigate('doomsday')}
          />
          <MapPortalCard
            kicker={portalLabel.kicker}
            value={portalLabel.value}
            phasePercentage={groupPercentage}
            currentTitle={current?.titulo}
            onClick={() => onNavigate('roadmap')}
          />
        </motion.div>

        {/* Próximos estrenos */}
        <motion.div {...fadeUp(0.3)} className="md:col-span-2 lg:col-span-6 min-w-0">
          <UpcomingReleases items={upcomingItems} onOpenDetail={openDetailModal} />
        </motion.div>
      </div>
    </div>
  );
};
