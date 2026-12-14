import React, { useEffect, useId, useRef, useState } from 'react';
import { ARC_LAYERS, ArcReactorBack, ArcReactorLayer } from './ArcReactorFaces';

interface ProgressGaugeProps {
  watched: number;
  total: number;
  percentage: number;
}

const THICKNESS = 16; // grosor del canto de la medalla (px)
const EDGE_LAYERS = 16;
const FRICTION = 0.955;
const DRAG_FACTOR = 0.55; // grados por píxel arrastrado

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Progreso total como un reactor Arc en forma de medalla 3D.
 * Se gira arrastrando (dedo o mouse) con inercia y se acomoda de frente o de dorso,
 * como las medallas de la app Fitness. Cada luz equivale a un 10 %.
 */
export const ProgressGauge: React.FC<ProgressGaugeProps> = ({ watched, total, percentage }) => {
  const pct = Math.max(0, Math.min(100, Math.round(percentage)));
  const uid = useId().replace(/:/g, '');
  const coinRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const backSheenRef = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(false);

  // Estado físico fuera de React para animar a 60 fps sin re-render
  const phys = useRef({ angle: 0, velocity: 0, dragging: false, startX: 0, startY: 0, startAngle: 0, lastX: 0, lastT: 0, moved: false, decided: false, raf: 0 });

  useEffect(() => {
    const t = window.setTimeout(() => setLit(true), 250);
    return () => window.clearTimeout(t);
  }, []);

  const render = () => {
    const { angle } = phys.current;
    if (coinRef.current) coinRef.current.style.transform = `rotateY(${angle}deg)`;
    // Reflejo que se desplaza con el giro
    const rad = (angle * Math.PI) / 180;
    const shift = Math.sin(rad) * 60;
    const strength = 0.12 + Math.abs(Math.sin(rad)) * 0.35;
    if (sheenRef.current) {
      sheenRef.current.style.backgroundPosition = `${50 - shift}% 50%`;
      sheenRef.current.style.opacity = String(strength);
    }
    if (backSheenRef.current) {
      backSheenRef.current.style.backgroundPosition = `${50 + shift}% 50%`;
      backSheenRef.current.style.opacity = String(strength);
    }
  };

  const stopLoop = () => cancelAnimationFrame(phys.current.raf);

  // Inercia y luego resorte hacia la cara más cercana (0° o 180°)
  const settle = () => {
    stopLoop();
    const p = phys.current;
    if (prefersReducedMotion()) {
      p.angle = Math.round(p.angle / 180) * 180;
      p.velocity = 0;
      render();
      return;
    }
    let springing = false;
    let target = 0;
    let last = performance.now();
    // Un paso de física equivale a un cuadro de 60 Hz; se repite según el tiempo real
    // para que gire igual en pantallas de 60, 90 o 120 Hz.
    const tick = (): boolean => {
      if (!springing) {
        p.angle += p.velocity;
        p.velocity *= FRICTION;
        if (Math.abs(p.velocity) < 1.2) {
          springing = true;
          target = Math.round(p.angle / 180) * 180;
        }
      } else {
        const force = (target - p.angle) * 0.09;
        p.velocity = (p.velocity + force) * 0.78;
        p.angle += p.velocity;
        if (Math.abs(target - p.angle) < 0.15 && Math.abs(p.velocity) < 0.15) {
          p.angle = target;
          p.velocity = 0;
          return true;
        }
      }
      return false;
    };
    const step = (now: number) => {
      const steps = Math.min(4, Math.max(1, Math.round((now - last) / 16.67)));
      last = now;
      for (let i = 0; i < steps; i++) {
        if (tick()) {
          render();
          return;
        }
      }
      render();
      p.raf = requestAnimationFrame(step);
    };
    p.raf = requestAnimationFrame(step);
  };

  useEffect(() => () => stopLoop(), []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = phys.current;
    stopLoop();
    p.dragging = true;
    p.decided = e.pointerType === 'mouse';
    p.moved = false;
    p.startX = p.lastX = e.clientX;
    p.startY = e.clientY;
    p.startAngle = p.angle;
    p.lastT = performance.now();
    p.velocity = 0;
    if (p.decided) e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = phys.current;
    if (!p.dragging) return;
    const dx = e.clientX - p.startX;
    const dy = e.clientY - p.startY;
    // En táctil, decidir si es giro (horizontal) o scroll (vertical)
    if (!p.decided) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        p.dragging = false;
        return;
      }
      p.decided = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (Math.abs(dx) > 3) p.moved = true;
    const now = performance.now();
    const dt = Math.max(1, now - p.lastT);
    // velocidad en grados por cuadro (~16 ms)
    p.velocity = ((e.clientX - p.lastX) * DRAG_FACTOR * 16) / dt;
    p.lastX = e.clientX;
    p.lastT = now;
    p.angle = p.startAngle + dx * DRAG_FACTOR;
    render();
  };

  const onPointerUp = () => {
    const p = phys.current;
    if (!p.dragging) return;
    p.dragging = false;
    if (!p.moved) {
      // Toque sin arrastre: un giro con impulso
      p.velocity = 22;
    }
    settle();
  };

  const flip = () => {
    const p = phys.current;
    p.velocity = 22;
    settle();
  };

  return (
    <div className="relative w-full flex flex-col items-center select-none">
      {/* Halo celeste según el progreso */}
      <div
        aria-hidden="true"
        className="absolute top-[6%] left-1/2 -translate-x-1/2 w-[300px] h-[300px] 3xl:w-[340px] 3xl:h-[340px] rounded-full blur-[50px] pointer-events-none transition-opacity duration-[1500ms]"
        style={{
          background: 'radial-gradient(closest-side, rgba(63,212,255,0.55), rgba(63,212,255,0))',
          opacity: lit ? 0.15 + 0.45 * (pct / 100) : 0,
        }}
      />

      <div
        role="button"
        tabIndex={0}
        aria-label={`Reactor Arc: ${pct}% del UCM visto, ${watched} de ${total}. Arrastrá o tocá para girarlo.`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            flip();
          }
        }}
        className="relative w-[210px] h-[210px] md:w-[220px] md:h-[220px] 3xl:w-[260px] 3xl:h-[260px] cursor-grab active:cursor-grabbing outline-none rounded-full focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-4 focus-visible:ring-offset-[#040714]"
        style={{ perspective: '900px', touchAction: 'pan-y' }}
      >
        <div
          ref={coinRef}
          className="relative w-full h-full will-change-transform"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Canto: discos apilados que dan grosor al girar */}
          {Array.from({ length: EDGE_LAYERS }, (_, i) => {
            const z = -THICKNESS / 2 + (THICKNESS * (i + 0.5)) / EDGE_LAYERS;
            const shade = 0.55 + 0.3 * Math.sin((i / EDGE_LAYERS) * Math.PI);
            return (
              <div
                key={i}
                aria-hidden="true"
                className="absolute inset-0 rounded-full"
                style={{
                  transform: `translateZ(${z}px)`,
                  background: `linear-gradient(90deg, rgba(40,48,56,1), rgba(${Math.round(160 * shade)},${Math.round(172 * shade)},${Math.round(184 * shade)},1) 50%, rgba(40,48,56,1))`,
                }}
              />
            );
          })}

          {/* Frente en capas: cada pieza a su altura, así al girar se ve el relieve */}
          {ARC_LAYERS.map(({ layer, z }) => (
            <div
              key={layer}
              className="absolute inset-0 pointer-events-none"
              style={{
                transform: `translateZ(${THICKNESS / 2 + z}px)`,
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
            >
              <ArcReactorLayer uid={uid} layer={layer} percentage={pct} lit={lit} />
            </div>
          ))}
          {/* Pared del bisel: une la placa de fondo con el aro exterior elevado */}
          {[1.5, 3, 4.5].map((z) => (
            <div
              key={`rim-${z}`}
              aria-hidden="true"
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                transform: `translateZ(${THICKNESS / 2 + z}px)`,
                border: '6px solid #4B5662',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
            />
          ))}
          {/* Reflejo que recorre la cara según el ángulo */}
          <div
            ref={sheenRef}
            aria-hidden="true"
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{
              transform: `translateZ(${THICKNESS / 2 + 12}px)`,
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              background: 'linear-gradient(115deg, transparent 32%, rgba(255,255,255,0.4) 48%, transparent 64%)',
              backgroundSize: '250% 100%',
              backgroundPosition: '50% 50%',
              opacity: 0.12,
            }}
          />

          {/* Dorso */}
          <div
            className="absolute inset-0 rounded-full overflow-hidden"
            style={{
              transform: `rotateY(180deg) translateZ(${THICKNESS / 2}px)`,
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
            }}
          >
            <ArcReactorBack uid={uid} />
            <div
              ref={backSheenRef}
              aria-hidden="true"
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                background: 'linear-gradient(115deg, transparent 30%, rgba(255,255,255,0.6) 48%, transparent 66%)',
                backgroundSize: '250% 100%',
                backgroundPosition: '50% 50%',
                opacity: 0.12,
              }}
            />
          </div>
        </div>
      </div>

      {/* Porcentaje */}
      <div className="relative mt-4 flex flex-col items-center" aria-live="polite">
        <span className="font-display font-extrabold text-white text-[36px] md:text-[40px] 3xl:text-[46px] leading-none tracking-tight">
          {pct}%
        </span>
        <span className="mt-2 font-sans font-bold text-[13px] text-zinc-300">
          {watched} de {total} vistos
        </span>
      </div>
    </div>
  );
};
