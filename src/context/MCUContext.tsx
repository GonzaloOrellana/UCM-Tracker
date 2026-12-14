import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { MCUItem, FilterState, UserSettings, NavView, ProgressStats } from '../types/mcu';
import { PRODUCTIONS, countsForProgress } from '../data/productions';
import { storageService, DEFAULT_AVATAR } from '../services/storageService';
import { mcuService } from '../services/mcuService';
import { User } from '@supabase/supabase-js';
import { useMCUAuth } from '../hooks/useMCUAuth';
import { useMCUFilters, defaultFilters } from '../hooks/useMCUFilters';
import { getAvatarById, getAvatarUrl } from '../data/avatars';

interface MCUContextType {
  items: MCUItem[];
  availableItems: MCUItem[];
  upcomingItems: MCUItem[];
  filteredItems: MCUItem[];
  watchedIds: Set<string>;
  ratings: Record<string, number>;
  filters: FilterState;
  stats: ProgressStats;
  settings: UserSettings;
  currentView: NavView;
  activeDetailItem: MCUItem | null;

  // Autenticación
  user: User | null;
  authLoading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  signup: (email: string, pass: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;

  // Cookie Consent
  cookieConsent: 'accepted' | 'rejected' | null;
  acceptCookies: () => void;
  rejectCookies: () => void;
  resetCookieConsent: () => void;

  // Acciones
  setCurrentView: (view: NavView) => void;
  openDetailModal: (item: MCUItem) => void;
  closeDetailModal: () => void;
  toggleWatched: (id: string) => void;
  setRating: (id: string, rating: number | null) => void;
  resetProgress: () => void;
  setFilters: (filters: Partial<FilterState>) => void;
  resetFilters: () => void;
  updateSettings: (newSettings: UserSettings) => void;
  updateAvatar: (avatarId: string) => Promise<void>;
}

const MCUContext = createContext<MCUContextType | undefined>(undefined);

const LIBRARY_VIEWS = new Set<NavView>(['catalog', 'movies', 'series', 'specials']);

const VIEW_MAP: Record<string, NavView> = {
  dashboard: 'dashboard',
  home: 'dashboard',
  inicio: 'dashboard',
  catalog: 'catalog',
  catalogo: 'catalog',
  'catálogo': 'catalog',
  movies: 'movies',
  peliculas: 'movies',
  'películas': 'movies',
  series: 'series',
  specials: 'specials',
  especiales: 'specials',
  upcoming: 'upcoming',
  proximos: 'upcoming',
  'próximos': 'upcoming',
  profile: 'profile',
  perfil: 'profile',
  doomsday: 'doomsday',
  privacy: 'privacy',
  privacidad: 'privacy',
  terms: 'terms',
  terminos: 'terms',
  'términos': 'terms',
  roadmap: 'roadmap',
  'saga-tree': 'roadmap',
  'saga-roadmap': 'roadmap',
  mapa: 'roadmap',
  arbol: 'roadmap',
  'skill-tree': 'roadmap',
};

const parseViewFromUrl = (): NavView | null => {
  if (typeof window === 'undefined') return null;

  // 1. Hash de la URL: #/movies, #movies, #peliculas
  const rawHash = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (rawHash && VIEW_MAP[rawHash]) {
    return VIEW_MAP[rawHash];
  }

  // 2. Parámetro de consulta (?view=movies o ?seccion=movies)
  try {
    const params = new URLSearchParams(window.location.search);
    const param = (params.get('view') || params.get('seccion') || '').trim().toLowerCase();
    if (param && VIEW_MAP[param]) {
      return VIEW_MAP[param];
    }
  } catch {
    // Ignorar error de parseo
  }

  // 3. Pathname directo (/movies, /series)
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '').trim().toLowerCase();
  if (path && VIEW_MAP[path]) {
    return VIEW_MAP[path];
  }

  return null;
};

const syncUrlWithView = (view: NavView) => {
  if (typeof window === 'undefined') return;
  const currentHash = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  const currentResolved = VIEW_MAP[currentHash] || 'dashboard';

  if (currentResolved !== view) {
    const targetHash = view === 'dashboard' ? '' : `#${view}`;
    const targetUrl = view === 'dashboard'
      ? window.location.pathname + window.location.search
      : targetHash;
    window.history.replaceState(null, '', targetUrl);
  }
};

export const MCUProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentView, setCurrentViewState] = useState<NavView>(() => {
    const fromUrl = parseViewFromUrl();
    if (fromUrl) return fromUrl;

    try {
      const saved = localStorage.getItem('mcu_current_view');
      if (saved && VIEW_MAP[saved]) {
        return VIEW_MAP[saved];
      }
    } catch {
      // Ignorar error
    }

    return 'dashboard';
  });

  // Deshabilitar la restauración de scroll automática del navegador para SPA
  useEffect(() => {
    if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
      try {
        window.history.scrollRestoration = 'manual';
      } catch {
        // Ignorar
      }
    }
  }, []);

  const setCurrentView = useCallback((view: NavView) => {
    setCurrentViewState((prev) => {
      const stayingInLibrary = LIBRARY_VIEWS.has(prev) && LIBRARY_VIEWS.has(view);
      // Solo volver arriba cuando cambia la sección principal, no al filtrar dentro del Catálogo
      if (!stayingInLibrary && typeof window !== 'undefined') {
        window.scrollTo(0, 0);
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
      }
      return view;
    });
    try {
      localStorage.setItem('mcu_current_view', view);
    } catch {
      // Ignorar error
    }

    syncUrlWithView(view);
  }, []);

  // Mantener sincronizado URL y localStorage ante cambios de vista
  useEffect(() => {
    try {
      localStorage.setItem('mcu_current_view', currentView);
    } catch {
      // Ignorar error
    }

    syncUrlWithView(currentView);
  }, [currentView]);

  // Soporte para botones Atrás / Adelante del navegador
  useEffect(() => {
    const handleUrlChange = () => {
      const fromUrl = parseViewFromUrl() || 'dashboard';
      if (fromUrl !== currentView) {
        setCurrentViewState(fromUrl);
        if (typeof window !== 'undefined') {
          window.scrollTo(0, 0);
          document.documentElement.scrollTop = 0;
          document.body.scrollTop = 0;
        }
        try {
          localStorage.setItem('mcu_current_view', fromUrl);
        } catch {
          // Ignorar error
        }
      }
    };

    window.addEventListener('hashchange', handleUrlChange);
    window.addEventListener('popstate', handleUrlChange);
    return () => {
      window.removeEventListener('hashchange', handleUrlChange);
      window.removeEventListener('popstate', handleUrlChange);
    };
  }, [currentView]);

  const [activeDetailItem, setActiveDetailItem] = useState<MCUItem | null>(null);

  const [watchedIds, setWatchedIds] = useState<Set<string>>(new Set());
  const watchedIdsRef = useRef<Set<string>>(watchedIds);
  const applyWatchedIds = useCallback((next: Set<string>) => {
    watchedIdsRef.current = next;
    setWatchedIds(next);
  }, []);
  const [ratings, setRatingsState] = useState<Record<string, number>>({});
  
  const [cookieConsent, setCookieConsent] = useState<'accepted' | 'rejected' | null>(() => {
    const saved = localStorage.getItem('marvel_tracker_cookie_consent');
    if (saved === 'accepted' || saved === 'rejected') return saved;
    return null;
  });

  const acceptCookies = useCallback(() => {
    localStorage.setItem('marvel_tracker_cookie_consent', 'accepted');
    setCookieConsent('accepted');
  }, []);

  const rejectCookies = useCallback(() => {
    localStorage.setItem('marvel_tracker_cookie_consent', 'rejected');
    setCookieConsent('rejected');
  }, []);

  const resetCookieConsent = useCallback(() => {
    localStorage.removeItem('marvel_tracker_cookie_consent');
    setCookieConsent(null);
  }, []);

  const [settings, setSettings] = useState<UserSettings>({
    userName: 'Gonzalo',
  });

  const updateSettings = useCallback((newSettings: UserSettings) => {
    setSettings(newSettings);
    storageService.saveSettings(newSettings);
  }, []);

  // Custom Auth Hook
  const { user, authLoading, login, signup, logout, deleteAccount, requestPasswordReset, updatePassword, updateAvatarId } = useMCUAuth({
    settings,
    updateSettings,
    onAuthChange: () => {
      mcuService.fetchWatchedIds().then((watched) => {
        applyWatchedIds(new Set(watched));
      });
    },
    onDeleteSuccess: () => {
      resetProgress();
    },
  });

  const updateAvatar = useCallback(async (avatarId: string) => {
    const avatarObj = getAvatarById(avatarId);
    const url = avatarObj ? avatarObj.url : DEFAULT_AVATAR;
    setSettings((prev) => {
      const newSettings = { ...prev, avatarId, profilePicUrl: url };
      storageService.saveSettings(newSettings);
      return newSettings;
    });
    await updateAvatarId(avatarId);
  }, [updateAvatarId]);

  // Static productions catalogue
  const items = PRODUCTIONS;

  // Today's date ISO string YYYY-MM-DD for dynamic comparison against system date
  const todayStr = useMemo(() => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, []);

  // Split into Available (already released) and Upcoming (future release)
  const availableItems = useMemo(() => {
    return items.filter((item) => item.fechaLanzamiento <= todayStr);
  }, [items, todayStr]);

  const upcomingItems = useMemo(() => {
    return items
      .filter((item) => item.fechaLanzamiento > todayStr)
      .sort((a, b) => a.ordenEstreno - b.ordenEstreno);
  }, [items, todayStr]);

  // Custom Filters Hook operating on available items for library views
  const { filters, filteredItems, setFilters, resetFilters } = useMCUFilters(availableItems, watchedIds);

  // Initial load
  useEffect(() => {
    async function loadData() {
      const loadedSettings = storageService.getSettings();
      setSettings(loadedSettings);

      const watched = await mcuService.fetchWatchedIds();
      applyWatchedIds(new Set(watched));

      const loadedRatings = storageService.getRatings();
      setRatingsState(loadedRatings);
    }
    loadData();
  }, []);

  // Compute Statistics based on released/available productions that count for progress
  const stats: ProgressStats = useMemo(() => {
    const trackedItems = availableItems.filter(countsForProgress);
    const total = trackedItems.length;
    const watched = trackedItems.filter((i) => watchedIds.has(i.id)).length;
    const percentage = total > 0 ? Math.round((watched / total) * 100) : 0;

    const movies = trackedItems.filter((i) => i.tipo === 'movie');
    const movieWatched = movies.filter((i) => watchedIds.has(i.id)).length;

    const series = trackedItems.filter((i) => i.tipo === 'series');
    const seriesWatched = series.filter((i) => watchedIds.has(i.id)).length;

    const specials = trackedItems.filter((i) => i.tipo === 'special');
    const specialWatched = specials.filter((i) => watchedIds.has(i.id)).length;

    const phaseList = ['Fase 1', 'Fase 2', 'Fase 3', 'Fase 4', 'Fase 5', 'Fase 6'];
    const phases: Record<string, { total: number; watched: number; percentage: number }> = {};

    phaseList.forEach((phaseName) => {
      const phaseItems = trackedItems.filter((i) => i.fase === phaseName);
      const phaseWatched = phaseItems.filter((i) => watchedIds.has(i.id)).length;
      const pct = phaseItems.length > 0 ? Math.round((phaseWatched / phaseItems.length) * 100) : 0;
      phases[phaseName] = { total: phaseItems.length, watched: phaseWatched, percentage: pct };
    });

    return {
      total,
      watched,
      percentage,
      movies: { total: movies.length, watched: movieWatched },
      series: { total: series.length, watched: seriesWatched },
      specials: { total: specials.length, watched: specialWatched },
      phases,
    };
  }, [availableItems, watchedIds]);

  // Modal handlers
  const openDetailModal = useCallback((item: MCUItem) => {
    if (item.fechaLanzamiento && item.fechaLanzamiento > todayStr) return;
    setActiveDetailItem(item);
  }, [todayStr]);

  const closeDetailModal = useCallback(() => {
    setActiveDetailItem(null);
  }, []);

  // Actions
  const toggleWatched = useCallback(async (id: string) => {
    const nextIsWatched = !watchedIdsRef.current.has(id);
    const next = new Set(watchedIdsRef.current);
    if (nextIsWatched) next.add(id);
    else next.delete(id);
    applyWatchedIds(next);
    await mcuService.toggleWatchedState(id, nextIsWatched);
  }, [applyWatchedIds]);

  const setRating = useCallback((id: string, rating: number | null) => {
    setRatingsState((prev) => {
      const next = { ...prev };
      if (rating === null || rating === undefined) {
        delete next[id];
      } else {
        next[id] = rating;
      }
      storageService.saveRatings(next);
      return next;
    });
  }, []);

  const resetProgress = useCallback(async () => {
    const allIds = PRODUCTIONS.map((i) => i.id);
    applyWatchedIds(new Set());
    await mcuService.setMultipleWatchedState(allIds, false);
    storageService.saveRatings({});
  }, [applyWatchedIds]);

  const effectiveSettings = useMemo<UserSettings>(() => {
    const activeAvatarId = user ? (user.user_metadata?.avatar_id || settings.avatarId) : settings.avatarId;
    const resolvedPicUrl = getAvatarUrl(activeAvatarId, settings.profilePicUrl);

    return {
      ...settings,
      avatarId: activeAvatarId,
      userName: user ? (settings.userName && settings.userName !== 'Invitado' ? settings.userName : 'Usuario') : 'Invitado',
      profilePicUrl: resolvedPicUrl,
    };
  }, [settings, user]);

  const contextValue = useMemo<MCUContextType>(
    () => ({
      items,
      availableItems,
      upcomingItems,
      filteredItems,
      watchedIds,
      ratings,
      filters,
      stats,
      settings: effectiveSettings,
      currentView,
      activeDetailItem,
      user,
      authLoading,
      login,
      signup,
      logout,
      deleteAccount,
      requestPasswordReset,
      updatePassword,
      cookieConsent,
      acceptCookies,
      rejectCookies,
      resetCookieConsent,
      setCurrentView,
      openDetailModal,
      closeDetailModal,
      toggleWatched,
      setRating,
      resetProgress,
      setFilters,
      resetFilters,
      updateSettings,
      updateAvatar,
    }),
    [
      items,
      availableItems,
      upcomingItems,
      filteredItems,
      watchedIds,
      ratings,
      filters,
      stats,
      effectiveSettings,
      currentView,
      activeDetailItem,
      user,
      authLoading,
      login,
      signup,
      logout,
      deleteAccount,
      requestPasswordReset,
      updatePassword,
      cookieConsent,
      acceptCookies,
      rejectCookies,
      resetCookieConsent,
      setCurrentView,
      openDetailModal,
      closeDetailModal,
      toggleWatched,
      setRating,
      resetProgress,
      setFilters,
      resetFilters,
      updateSettings,
      updateAvatar,
    ]
  );

  return (
    <MCUContext.Provider value={contextValue}>
      {children}
    </MCUContext.Provider>
  );
};

export const useMCU = () => {
  const context = useContext(MCUContext);
  if (!context) throw new Error('useMCU debe ser usado dentro de un MCUProvider');
  return context;
};
