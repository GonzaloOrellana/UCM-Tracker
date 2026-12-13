import { Home, Film, Calendar, Map, LucideIcon } from 'lucide-react';
import { NavView } from '../types/mcu';

export interface NavItem {
  id: 'inicio' | 'catalogo' | 'estrenos' | 'mapa';
  label: string;
  icon: LucideIcon;
  /** Vista a la que navega al tocarlo */
  view: NavView;
  /** Vistas en las que la pestaña se muestra activa */
  activeFor: NavView[];
}

// Navegación del rediseño glass: 4 pestañas (Figma · "Navegación glass")
export const NAV_ITEMS: NavItem[] = [
  { id: 'inicio', label: 'Inicio', icon: Home, view: 'dashboard', activeFor: ['dashboard', 'doomsday'] },
  { id: 'catalogo', label: 'Catálogo', icon: Film, view: 'catalog', activeFor: ['catalog', 'movies', 'series', 'specials'] },
  { id: 'estrenos', label: 'Próximos', icon: Calendar, view: 'upcoming', activeFor: ['upcoming'] },
  { id: 'mapa', label: 'Mapa', icon: Map, view: 'roadmap', activeFor: ['roadmap'] },
];

export const isNavItemActive = (item: NavItem, currentView: NavView): boolean =>
  item.activeFor.includes(currentView);
