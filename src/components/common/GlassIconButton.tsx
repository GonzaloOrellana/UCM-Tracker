import React from 'react';
import { LucideIcon } from 'lucide-react';

interface GlassIconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon;
  label: string;
  /** Diámetro en px (44 por defecto, como en Figma) */
  size?: number;
}

/** Botón circular glass del rediseño (volver, centrar mapa, reproducir, etc.). */
export const GlassIconButton: React.FC<GlassIconButtonProps> = ({
  icon: Icon,
  label,
  size = 44,
  className = '',
  ...rest
}) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    {...rest}
    style={{ width: size, height: size, ...rest.style }}
    className={`glass-btn rounded-full flex items-center justify-center text-white shrink-0 cursor-pointer transition-transform duration-200 active:scale-95 ${className}`}
  >
    <Icon className="w-5 h-5" strokeWidth={2} />
  </button>
);
