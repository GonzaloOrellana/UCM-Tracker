import React, { useState, useEffect } from 'react';
import { useMCU } from '../context/MCUContext';
import {
  ArrowLeft,
  User,
  Mail,
  Lock,
  Pencil,
  ShieldCheck,
  Cookie,
  FileText,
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

/** Fila de ajustes estilo celular: ícono, texto y flecha. */
const SettingsRow: React.FC<{
  icon: React.ElementType;
  title: string;
  subtitle: React.ReactNode;
  onClick?: () => void;
  expanded?: boolean;
  disabled?: boolean;
  trailing?: React.ReactNode;
}> = ({ icon: Icon, title, subtitle, onClick, expanded, disabled, trailing }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-expanded={expanded}
    className="w-full min-h-[64px] flex items-center gap-3 pl-4 pr-3.5 py-3 text-left transition-colors enabled:hover:bg-white/[0.04] enabled:cursor-pointer disabled:cursor-not-allowed"
  >
    <span className="w-9 h-9 rounded-xl bg-white/[0.08] border border-white/10 flex items-center justify-center shrink-0">
      <Icon className={`w-[18px] h-[18px] ${disabled ? 'text-zinc-500' : 'text-zinc-200'}`} />
    </span>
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
      <div className="w-full max-w-[1040px] mx-auto text-white font-sans pb-6">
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
          <h1 className="font-display text-lg md:text-xl font-bold tracking-tight">Perfil</h1>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6 items-start">
          {/* 1. Cabecera: avatar, nombre y tipo de cuenta */}
          <motion.section
            {...fadeUp(0.18, { y: 22, scale: 0.98, duration: 1.05 })}
            className="md:col-span-2 glass-card backdrop-blur-xl rounded-3xl shadow-[0_12px_30px_-6px_rgba(0,0,0,0.35)] px-5 pt-6 pb-5 md:p-6 flex flex-col md:flex-row items-center md:items-center gap-4 md:gap-6 text-center md:text-left"
          >
            <div className="relative shrink-0" style={{ width: 96, height: 96 }}>
              <button
                type="button"
                onClick={() => setIsAvatarPickerOpen(true)}
                className="block rounded-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                style={{ width: 96, height: 96, padding: 5, background: 'linear-gradient(135deg, #E62429 0%, rgba(200,29,37,0.35) 100%)' }}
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
            <h2 className="min-w-0 max-w-full font-display text-2xl font-bold tracking-tight truncate">{displayName}</h2>
          </motion.section>

          {/* 2. Tu cuenta */}
          <motion.section {...fadeUp(0.32, { y: 22, duration: 1.05 })} className="space-y-3">
            <h3 className="font-display text-lg font-bold">Tu cuenta</h3>
            <form
              onSubmit={handleSaveSettings}
              className="glass-card backdrop-blur-xl rounded-3xl shadow-[0_12px_30px_-6px_rgba(0,0,0,0.35)] p-4 space-y-3.5"
            >
              <label className="block space-y-1.5">
                <span className="block text-[11px] font-bold uppercase tracking-[0.06em] text-zinc-400">
                  Nombre de usuario
                </span>
                <span className="flex items-center gap-2.5 px-3.5 rounded-[14px] bg-white/[0.06] border border-white/[0.12] focus-within:border-white/30 transition-colors" style={{ height: 48 }}>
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
                <span className="flex items-center gap-2.5 px-3.5 rounded-[14px] bg-white/[0.03] border border-white/[0.06] cursor-not-allowed" style={{ height: 48 }}>
                  <Mail className="w-[18px] h-[18px] text-zinc-400 shrink-0" />
                  <input
                    type="text"
                    disabled
                    value={user ? user.email || '' : 'Sin correo (modo invitado)'}
                    className="flex-1 min-w-0 bg-transparent text-[15px] text-zinc-400 outline-none cursor-not-allowed"
                  />
                  <Lock className="w-3.5 h-3.5 text-zinc-500 shrink-0" aria-label="No se puede editar" />
                </span>
              </label>

              <button
                type="submit"
                style={{ height: 48 }}
                className={`w-full rounded-2xl font-display text-[15px] font-bold text-white border border-white/20 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.98] ${
                  saveSuccess
                    ? 'bg-emerald-600 shadow-[0_8px_24px_-6px_rgba(16,185,129,0.45)]'
                    : 'bg-gradient-to-b from-[#E62429] to-[#C81D25] hover:brightness-110 shadow-[0_8px_24px_-6px_rgba(200,29,37,0.45)]'
                }`}
              >
                {saveSuccess && <Check className="w-4 h-4" />}
                {saveSuccess ? 'Cambios guardados' : 'Guardar cambios'}
              </button>
            </form>
          </motion.section>

          {/* 3. Ajustes + sesión */}
          <div className="space-y-5">
            <motion.section {...fadeUp(0.46, { y: 22, duration: 1.05 })} className="space-y-3">
              <h3 className="font-display text-lg font-bold">Ajustes</h3>
              <div className="glass-card backdrop-blur-xl rounded-3xl shadow-[0_12px_30px_-6px_rgba(0,0,0,0.35)] py-1 overflow-hidden divide-y divide-white/[0.06]">
                <div>
                  <SettingsRow
                    icon={ShieldCheck}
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
                  icon={Cookie}
                  title="Privacidad y cookies"
                  subtitle={`Cookies: ${cookieLabel}`}
                  onClick={resetCookieConsent}
                />

                <div>
                  <SettingsRow
                    icon={FileText}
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
                        className="glass-btn rounded-xl h-10 text-xs font-bold text-white cursor-pointer"
                      >
                        Términos de servicio
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate?.('privacy')}
                        className="glass-btn rounded-xl h-10 text-xs font-bold text-white cursor-pointer"
                      >
                        Política de privacidad
                      </button>
                    </div>
                  </RowPanel>
                </div>
              </div>
            </motion.section>

            {/* Sesión */}
            {user ? (
              <motion.button
                {...fadeUp(0.58, { y: 20, duration: 1.0 })}
                type="button"
                onClick={async () => await logout()}
                className="glass-dock-btn w-full rounded-full flex items-center justify-center gap-2.5 font-display text-[15px] font-bold text-white cursor-pointer transition-transform active:scale-[0.98] hover:bg-white/[0.08]" style={{ height: 52 }}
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
                className="glass-btn w-full rounded-full flex items-center justify-center gap-2.5 font-display text-[15px] font-bold text-white cursor-pointer transition-transform active:scale-[0.98]" style={{ height: 52 }}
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
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-[18px] bg-rose-500/[0.06] border border-rose-500/[0.22] text-left cursor-pointer transition-colors hover:bg-rose-500/[0.1]"
              >
                <span className="w-9 h-9 rounded-xl bg-rose-500/[0.12] flex items-center justify-center shrink-0">
                  <Trash2 className="w-[18px] h-[18px] text-rose-400" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-rose-400">Eliminar cuenta</span>
                  <span className="block text-xs text-rose-300/70">Borra tus datos y tu progreso para siempre</span>
                </span>
              </motion.button>
            )}
          </div>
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
