import React, { useState, useEffect } from 'react';
import { useMCU } from '../context/MCUContext';
import {
  ArrowLeft,
  User,
  Mail,
  Lock,
  Pencil,
  ChevronRight,
  LogOut,
  LogIn,
  Trash2,
  Check,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { NavView } from '../types/mcu';
import { GlassIconButton } from '../components/common/GlassIconButton';
import { ChangePasswordCard } from '../components/profile/ChangePasswordCard';
import { DeleteAccountModal } from '../components/profile/DeleteAccountModal';
import { AvatarPickerModal } from '../components/profile/AvatarPicker';
import { SMOOTH_EASE, fadeUp } from '../utils/motion';

interface ProfileViewProps {
  onExitGuestMode?: () => void;
  onNavigate?: (view: NavView) => void;
}

type OpenRow = 'security' | 'legal' | null;

/** Fila de ajustes: texto y flecha. */
const SettingsRow: React.FC<{
  title: string;
  subtitle: React.ReactNode;
  onClick?: () => void;
  expanded?: boolean;
  disabled?: boolean;
  trailing?: React.ReactNode;
}> = ({ title, subtitle, onClick, expanded, disabled, trailing }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-expanded={expanded}
    className="w-full min-h-[64px] flex items-center gap-3 pl-4 pr-3.5 py-3 text-left transition-colors enabled:hover:bg-white/[0.04] enabled:cursor-pointer disabled:cursor-not-allowed"
  >
    <span className="flex-1 min-w-0">
      <span className={`block text-sm font-bold ${disabled ? 'text-zinc-400' : 'text-white'}`}>{title}</span>
      <span className="block text-xs text-zinc-400 truncate">{subtitle}</span>
    </span>
    {trailing ?? (
      <ChevronRight
        className={`w-[18px] h-[18px] text-white/50 shrink-0 transition-transform duration-200 ${expanded ? 'rotate-90' : ''}`}
      />
    )}
  </button>
);

/** Panel que se despliega debajo de una fila de ajustes. */
const RowPanel: React.FC<{ open: boolean; children: React.ReactNode }> = ({ open, children }) => (
  <AnimatePresence initial={false}>
    {open && (
      <motion.div
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: 'auto', opacity: 1 }}
        exit={{ height: 0, opacity: 0 }}
        transition={{ duration: 0.4, ease: SMOOTH_EASE }}
        className="overflow-hidden"
      >
        <div className="px-4 pb-4 pt-1">{children}</div>
      </motion.div>
    )}
  </AnimatePresence>
);

export const ProfileView: React.FC<ProfileViewProps> = ({ onExitGuestMode, onNavigate }) => {
  const { user, settings, updateSettings, updateAvatar, logout, deleteAccount, cookieConsent, resetCookieConsent } = useMCU();

  const [userName, setUserName] = useState(settings.userName || '');
  const [selectedAvatarId, setSelectedAvatarId] = useState(settings.avatarId || '');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isAvatarPickerOpen, setIsAvatarPickerOpen] = useState(false);
  const [openRow, setOpenRow] = useState<OpenRow>(null);

  // Delete Account Confirmation state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Keep inputs in sync with settings
  useEffect(() => {
    setUserName(settings.userName || '');
    setSelectedAvatarId(settings.avatarId || '');
  }, [settings]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      ...settings,
      userName: userName.trim() || settings.userName,
    });
    if (selectedAvatarId) {
      await updateAvatar(selectedAvatarId);
    }
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      await deleteAccount();
      if (onExitGuestMode) {
        onExitGuestMode();
      }
    } catch (err) {
      console.error('Error al eliminar la cuenta:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  const toggleRow = (row: Exclude<OpenRow, null>) => setOpenRow((cur) => (cur === row ? null : row));
  const displayName = userName || settings.userName || 'Invitado';
  const cookieLabel =
    cookieConsent === 'accepted' ? 'aceptadas' : cookieConsent === 'rejected' ? 'rechazadas' : 'sin responder';

  return (
    <>
      <div className="w-full max-w-[1040px] 3xl:max-w-[1280px] mx-auto text-white font-sans pb-6">
        {/* Encabezado: volver + título */}
        <motion.div
          {...fadeUp(0.06, { y: 16, duration: 0.95 })}
          className="relative flex items-center justify-center h-11 mb-5"
        >
          <GlassIconButton
            icon={ArrowLeft}
            label="Volver al Inicio"
            onClick={() => onNavigate?.('dashboard')}
            className="absolute left-0 top-0 md:hidden"
          />
          <h1 className="font-display text-lg md:text-xl 3xl:text-2xl font-bold tracking-tight">Perfil</h1>
        </motion.div>

        {/* 1. Cabecera sin caja: avatar, saludo y nombre */}
        <motion.section
          {...fadeUp(0.18, { y: 22, scale: 0.98, duration: 1.05 })}
          className="flex flex-col items-center text-center gap-4 mb-8 3xl:mb-10"
        >
          <div className="relative shrink-0 w-24 h-24 3xl:w-[120px] 3xl:h-[120px]">
            <button
              type="button"
              onClick={() => setIsAvatarPickerOpen(true)}
              className="block w-full h-full rounded-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              style={{ padding: 5, background: 'linear-gradient(135deg, #E62429 0%, rgba(200,29,37,0.35) 100%)' }}
              title="Cambiar foto"
              aria-label="Cambiar foto de perfil"
            >
              <span className="block w-full h-full rounded-full overflow-hidden bg-[#080911] ring-[3px] ring-[#0B0C15]">
                {settings.profilePicUrl ? (
                  <img src={settings.profilePicUrl} alt={displayName} className="block w-full h-full object-cover" style={{ width: '100%', height: '100%' }} />
                ) : (
                  <span className="font-display text-3xl font-bold text-white flex items-center justify-center h-full">
                    {displayName.charAt(0).toUpperCase()}
                  </span>
                )}
              </span>
            </button>
            <GlassIconButton
              icon={Pencil}
              label="Cambiar foto"
              size={32}
              onClick={() => setIsAvatarPickerOpen(true)}
              className="absolute [&>svg]:w-3.5 [&>svg]:h-3.5"
              style={{ right: -2, bottom: -2 }}
            />
          </div>
          <div className="min-w-0 max-w-full">
            <span className="block text-[13px] 3xl:text-[15px] text-white/60">Hola,</span>
            <h2 className="font-display text-[26px] 3xl:text-[32px] font-bold tracking-tight truncate">{displayName}</h2>
          </div>
        </motion.section>

        {/* Dos columnas: tarjetas iguales arriba y botones alineados debajo */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 3xl:gap-x-10 gap-y-5 md:gap-y-4 3xl:gap-y-5">
          {/* 2. Tu cuenta */}
          <motion.section {...fadeUp(0.32, { y: 22, duration: 1.05 })} className="order-1 flex flex-col gap-3">
            <h3 className="font-display text-lg 3xl:text-xl font-bold">Tu cuenta</h3>
            <form
              id="profile-form"
              onSubmit={handleSaveSettings}
              className="flex-1 glass-card backdrop-blur-xl rounded-3xl p-4 space-y-3.5"
            >
              <label className="block space-y-1.5">
                <span className="block text-[11px] font-bold uppercase tracking-[0.06em] text-zinc-400">
                  Nombre de usuario
                </span>
                <span className="flex items-center gap-2.5 px-4 rounded-full bg-white/[0.05] border border-white/10 focus-within:border-white/40 transition-colors" style={{ height: 48 }}>
                  <User className="w-[18px] h-[18px] text-zinc-400 shrink-0" />
                  <input
                    type="text"
                    required
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="Tu nombre"
                    className="flex-1 min-w-0 bg-transparent text-[15px] text-white placeholder-zinc-500 outline-none"
                  />
                </span>
              </label>

              <label className="block space-y-1.5">
                <span className="block text-[11px] font-bold uppercase tracking-[0.06em] text-zinc-400">
                  Correo electrónico
                </span>
                <span className="flex items-center gap-2.5 px-4 rounded-full bg-white/[0.05] border border-white/10 cursor-not-allowed" style={{ height: 48 }}>
                  <Mail className="w-[18px] h-[18px] text-zinc-400 shrink-0" />
                  <input
                    type="text"
                    disabled
                    title="El correo no se puede editar"
                    value={user ? user.email || '' : 'Sin correo (modo invitado)'}
                    className="flex-1 min-w-0 bg-transparent text-[15px] text-zinc-400 outline-none cursor-not-allowed"
                  />
                </span>
              </label>
            </form>
          </motion.section>

          {/* 3. Ajustes */}
          <motion.section {...fadeUp(0.46, { y: 22, duration: 1.05 })} className="order-3 md:order-2 flex flex-col gap-3">
            <h3 className="font-display text-lg 3xl:text-xl font-bold">Ajustes</h3>
            <div className="flex-1 glass-card backdrop-blur-xl rounded-3xl py-1 overflow-hidden divide-y divide-white/[0.06]">
              <div>
                <SettingsRow
                  title="Seguridad y contraseña"
                  subtitle={user ? 'Cambiar contraseña' : 'Solo para cuentas con correo'}
                  disabled={!user}
                  expanded={openRow === 'security'}
                  onClick={() => toggleRow('security')}
                  trailing={user ? undefined : <Lock className="w-4 h-4 text-zinc-500 shrink-0" />}
                />
                {user && (
                  <RowPanel open={openRow === 'security'}>
                    <ChangePasswordCard seamless={true} />
                  </RowPanel>
                )}
              </div>

              <SettingsRow
                title="Privacidad y cookies"
                subtitle={`Cookies: ${cookieLabel}`}
                onClick={resetCookieConsent}
              />

              <div>
                <SettingsRow
                  title="Términos y privacidad"
                  subtitle="Políticas de uso"
                  expanded={openRow === 'legal'}
                  onClick={() => toggleRow('legal')}
                />
                <RowPanel open={openRow === 'legal'}>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigate?.('terms')}
                      className="glass-btn rounded-full h-10 text-xs font-bold text-white cursor-pointer"
                    >
                      Términos de servicio
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate?.('privacy')}
                      className="glass-btn rounded-full h-10 text-xs font-bold text-white cursor-pointer"
                    >
                      Política de privacidad
                    </button>
                  </div>
                </RowPanel>
              </div>
            </div>
          </motion.section>

          {/* Guardar cambios: pastilla blanca debajo de Tu cuenta */}
          <motion.button
            {...fadeUp(0.4, { y: 20, duration: 1.0 })}
            type="submit"
            form="profile-form"
            style={{ height: 48 }}
            className="order-2 md:order-3 w-full rounded-full bg-white text-[#12131A] font-display text-[15px] font-bold flex items-center justify-center gap-2 cursor-pointer shadow-[0_8px_16px_rgba(0,0,0,0.35)] transition-transform active:scale-[0.98]"
          >
            {saveSuccess && <Check className="w-4 h-4 text-emerald-600" strokeWidth={3} />}
            {saveSuccess ? 'Cambios guardados' : 'Guardar cambios'}
          </motion.button>

          {/* Sesión */}
          {user ? (
            <motion.button
              {...fadeUp(0.58, { y: 20, duration: 1.0 })}
              type="button"
              onClick={async () => await logout()}
              style={{ height: 48 }}
              className="order-4 glass-btn w-full rounded-full flex items-center justify-center gap-2.5 font-display text-[15px] font-bold text-white cursor-pointer transition-transform active:scale-[0.98]"
            >
              <LogOut className="w-[18px] h-[18px]" />
              Cerrar sesión
            </motion.button>
          ) : (
            <motion.button
              {...fadeUp(0.58, { y: 20, duration: 1.0 })}
              type="button"
              onClick={() => {
                if (onExitGuestMode) onExitGuestMode();
                else logout();
              }}
              style={{ height: 48 }}
              className="order-4 glass-btn w-full rounded-full flex items-center justify-center gap-2.5 font-display text-[15px] font-bold text-white cursor-pointer transition-transform active:scale-[0.98]"
            >
              <LogIn className="w-[18px] h-[18px]" />
              Iniciar sesión
            </motion.button>
          )}

          {/* Eliminar cuenta (solo cuentas registradas) */}
          {user && (
            <motion.button
              {...fadeUp(0.7, { y: 20, duration: 1.0 })}
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              style={{ height: 48 }}
              className="order-5 md:col-start-2 glass-btn w-full rounded-full flex items-center justify-center gap-2.5 font-display text-[15px] font-bold text-rose-400 cursor-pointer transition-transform active:scale-[0.98]"
            >
              <Trash2 className="w-[18px] h-[18px]" />
              Eliminar cuenta
            </motion.button>
          )}
        </div>
      </div>

      {/* Delete Account Modal Subcomponent */}
      <DeleteAccountModal
        isOpen={showDeleteConfirm}
        isDeleting={isDeleting}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDeleteAccount}
      />

      {/* Avatar Selector Glassmorphic Modal */}
      <AvatarPickerModal
        isOpen={isAvatarPickerOpen}
        onClose={() => setIsAvatarPickerOpen(false)}
        currentAvatarId={selectedAvatarId || settings.avatarId}
        onSelectAvatar={async (id) => {
          setSelectedAvatarId(id);
          await updateAvatar(id);
        }}
        isLoggedIn={!!user}
      />
    </>
  );
};
