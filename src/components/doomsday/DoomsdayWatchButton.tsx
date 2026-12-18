import React from 'react';
import { MCUItem } from '../../types/mcu';
import { Play } from 'lucide-react';
import { getPlatformInfo } from '../../utils/platformHelper';

interface DoomsdayWatchButtonProps {
  prod?: MCUItem;
  label?: string;
  customTitle?: string;
}

export const DoomsdayWatchButton: React.FC<DoomsdayWatchButtonProps> = ({
  prod,
  label,
  customTitle,
}) => {
  if (!prod) return null;
  const platformInfo = getPlatformInfo(prod.urlOficial, prod);
  const displayLabel = label || platformInfo.label;

  if (platformInfo.inTheaters) {
    return (
      <div
        title={customTitle || platformInfo.tooltip}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold tracking-wide select-none cursor-default ${platformInfo.buttonClasses}`}
      >
        {platformInfo.renderLeadingIcon('w-3 h-3')}
        <span>{displayLabel}</span>
      </div>
    );
  }

  // Pill glass como el resto del sitio, con el play en el verde de Doomsday y el logo de la plataforma a la derecha.
  return (
    <a
      href={platformInfo.watchUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      title={customTitle || platformInfo.tooltip}
      className="glass-btn inline-flex items-center gap-2 h-8 pl-3 pr-2 rounded-full text-[12px] font-display font-semibold text-white tracking-wide transition-all duration-200 hover:border-emerald-400/50 hover:text-emerald-200 active:scale-95 cursor-pointer select-none group/watch"
    >
      <Play className="w-3 h-3 fill-emerald-400 text-emerald-400 shrink-0 transition-transform group-hover/watch:scale-110" />
      <span>{displayLabel}</span>
      <span className="w-px h-3.5 bg-white/20" aria-hidden="true" />
      {platformInfo.renderLogo('w-4 h-4')}
    </a>
  );
};
