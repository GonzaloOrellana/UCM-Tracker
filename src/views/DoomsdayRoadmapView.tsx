import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useMCU } from '../context/MCUContext';
import { NavView, MCUItem } from '../types/mcu';
import { ArrowLeft } from 'lucide-react';
import { GlassIconButton } from '../components/common/GlassIconButton';
import { DoomsdayCountdown } from '../components/DoomsdayCountdown';
import { DoomsdayPrepTab } from '../components/doomsday/DoomsdayPrepTab';
import { DoomsdayComicsTab } from '../components/doomsday/DoomsdayComicsTab';
import { DoomsdayClimaxTab } from '../components/doomsday/DoomsdayClimaxTab';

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

export const DoomsdayRoadmapView: React.FC<DoomsdayRoadmapViewProps> = ({
  onBackToDashboard,
}) => {
  const { items } = useMCU();
  const [activeTab, setActiveTab] = useState<DoomsdayTab>('prep');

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

  return (
    <div className="flex-1 flex flex-col space-y-6 animate-fade-in pb-12 max-w-[1580px] mx-auto w-full relative">
      {/* Doctor Doom Ambient Aura & Mystic Green Glows */}
      <div className="fixed top-12 right-1/4 w-[260px] h-[260px] sm:w-[500px] sm:h-[500px] bg-emerald-500/[0.02] rounded-full blur-[60px] sm:blur-[140px] pointer-events-none -z-10" />
      <div className="fixed bottom-1/4 left-10 w-[220px] h-[220px] sm:w-[420px] sm:h-[420px] bg-teal-600/[0.02] rounded-full blur-[50px] sm:blur-[130px] pointer-events-none -z-10" />
      <div className="fixed top-0 left-0 right-0 h-48 bg-gradient-to-b from-emerald-950/10 via-transparent to-transparent pointer-events-none -z-10" />

      {/* Botón volver (Figma · círculo glass arriba a la izquierda) */}
      <GlassIconButton
        icon={ArrowLeft}
        label="Volver al Inicio"
        onClick={onBackToDashboard}
        className="absolute top-1 left-0 z-20 md:hidden"
      />

      {/* ─────────────────────────────────────────────────────────────
          HERO BANNER: OFFICIAL MARVEL STUDIOS AVENGERS DOOMSDAY LOGO (AS TITLE)
          ───────────────────────────────────────────────────────────── */}
      <div className="relative w-full flex items-center justify-center overflow-hidden pt-[56px] pb-1 sm:pb-2 md:py-2 select-none">
        {/* Subtle, refined Ambient Emerald Aura */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] sm:w-[480px] md:w-[650px] lg:w-[800px] h-[120px] sm:h-[160px] md:h-[200px] bg-emerald-500/[0.02] rounded-full blur-[70px] sm:blur-[100px] pointer-events-none -z-10" />

        <h1 className="sr-only">Marvel Studios Avengers: Doomsday</h1>

        <div className="relative flex items-center justify-center w-full h-[140px] sm:h-[190px] md:h-[250px] lg:h-[310px] xl:h-[360px] overflow-hidden">
          <img
            src="/logoAvengersDoomsday.png"
            alt="Marvel Studios Avengers: Doomsday"
            className="w-auto h-[240px] sm:h-[330px] md:h-[430px] lg:h-[530px] xl:h-[620px] max-w-none object-contain select-none pointer-events-none drop-shadow-[0_0_8px_rgba(16,185,129,0.05)]"
          />
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          CINEMATIC COUNTDOWN: AVENGERS DOOMSDAY (MATCHING MARVEL TRAILER)
          ───────────────────────────────────────────────────────────── */}
      <DoomsdayCountdown />

      {/* Pestañas: control segmentado glass (Figma · Prepárate / Origen / Secret Wars) */}
      <div role="tablist" aria-label="Secciones de Doomsday" className="glass-panel rounded-full p-1.5 grid grid-cols-3 gap-1 w-full md:w-[350px] mx-auto">
        {DOOMSDAY_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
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
      </div>

      {/* ─────────────────────────────────────────────────────────────
          TAB CONTENT AREA (MODULAR TABS)
          ───────────────────────────────────────────────────────────── */}
      <AnimatePresence mode="wait">
        {activeTab === 'prep' && (
          <DoomsdayPrepTab key="tab-prep" getProduction={getProduction} />
        )}

        {activeTab === 'comics' && (
          <DoomsdayComicsTab key="tab-comics" />
        )}

        {activeTab === 'climax' && (
          <DoomsdayClimaxTab key="tab-doomsday-secret-wars" />
        )}
      </AnimatePresence>
    </div>
  );
};
