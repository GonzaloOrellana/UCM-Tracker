import React, { useEffect, useId, useRef, useState } from 'react';
import { ArcReactorRear } from './ArcReactorFaces';
import { ArcReactorModel, DEPTH, SCENE } from './ArcReactorModel';

interface ProgressGaugeProps {
  watched: number;
  total: number;
  percentage: number;
}

type RenderMode = 'rest-front' | 'active' | 'rest-back';

const FRICTION = 0.955;
const DRAG_FACTOR = 0.55; // grados por píxel arrastrado
const IDLE_COLLAPSE_MS = 350;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const restModeForAngle = (angle: number): 'rest-front' | 'rest-back' =>
  Math.abs(Math.round(angle / 180)) % 2 === 1 ? 'rest-back' : 'rest-front';

/**
 * Progreso total como un reactor Arc en forma de medalla 3D.
 * Se gira arrastrando (dedo o mouse) con inercia y se acomoda de frente o de dorso,
 * como las medallas de la app Fitness. Cada luz equivale a un 10 %.
 */
export const ProgressGauge: React.FC<ProgressGaugeProps> = React.memo(({ watched, total, percentage }) => {
  const pct = Math.max(0, Math.min(100, Math.round(percentage)));
  const uid = useId().replace(/:/g, '');
  const coinRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const backSheenRef = useRef<HTMLDivElement>(null);
  const idleTimerRef = useRef<number>(0);
  const [lit, setLit] = useState(false);
  const [mode, setMode] = useState<RenderMode>('rest-front');
  const stageRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(210 / SCENE);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => {
      const next = el.offsetWidth / SCENE;
      if (next > 0) setScale((prev) => (prev === next ? prev : next));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Estado físico fuera de React para animar a 60 fps sin re-render
  const phys = useRef({
    angle: 0,
    velocity: 0,
    dragging: false,
    startX: 0,
    startY: 0,
    startAngle: 0,
    lastX: 0,
    lastT: 0,
    moved: false,
    decided: false,
    raf: 0,
  });

  useEffect(() => {
    const t = window.setTimeout(() => setLit(true), 250);
    return () => window.clearTimeout(t);
  }, []);

  const clearIdleTimer = () => {
    if (idleTimerRef.current) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = 0;
    }
  };

  /** Monta el volumen 3D (canto + dorso) solo cuando el usuario interactúa con el reactor. */
  const activate3D = () => {
    clearIdleTimer();
    if (coinRef.current) coinRef.current.style.willChange = 'transform';
    setMode((prev) => (prev === 'active' ? prev : 'active'));
  };

  /** Libera las capas ocultas una vez asentado en 0° o 180°. */
  const collapseToRest = (angle: number, immediate = false) => {
    clearIdleTimer();
    if (coinRef.current) coinRef.current.style.willChange = '';
    const nextRest = restModeForAngle(angle);
    if (immediate) {
      setMode(nextRest);
      return;
    }
    idleTimerRef.current = window.setTimeout(() => {
      idleTimerRef.current = 0;
      setMode(nextRest);
    }, IDLE_COLLAPSE_MS);
  };

  const render = () => {
    const { angle } = phys.current;
    if (coinRef.current) coinRef.current.style.transform = `rotateY(${angle}deg)`;
    // Reflejo acelerado en GPU (translate3d + opacity, 0 repaints por cuadro)
    const rad = (angle * Math.PI) / 180;
    const shift = Math.sin(rad) * 36;
    const strength = 0.12 + Math.abs(Math.sin(rad)) * 0.35;
    if (sheenRef.current) {
      sheenRef.current.style.transform = `translate3d(${shift}%, 0, 0)`;
      sheenRef.current.style.opacity = String(strength);
    }
    if (backSheenRef.current) {
      backSheenRef.current.style.transform = `translate3d(${-shift}%, 0, 0)`;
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
      collapseToRest(p.angle, true);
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
          collapseToRest(p.angle);
          return;
        }
      }
      render();
      p.raf = requestAnimationFrame(step);
    };
    p.raf = requestAnimationFrame(step);
  };

  useEffect(
    () => () => {
      stopLoop();
      clearIdleTimer();
    },
    [],
  );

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
    if (p.decided) {
      activate3D();
      e.currentTarget.setPointerCapture(e.pointerId);
    }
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
      activate3D();
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (Math.abs(dx) > 3) p.moved = true;
    const now = performance.now();
    const dt = Math.max(1, now - p.lastT);
    // velocidad en grados por cuadro (~16 ms)
    p.velocity = Math.max(-45, Math.min(45, ((e.clientX - p.lastX) * DRAG_FACTOR * 16) / Math.max(8, dt)));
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
      activate3D();
      p.velocity = 22;
    }
    settle();
  };

  const onPointerCancel = () => {
    const p = phys.current;
    if (!p.dragging) return;
    p.dragging = false;
    // Si el navegador canceló el gesto (ej. scroll vertical), no disparar giro por toque
    if (p.moved) {
      settle();
    } else {
      collapseToRest(p.angle, true);
    }
  };

  const flip = () => {
    const p = phys.current;
    activate3D();
    p.velocity = 22;
    settle();
  };

  const showFront = mode !== 'rest-back';
  const showShell = mode === 'active';
  const showRear = mode !== 'rest-front';

  return (
    <div className="relative w-full flex flex-col items-center select-none">
      {/* Halo celeste según el progreso (gradiente radial suave sin filter: blur) */}
      <div
        aria-hidden="true"
        className="absolute top-[calc(6%-18px)] md:top-[calc(6%-40px)] left-1/2 -translate-x-1/2 w-[336px] h-[336px] md:w-[380px] md:h-[380px] 3xl:w-[420px] 3xl:h-[420px] max-w-[100vw] rounded-full pointer-events-none transition-opacity duration-[1500ms]"
        style={{
          background:
            'radial-gradient(closest-side, rgba(63,212,255,0.48) 0%, rgba(63,212,255,0.28) 32%, rgba(63,212,255,0.11) 60%, rgba(63,212,255,0.025) 82%, rgba(63,212,255,0) 100%)',
          opacity: lit ? 0.15 + 0.45 * (pct / 100) : 0,
        }}
      />

      <div
        ref={stageRef}
        role="button"
        tabIndex={0}
        aria-label={`Reactor Arc: ${pct}% del UCM visto, ${watched} de ${total}. Arrastrá o tocá para girarlo.`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            flip();
          }
        }}
        className="relative w-[210px] h-[210px] md:w-[220px] md:h-[220px] 3xl:w-[260px] 3xl:h-[260px] cursor-grab active:cursor-grabbing outline-none rounded-full focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-4 focus-visible:ring-offset-[#040714]"
        style={{ perspective: '900px', touchAction: 'pan-y' }}
      >
        <div ref={coinRef} className="relative w-full h-full" style={{ transformStyle: 'preserve-3d' }}>
          <div
            className="absolute left-1/2 top-1/2"
            style={{
              width: SCENE,
              height: SCENE,
              marginLeft: -SCENE / 2,
              marginTop: -SCENE / 2,
              transformStyle: 'preserve-3d',
              transform: `scale3d(${scale}, ${scale}, ${scale})`,
            }}
          >
            <ArcReactorModel uid={uid} percentage={pct} lit={lit} showFront={showFront} showShell={showShell} />
            {/* Reflejo frontal acelerado en GPU (translate3d) */}
            {showFront && (
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-full overflow-hidden pointer-events-none"
                style={{
                  transform: `translateZ(${DEPTH / 2 + 1}px)`,
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
              >
                <div
                  ref={sheenRef}
                  className="absolute inset-y-0 -left-[75%] w-[250%] pointer-events-none"
                  style={{
                    background: 'linear-gradient(115deg, transparent 32%, rgba(255,255,255,0.4) 48%, transparent 64%)',
                    transform: 'translate3d(0%, 0, 0)',
                    opacity: 0.12,
                  }}
                />
              </div>
            )}

            {/* Dorso: montado solo durante el giro o cuando descansa de espaldas */}
            {showRear && <ArcReactorRear uid={uid} sheenRef={backSheenRef} />}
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
});

ProgressGauge.displayName = 'ProgressGauge';
