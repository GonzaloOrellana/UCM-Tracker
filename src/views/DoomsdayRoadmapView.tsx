import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMCU } from '../context/MCUContext';
import { NavView, MCUItem } from '../types/mcu';
import { DoomsdayCountdown } from '../components/DoomsdayCountdown';
import { DoomsdayPrepTab } from '../components/doomsday/DoomsdayPrepTab';
import { DoomsdayComicsTab } from '../components/doomsday/DoomsdayComicsTab';
import { DoomsdayClimaxTab } from '../components/doomsday/DoomsdayClimaxTab';
import { fadeUp } from '../utils/motion';

type DoomsdayTab = 'prep' | 'comics' | 'climax';

const DOOMSDAY_TABS: { id: DoomsdayTab; label: string }[] = [
  { id: 'prep', label: 'Prepárate' },
  { id: 'comics', label: 'Origen' },
  { id: 'climax', label: 'Secret Wars' },
];

interface DoomsdayRoadmapViewProps {
  onBackToDashboard: () => void;
  onNavigate: (view: NavView) => void;
}

export const DoomsdayRoadmapView: React.FC<DoomsdayRoadmapViewProps> = () => {
  const { items } = useMCU();
  const [activeTab, setActiveTab] = useState<DoomsdayTab>('prep');
  const [hasSwitchedTab, setHasSwitchedTab] = useState(false);

  const handleSelectTab = (tab: DoomsdayTab) => {
    if (tab !== activeTab) {
      setHasSwitchedTab(true);
      setActiveTab(tab);
    }
  };

  // Resetear scroll al tope y fijar fondo negro para la sección de Doomsday
  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    const rId = requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    });

    const prevBg = document.body.style.backgroundColor;
    document.body.style.backgroundColor = '#000000';
    return () => {
      cancelAnimationFrame(rId);
      document.body.style.backgroundColor = prevBg;
    };
  }, []);

  // Helper to get production item from context
  const getProduction = (productionId: string): MCUItem | undefined => {
    return items.find((i) => i.id === productionId);
  };

  const tabBaseDelay = hasSwitchedTab ? 0.04 : 0.56;

  return (
    <div className="flex-1 flex flex-col space-y-6 pb-12 max-w-[1580px] 3xl:max-w-[1720px] mx-auto w-full relative">
      {/* ─────────────────────────────────────────────────────────────
          HERO BANNER: OFFICIAL MARVEL STUDIOS AVENGERS DOOMSDAY LOGO (AS TITLE)
          ───────────────────────────────────────────────────────────── */}
      <motion.div
        {...fadeUp(0.06, { y: 20, scale: 0.96, duration: 1.25 })}
        className="relative w-full flex items-center justify-center overflow-hidden pt-2 pb-1 sm:pb-2 md:py-2 select-none"
      >
        <h1 className="sr-only">Marvel Studios Avengers: Doomsday</h1>

        <div className="relative flex items-center justify-center w-full h-[140px] sm:h-[190px] md:h-[250px] lg:h-[310px] xl:h-[360px] overflow-hidden">
          <img
            src="/logoAvengersDoomsday.png"
            alt="Marvel Studios Avengers: Doomsday"
            className="w-auto h-[240px] sm:h-[330px] md:h-[430px] lg:h-[530px] xl:h-[620px] max-w-none object-contain select-none pointer-events-none drop-shadow-[0_0_8px_rgba(16,185,129,0.05)]"
          />
        </div>
      </motion.div>

      {/* ─────────────────────────────────────────────────────────────
          CINEMATIC COUNTDOWN: AVENGERS DOOMSDAY (MATCHING MARVEL TRAILER)
          ───────────────────────────────────────────────────────────── */}
      <motion.div {...fadeUp(0.24, { y: 20, duration: 1.05 })}>
        <DoomsdayCountdown />
      </motion.div>

      {/* Pestañas: control segmentado glass (Figma · Prepárate / Origen / Secret Wars) */}
      <motion.div
        {...fadeUp(0.4, { y: 16, duration: 0.95 })}
        role="tablist"
        aria-label="Secciones de Doomsday"
        className="grid grid-cols-3 gap-1 w-full md:w-[350px] mx-auto"
      >
        {DOOMSDAY_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleSelectTab(tab.id)}
              className={`h-10 rounded-full font-display text-[14px] whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? "bg-gradient-to-b from-emerald-500 to-emerald-600 text-white font-bold shadow-[0_0_18px_rgba(16,185,129,0.45)] border-t border-emerald-300/50"
                  : "text-white/70 font-semibold hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </motion.div>

      {/* ─────────────────────────────────────────────────────────────
          TAB CONTENT AREA (MODULAR TABS)
          ───────────────────────────────────────────────────────────── */}
      <AnimatePresence mode="wait">
        {activeTab === 'prep' && (
          <DoomsdayPrepTab key="tab-prep" getProduction={getProduction} baseDelay={tabBaseDelay} />
        )}

        {activeTab === 'comics' && (
          <DoomsdayComicsTab key="tab-comics" baseDelay={tabBaseDelay} />
        )}

        {activeTab === 'climax' && (
          <DoomsdayClimaxTab key="tab-doomsday-secret-wars" baseDelay={tabBaseDelay} />
        )}
      </AnimatePresence>
    </div>
  );
};
