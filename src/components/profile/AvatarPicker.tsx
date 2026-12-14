import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AVAILABLE_AVATARS } from '../../data/avatars';
import { Check, X } from 'lucide-react';
import { SMOOTH_EASE } from '../../utils/motion';

interface AvatarPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentAvatarId?: string;
  onSelectAvatar: (avatarId: string) => void;
  isLoggedIn?: boolean;
}

// Categorías en orden de aparición
const CATEGORIES = Array.from(new Set(AVAILABLE_AVATARS.map((a) => a.category)));

/**
 * Selector de avatar: hoja inferior en celular y modal centrado desde tablet.
 * Cada categoría es una grilla de personajes con su nombre debajo.
 */
export const AvatarPickerModal: React.FC<AvatarPickerModalProps> = ({
  isOpen,
  onClose,
  currentAvatarId,
  onSelectAvatar,
}) => {
  // Cierra con Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: SMOOTH_EASE }}
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-6"
        >
          {/* Fondo oscurecido */}
          <div
            className="absolute inset-0 bg-[#05060A]/80 md:bg-[#05060A]/75 backdrop-blur-sm md:backdrop-blur-md cursor-pointer"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="avatar-picker-title"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            transition={{ duration: 0.45, ease: SMOOTH_EASE }}
            className="relative w-full md:max-w-[760px] max-h-[88vh] md:max-h-[min(85vh,720px)] flex flex-col border border-white/[0.12] bg-[#0D0E17]/[0.97] rounded-t-[28px] md:rounded-[28px] shadow-[0_30px_80px_-16px_rgba(0,0,0,0.9)] text-white overflow-hidden"
          >
            {/* Agarre (celular) */}
            <span aria-hidden="true" className="md:hidden mx-auto mt-3 w-10 h-[5px] rounded-full bg-white/25 shrink-0" />

            {/* Encabezado */}
            <div className="flex items-center justify-between gap-4 px-5 md:px-7 pt-4 md:pt-6 pb-4 shrink-0">
              <h2 id="avatar-picker-title" className="font-display text-xl md:text-2xl font-bold tracking-tight">
                Elegí tu personaje
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="w-10 h-10 rounded-full glass-btn text-white flex items-center justify-center cursor-pointer active:scale-95 transition-transform shrink-0"
                title="Cerrar"
                aria-label="Cerrar"
              >
                <X className="w-[18px] h-[18px]" strokeWidth={2.2} />
              </button>
            </div>

            {/* Categorías */}
            <div className="flex-1 overflow-y-auto custom-scrollbar px-5 md:px-7 pb-8 space-y-7 select-none">
              {CATEGORIES.map((category) => (
                <section key={category}>
                  <h3 className="mb-3 font-sans text-[11px] font-bold uppercase tracking-[0.12em] text-white/45">
                    {category}
                  </h3>
                  <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-8 gap-x-2 gap-y-4">
                    {AVAILABLE_AVATARS.filter((a) => a.category === category).map((avatar) => {
                      const isSelected = currentAvatarId === avatar.id;
                      return (
                        <button
                          key={avatar.id}
                          type="button"
                          onClick={() => {
                            onSelectAvatar(avatar.id);
                            onClose();
                          }}
                          title={avatar.name}
                          aria-pressed={isSelected}
                          className="group flex flex-col items-center gap-1.5 min-w-0 cursor-pointer focus:outline-none"
                        >
                          <span
                            className={`relative block w-16 h-16 md:w-[72px] md:h-[72px] rounded-full transition-transform duration-200 group-active:scale-95 group-focus-visible:ring-2 group-focus-visible:ring-white/60 ${
                              isSelected ? 'p-1' : 'p-0.5 border border-white/10 group-hover:border-white/40'
                            }`}
                            style={
                              isSelected
                                ? { background: 'linear-gradient(135deg, #E62429 0%, rgba(200,29,37,0.35) 100%)' }
                                : undefined
                            }
                          >
                            <img
                              src={avatar.url}
                              alt=""
                              loading="lazy"
                              decoding="async"
                              className="block w-full h-full rounded-full object-cover bg-[#141625]"
                            />
                            {isSelected && (
                              <span className="absolute -right-0.5 -bottom-0.5 w-[22px] h-[22px] rounded-full bg-white flex items-center justify-center">
                                <Check className="w-3 h-3 text-[#C81D25]" strokeWidth={3.5} />
                              </span>
                            )}
                          </span>
                          <span
                            className={`w-full truncate text-center font-sans text-[11px] ${
                              isSelected ? 'font-bold text-white' : 'text-white/70 group-hover:text-white'
                            }`}
                          >
                            {avatar.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
