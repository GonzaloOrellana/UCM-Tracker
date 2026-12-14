import React from 'react';
import { Check } from 'lucide-react';

interface TactileSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  size?: 'sm' | 'md';
  className?: string;
  title?: string;
}

export const TactileSwitch: React.FC<TactileSwitchProps> = React.memo(({
  checked,
  onChange,
  size = 'md',
  className = '',
  title,
}) => {
  const isSm = size === 'sm';
  const defaultTitle = checked ? 'Marcar como no visto' : 'Marcar como visto';

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(!checked);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={handleClick}
      title={title || defaultTitle}
      className={`rounded-full p-0.5 border transition-all duration-200 cursor-pointer flex items-center active:scale-95 ${
        isSm ? 'w-9 h-5' : 'w-11 h-6'
      } ${
        checked
          ? 'bg-gradient-to-b from-emerald-400 to-emerald-600 border-emerald-300/60 shadow-[0_0_16px_rgba(16,185,129,0.5),inset_0_1px_1px_rgba(255,255,255,0.35)]'
          : 'bg-white/[0.1] hover:bg-white/[0.15] border-white/[0.18] shadow-[inset_0_2px_4px_rgba(0,0,0,0.45)]'
      } ${className}`}
    >
      <span
        className={`rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.45)] transform transition-transform duration-200 flex items-center justify-center ${
          isSm ? 'w-3.5 h-3.5' : 'w-[18px] h-[18px]'
        } ${
          checked
            ? isSm ? 'translate-x-4' : 'translate-x-5'
            : 'translate-x-0'
        }`}
      >
        {checked && (
          <Check
            className={`${
              isSm ? 'w-2.5 h-2.5' : 'w-3 h-3'
            } text-emerald-600 stroke-[3.5]`}
          />
        )}
      </span>
    </button>
  );
});
