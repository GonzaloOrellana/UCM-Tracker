import React, { useRef } from 'react';
import { motion, AnimatePresence, PanInfo } from 'framer-motion';
import { Check, ChevronDown, ChevronUp, Play, Trophy } from 'lucide-react';
import { MCUItem } from '../../types/mcu';
import { HORIZONTAL_POSTERS } from '../../data/horizontalPosters';
import { getPlatformInfo } from '../../utils/platformHelper';
import { SMOOTH_EASE, fadeUp } from '../../utils/motion';

interface NextUpStackProps {
  list: MCUItem[];
  index: number;
  onChangeIndex: (index: number) => void;
  onMarkWatched: (item: MCUItem) => void;
  onOpenDetail: (item: MCUItem) => void;
  onNavigateUpcoming: () => void;
  baseDelay?: number;
}

const PRIORITY_LABEL: Record<string, string> = {
  esencial: 'Esencial',
  recomendada: 'Recomendada',
  complementaria: 'Complementaria',
  opcional: 'Opcional',
};

/** Colores por prioridad (los mismos del punto de prioridad del catálogo). */
const PRIORITY_THEME: Record<string, { accent: string; mid: string; end: string }> = {
  esencial: { accent: '#EF4444', mid: 'rgba(168,21,28,0.78)', end: '#C81D25' },
  recomendada: { accent: '#10B981', mid: 'rgba(4,120,87,0.78)', end: '#059669' },
  complementaria: { accent: '#F59E0B', mid: 'rgba(180,83,9,0.78)', end: '#D97706' },
  opcional: { accent: '#A1A1AA', mid: 'rgba(63,63,70,0.8)', end: '#52525B' },
};
const priorityTheme = (item: MCUItem) => PRIORITY_THEME[item.prioridad ?? ''] ?? PRIORITY_THEME.esencial;

const TYPE_LABEL: Record<string, string> = { movie: 'Película', series: 'Serie', special: 'Especial' };

const horizontalPoster = (item: MCUItem) =>
  item.urlPosterHorizontal || HORIZONTAL_POSTERS[item.id] || item.urlPoster;

const metaLine = (item: MCUItem) =>
  [TYPE_LABEL[item.tipo], item.duracion, item.anioLanzamiento, item.fase].filter(Boolean).join(' · ');

/**
 * "Siguiente en tu lista": la producción actual en una tarjeta grande y las dos
 * siguientes asomando por detrás como un mazo apilado (Figma · carrusel apilado).
 */
export const NextUpStack: React.FC<NextUpStackProps> = ({
  list,
  index,
  onChangeIndex,
  onMarkWatched,
  onOpenDetail,
  onNavigateUpcoming,
  baseDelay = 0.3,
}) => {
  const current = list[index];

  // Dirección del último cambio (1 = adelante, -1 = atrás) para animar en el sentido correcto
  const lastIndex = useRef(index);
  const direction = useRef(1);
  if (index !== lastIndex.current) {
    direction.current = index > lastIndex.current ? 1 : -1;
    lastIndex.current = index;
  }
  // Evita que el swipe dispare la apertura del detalle
  const dragged = useRef(false);

  const goPrev = () => index > 0 && onChangeIndex(index - 1);
  const goNext = () => index < list.length - 1 && onChangeIndex(index + 1);

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const { offset, velocity } = info;
    if (offset.x < -60 || velocity.x < -400) goNext();
    else if (offset.x > 60 || velocity.x > 400) goPrev();
  };

  if (!current) {
    return (
      <motion.div
        {...fadeUp(baseDelay, { y: 24, scale: 0.98, duration: 1.15 })}
        className="tactile-bento-card rounded-[26px] p-6 flex flex-col items-center justify-center text-center min-h-[268px] lg:h-full border-amber-500/40"
      >
        <Trophy className="w-9 h-9 text-amber-400 mb-2 drop-shadow-[0_0_10px_rgba(245,200,66,0.5)]" />
        <h3 className="font-display text-xl font-bold text-white">¡Multiverso al 100%!</h3>
        <p className="text-sm text-zinc-300 mt-1">Completaste todas las producciones disponibles.</p>
        <button
          onClick={onNavigateUpcoming}
          className="mt-4 bg-white text-[#12131A] font-sans font-bold text-sm px-5 py-2.5 rounded-full cursor-pointer active:scale-95 transition-transform"
        >
          Ver próximos estrenos
        </button>
      </motion.div>
    );
  }

  // Las dos siguientes, de la más lejana (arriba) a la más cercana
  const peeks = [list[index + 2], list[index + 1]]
    .map((item, i) => ({ item, offset: 2 - i }))
    .filter((p): p is { item: MCUItem; offset: number } => Boolean(p.item));

  const platform = getPlatformInfo(current.urlOficial, current);

  return (
    <div className="relative pt-[76px] lg:pt-20 h-full flex flex-col">
      {/* Tarjetas que asoman detrás */}
      {peeks.map(({ item, offset }) => (
        <motion.div
          key={`peek-slot-${offset}`}
          {...fadeUp(baseDelay + (offset === 1 ? 0.18 : 0.3), { y: 20, duration: 1.0 })}
          className={`absolute h-[120px] ${
            offset === 2
              ? 'top-0 inset-x-6 lg:left-14 lg:right-14'
              : 'top-[38px] lg:top-10 inset-x-3 lg:left-7 lg:right-7'
          }`}
        >
          <button
            type="button"
            onClick={() => onChangeIndex(index + offset)}
            title={`Ir a ${item.titulo}`}
            className="relative w-full h-full rounded-3xl overflow-hidden border border-white/[0.14] text-left cursor-pointer transition-transform duration-300 hover:-translate-y-1 block"
          >
            <img src={horizontalPoster(item)} alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0D0E17]/55 to-[#0D0E17]/90" />
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(90deg, ${priorityTheme(item).accent}8C 0%, ${priorityTheme(item).accent}1A 55%, transparent 100%)`,
              }}
            />
            <span className="absolute top-[11px] inset-x-4 lg:inset-x-6 font-sans lg:font-display font-bold lg:font-semibold text-[13px] lg:text-[15px] text-white truncate">
              {item.titulo}
            </span>
          </button>
        </motion.div>
      ))}

      {/* Tarjeta principal */}
      <motion.div
        {...fadeUp(baseDelay, { y: 26, scale: 0.98, duration: 1.15 })}
        className="relative z-10 flex-1 flex flex-col"
      >
        <AnimatePresence mode="popLayout" initial={false} custom={direction.current}>
          <motion.div
            key={current.id}
            custom={direction.current}
            variants={{
              enter: (dir: number) => ({ opacity: 0, y: dir > 0 ? -24 : 30, scale: 0.97 }),
              center: { opacity: 1, y: 0, x: 0, scale: 1 },
              exit: (dir: number) => ({ opacity: 0, y: dir > 0 ? 30 : -24, scale: 0.97 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.52, ease: SMOOTH_EASE }}
          drag={list.length > 1 ? 'x' : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.35}
          dragSnapToOrigin
          onDragStart={() => {
            dragged.current = true;
          }}
          onDragEnd={handleDragEnd}
          onPointerDown={() => {
            dragged.current = false;
          }}
          onClick={() => {
            if (dragged.current) return;
            onOpenDetail(current);
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenDetail(current);
            }
          }}
          className="relative z-10 flex-1 min-h-[268px] md:min-h-[258px] lg:min-h-[400px] rounded-[26px] lg:rounded-[30px] overflow-hidden cursor-pointer shadow-[0_18px_40px_-10px_rgba(0,0,0,0.7)] border border-white/10 group/hero"
        >
          <img
            src={horizontalPoster(current)}
            alt={current.titulo}
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover object-[70%_center] transition-transform duration-700 group-hover/hero:scale-105"
            onError={(e) => {
              if (e.currentTarget.src !== current.urlPoster) e.currentTarget.src = current.urlPoster;
            }}
          />
          {/* Degradado según la prioridad */}
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0) 30%, ${priorityTheme(current).mid} 82%, ${priorityTheme(current).end} 100%)`,
            }}
          />
          <div className="absolute inset-0 hidden lg:block bg-gradient-to-r from-black/55 via-black/10 to-transparent" />

          {/* Prioridad */}
          {current.prioridad && (
            <span
              style={{ color: priorityTheme(current).end }}
              className="absolute top-4 left-4 lg:top-6 lg:left-10 bg-white font-sans font-bold text-[9px] lg:text-[13px] px-2.5 lg:px-3 py-[5px] lg:py-1.5 rounded-full">
              {PRIORITY_LABEL[current.prioridad]}
            </span>
          )}

          {/* Flechas (móvil/tablet) */}
          {list.length > 1 && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="lg:hidden absolute top-3 right-3 z-20 flex items-center gap-2"
            >
              <button
                type="button"
                aria-label="Producción anterior"
                disabled={index === 0}
                onClick={goPrev}
                className="glass-btn w-10 h-10 rounded-full flex items-center justify-center text-white cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronDown className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Siguiente producción"
                disabled={index >= list.length - 1}
                onClick={goNext}
                className="glass-btn w-10 h-10 rounded-full flex items-center justify-center text-white cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronUp className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Flechas (escritorio) */}
          {list.length > 1 && (
            <div className="hidden lg:flex absolute right-6 top-1/2 -translate-y-1/2 flex-col gap-3 z-20">
              <button
                type="button"
                aria-label="Producción anterior"
                disabled={index === 0}
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeIndex(index - 1);
                }}
                className="glass-btn w-11 h-11 rounded-full flex items-center justify-center text-white cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronUp className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Siguiente producción"
                disabled={index >= list.length - 1}
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeIndex(index + 1);
                }}
                className="glass-btn w-11 h-11 rounded-full flex items-center justify-center text-white cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronDown className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Contenido */}
          <div className="absolute inset-x-4 bottom-4 lg:inset-x-10 lg:bottom-9">
            <h3 className="font-display font-extrabold text-white text-[30px] lg:text-[56px] leading-[1.05] tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)] line-clamp-2">
              {current.titulo}
            </h3>
            <p className="mt-1 lg:mt-3 font-sans lg:font-display font-bold lg:font-medium text-[10.5px] lg:text-base text-white/85">
              {metaLine(current)}
            </p>
            {current.resumen && (
              <p className="hidden lg:block mt-2 max-w-[420px] xl:max-w-[440px] font-sans text-[13px] leading-[1.35] text-white/80 line-clamp-2">
                {current.resumen}
              </p>
            )}

            <div className="mt-2.5 lg:mt-5 flex items-center gap-2.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onMarkWatched(current);
                }}
                className="h-[50px] pl-[26px] pr-6 rounded-full bg-white text-[#12131A] flex items-center gap-2 font-sans font-bold text-[15px] shadow-[0_8px_16px_rgba(0,0,0,0.35)] cursor-pointer active:scale-95 transition-transform"
              >
                <Check className="w-[18px] h-[18px]" style={{ color: priorityTheme(current).end }} strokeWidth={3} />
                Marcar como vista
              </button>
              {!platform.inTheaters && (
                <a
                  href={platform.watchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  title={platform.tooltip}
                  aria-label={platform.tooltip}
                  className="w-[50px] h-[50px] rounded-full flex items-center justify-center bg-white/[0.18] border border-white/40 backdrop-blur-xl text-white active:scale-95 transition-transform"
                >
                  <Play className="w-[18px] h-[18px] fill-white" />
                </a>
              )}
            </div>
          </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
