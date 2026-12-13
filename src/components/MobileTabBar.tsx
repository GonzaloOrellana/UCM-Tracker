import React from 'react';
import { NavView } from '../types/mcu';
import { NAV_ITEMS, isNavItemActive } from './navigation';

interface MobileTabBarProps {
  currentView: NavView;
  onSelectView: (view: NavView) => void;
}

/**
 * Barra de navegación inferior del celular (Figma · "Navegación glass · Celular"):
 * cuatro botones circulares glass flotantes, sin botón central.
 * Solo se muestra por debajo de md; en tablet y escritorio la navegación va arriba.
 */
export const MobileTabBar: React.FC<MobileTabBarProps> = ({ currentView, onSelectView }) => {
  return (
    <>
      {/* Degradado para que el contenido se funda detrás de la barra */}
      <div
        aria-hidden="true"
        className="md:hidden fixed inset-x-0 bottom-0 h-32 dock-fade pointer-events-none z-30"
      />
      <nav
        aria-label="Navegación principal"
        className="md:hidden fixed inset-x-0 z-40 flex justify-center gap-3.5 pointer-events-none"
        style={{ bottom: 'calc(20px + env(safe-area-inset-bottom))' }}
      >
        {NAV_ITEMS.map((item) => {
          const isActive = isNavItemActive(item, currentView);
          const IconComponent = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => {
                onSelectView(item.view);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
              title={item.label}
              className={`pointer-events-auto w-14 h-14 rounded-full flex items-center justify-center cursor-pointer transition-transform duration-200 active:scale-90 ${
                isActive ? 'glass-dock-btn-active' : 'glass-dock-btn'
              }`}
            >
              <IconComponent
                className={`w-[22px] h-[22px] text-white ${isActive ? 'opacity-100' : 'opacity-60'}`}
                strokeWidth={2}
              />
            </button>
          );
        })}
      </nav>
    </>
  );
};
