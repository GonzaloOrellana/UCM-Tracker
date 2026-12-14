import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { NavView } from '../types/mcu';
import { useMCU } from '../context/MCUContext';
import { NAV_ITEMS, isNavItemActive } from './navigation';
import { SMOOTH_EASE, fadeDown } from '../utils/motion';

interface TopbarProps {
  currentView: NavView;
  onSelectView: (view: NavView) => void;
  onOpenSettingsModal: () => void;
  onExitGuestMode?: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  currentView,
  onSelectView,
  onOpenSettingsModal,
}) => {
  const { settings } = useMCU();

  return (
    <header
      className="sticky top-0 z-40 -mx-5 px-5 pt-[calc(0.625rem+env(safe-area-inset-top))] pb-2.5 sm:-mx-6 sm:px-6 bg-[#040714]/85 backdrop-blur-xl border-b border-white/[0.08] mb-2 md:static md:mx-0 md:px-0 md:pt-0 md:pb-0 md:bg-transparent md:backdrop-blur-none md:border-b-0 md:mb-8 pointer-events-auto shrink-0"
    >
      <div className="flex items-center justify-between gap-2 sm:gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        
        {/* Left Side: Brand Logo */}
        <motion.div
          {...fadeDown(0.04, { y: -14, duration: 1.05 })}
          className="flex items-center shrink-0 cursor-pointer lg:justify-self-start"
          onClick={() => onSelectView('dashboard')}
        >
          <img
            src="/logo-marvel-tracker.webp"
            alt="Marvel Tracker"
            decoding="async"
            className="h-6 sm:h-9 md:h-12 w-auto object-contain transition-transform hover:scale-105"
          />
        </motion.div>

        {/* Center: Navigation Links */}
        <nav
          className="flex items-center gap-0.5 sm:gap-1 relative lg:justify-self-center"
          aria-label="Navegación principal"
        >
          {NAV_ITEMS.map((item, idx) => {
            const isActive = isNavItemActive(item, currentView);
            const IconComponent = item.icon;
            return (
              <motion.button
                key={item.id}
                {...fadeDown(0.14 + idx * 0.08, { y: -12, duration: 0.95 })}
                onClick={() => {
                  onSelectView(item.view);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                title={item.label}
                className="relative h-9 w-9 sm:w-auto sm:h-10 sm:px-3 md:px-4 rounded-full cursor-pointer flex items-center justify-center gap-1.5 transition-all duration-200 select-none z-10 active:scale-95 group"
              >
                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.88 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.88 }}
                      transition={{ duration: 0.35, ease: SMOOTH_EASE }}
                      className="absolute inset-0 glass-active rounded-full -z-10"
                    />
                  )}
                </AnimatePresence>
                <IconComponent
                  className={`w-[18px] h-[18px] md:w-4 md:h-4 transition-opacity duration-200 text-white ${isActive ? 'opacity-100' : 'opacity-60 group-hover:opacity-100'}`}
                  strokeWidth={2}
                />
                <span className={`hidden sm:inline font-display text-[14px] md:text-[15px] text-white transition-opacity duration-200 ${isActive ? 'font-bold opacity-100' : 'font-semibold opacity-60 group-hover:opacity-100'}`}>
                  {item.label}
                </span>
              </motion.button>
            );
          })}
        </nav>

        {/* Right Side: User Profile Avatar Button */}
        <motion.div
          {...fadeDown(0.46, { y: -12, scale: 0.92, duration: 0.95 })}
          className="flex items-center shrink-0 lg:justify-self-end"
        >
          <button
            onClick={onOpenSettingsModal}
            className={`flex w-9 h-9 sm:w-10 sm:h-10 rounded-full backdrop-blur-xl transition-all hover:scale-105 active:scale-95 cursor-pointer items-center justify-center shrink-0 relative overflow-hidden group shadow-lg border border-white/20 ${
              currentView === 'profile'
                ? 'bg-white text-zinc-950 scale-105 shadow-[0_0_12px_rgba(255,255,255,0.4)]'
                : 'bg-white/10 hover:bg-white/20 border-t-white/40'
            }`}
            title="Mi Perfil y Cuenta"
          >
            {settings.profilePicUrl ? (
              <img src={settings.profilePicUrl} alt={settings.userName} className="w-full h-full object-cover" />
            ) : (
              <span className="text-xs font-semibold text-white">
                {settings.userName.charAt(0).toUpperCase()}
              </span>
            )}
          </button>
        </motion.div>

      </div>
    </header>
  );
};
