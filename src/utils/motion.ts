import type { MotionProps, Transition } from 'framer-motion';

/**
 * Curva de desaceleración suave y cinematográfica para entradas de pantalla.
 * Evita el "golpe" inicial rápido y aterriza de forma progresiva.
 */
export const SMOOTH_EASE: [number, number, number, number] = [0.22, 0.8, 0.36, 1];

/** Duración base para entradas de bloques y tarjetas principales (en segundos). */
export const ENTER_DURATION = 1.05;

/** Duración para transiciones interactivas (pestañas, modales, desplegables). */
export const INTERACTIVE_DURATION = 0.55;

/** Intervalo escalonado entre secciones principales de una vista. */
export const STAGGER_SECTION = 0.14;

/** Intervalo escalonado entre elementos hermanos (tarjetas, chips, ítems). */
export const STAGGER_ITEM = 0.08;

interface FadeOptions {
  y?: number;
  x?: number;
  scale?: number;
  duration?: number;
}

/** Entrada escalonada desde abajo hacia arriba con desaceleración suave. */
export const fadeUp = (
  delay = 0,
  { y = 22, x = 0, scale, duration = ENTER_DURATION }: FadeOptions = {}
): Pick<MotionProps, 'initial' | 'animate' | 'transition'> => ({
  initial: {
    opacity: 0,
    y,
    ...(x !== 0 ? { x } : {}),
    ...(scale !== undefined ? { scale } : {}),
  },
  animate: {
    opacity: 1,
    y: 0,
    ...(x !== 0 ? { x: 0 } : {}),
    ...(scale !== undefined ? { scale: 1 } : {}),
  },
  transition: {
    duration,
    delay,
    ease: SMOOTH_EASE,
  },
});

/** Entrada escalonada desde arriba (barras superiores y cabeceras flotantes). */
export const fadeDown = (
  delay = 0,
  { y = -16, scale, duration = 1.0 }: FadeOptions = {}
): Pick<MotionProps, 'initial' | 'animate' | 'transition'> =>
  fadeUp(delay, { y, scale, duration });

/** Entrada escalonada al entrar en el viewport (ideal para grillas largas y secciones bajas). */
export const fadeUpInView = (
  delay = 0,
  { y = 22, scale, duration = ENTER_DURATION, amount = 0.06 }: FadeOptions & { amount?: number } = {}
): Pick<MotionProps, 'initial' | 'whileInView' | 'viewport' | 'transition'> => ({
  initial: {
    opacity: 0,
    y,
    ...(scale !== undefined ? { scale } : {}),
  },
  whileInView: {
    opacity: 1,
    y: 0,
    ...(scale !== undefined ? { scale: 1 } : {}),
  },
  viewport: { once: true, amount },
  transition: {
    duration,
    delay,
    ease: SMOOTH_EASE,
  },
});

/** Transición suave para cambios de pestañas dentro de AnimatePresence. */
export const smoothTabTransition: Transition = {
  duration: INTERACTIVE_DURATION,
  ease: SMOOTH_EASE,
};
