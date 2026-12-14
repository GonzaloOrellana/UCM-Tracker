import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { SMOOTH_EASE, fadeUp } from '../../utils/motion';

interface CompletionCardProps {
  baseDelay?: number;
}

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  r: number;
  g: number;
  b: number;
  age: number;
  life: number;
  seed: number;
}

interface Cell {
  c: number;
  r: number;
  tStart: number;
}

const TITLE_WORDS = 'Al fin podés descansar.'.split(' ');
const SUBTITLE_WORDS = 'El trabajo está hecho.'.split(' ');
const SUBTITLE_DELAY = TITLE_WORDS.length * 0.55 + 0.55;
const AUDIO_FADE_SECONDS = 5;

/**
 * Tarjeta del 100% del UCM: reproduce la escena final de Thanos con audio y,
 * al terminar, desintegra el último cuadro en ceniza (Endgame) para revelar el copy.
 */
export const CompletionCard: React.FC<CompletionCardProps> = ({ baseDelay = 0.3 }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);

  const [phase, setPhase] = useState<'playing' | 'dusting' | 'done'>('playing');
  const [showCopy, setShowCopy] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  // Intenta reproducir con audio; si el navegador exige interacción previa, arranca silenciado
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let cancelled = false;
    video.volume = 1;
    video.muted = false;
    video
      .play()
      .then(() => {
        if (!cancelled) setIsMuted(false);
      })
      .catch(() => {
        if (cancelled) return;
        video.muted = true;
        setIsMuted(true);
        video.play().catch(() => {});
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Atenúa el volumen suavemente en los últimos segundos antes de terminar el video
  useEffect(() => {
    if (phase !== 'playing') return;
    const id = window.setInterval(() => {
      const video = videoRef.current;
      if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
      const remaining = video.duration - video.currentTime;
      if (remaining <= AUDIO_FADE_SECONDS) {
        const ratio = Math.max(0, Math.min(1, remaining / AUDIO_FADE_SECONDS));
        video.volume = Math.pow(ratio, 1.8);
      } else if (video.volume !== 1) {
        video.volume = 1;
      }
    }, 50);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (video.paused && phase === 'playing') {
      video.play().catch(() => {});
    }
  };

  const startDisintegration = useCallback(() => {
    const video = videoRef.current;
    const container = containerRef.current;
    const canvas = canvasRef.current;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (
      reducedMotion ||
      !video ||
      !container ||
      !canvas ||
      !video.videoWidth ||
      !video.videoHeight
    ) {
      setShowCopy(true);
      setPhase('done');
      return;
    }

    const cw = container.clientWidth;
    const ch = container.clientHeight;
    if (!cw || !ch) {
      setShowCopy(true);
      setPhase('done');
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setShowCopy(true);
      setPhase('done');
      return;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Recorte exacto equivalente a CSS object-cover (centrado)
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const ca = cw / ch;
    const va = vw / vh;
    let sx = 0;
    let sy = 0;
    let sw = vw;
    let sh = vh;
    if (va > ca) {
      sw = vh * ca;
      sx = (vw - sw) / 2;
    } else {
      sh = vw / ca;
      sy = (vh - sh) / 2;
    }

    // Capa del último cuadro nítido (se va erosionando en parches orgánicos)
    const frameCanvas = document.createElement('canvas');
    frameCanvas.width = canvas.width;
    frameCanvas.height = canvas.height;
    const frameCtx = frameCanvas.getContext('2d');
    if (!frameCtx) {
      setShowCopy(true);
      setPhase('done');
      return;
    }
    frameCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    frameCtx.drawImage(video, sx, sy, sw, sh, 0, 0, cw, ch);

    // Muestreo rápido de color (1 px por celda) para colorear las cenizas con la escena real
    const cell = Math.max(4, Math.ceil(cw / 105));
    const cols = Math.ceil(cw / cell);
    const rows = Math.ceil(ch / cell);

    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = cols;
    sampleCanvas.height = rows;
    const sampleCtx = sampleCanvas.getContext('2d');
    if (!sampleCtx) {
      setShowCopy(true);
      setPhase('done');
      return;
    }
    sampleCtx.drawImage(video, sx, sy, sw, sh, 0, 0, cols, rows);
    const sampleData = sampleCtx.getImageData(0, 0, cols, rows).data;

    // Barrido lento de derecha a izquierda con ruido orgánico (estilo Endgame)
    const sweepDuration = 3.4;
    const cells: Cell[] = [];
    for (let r = 0; r < rows; r++) {
      const ny = r / rows;
      for (let c = 0; c < cols; c++) {
        const nx = c / cols;
        const wave = 0.14 * Math.sin(nx * 9.5 + ny * 4.2) * Math.cos(ny * 7.8 - nx * 3.1);
        const progress = (1 - nx) * 0.56 + ny * 0.14 + wave + Math.random() * 0.24;
        const clamped = Math.max(0, Math.min(1, progress));
        cells.push({ c, r, tStart: clamped * sweepDuration });
      }
    }
    cells.sort((a, b) => a.tStart - b.tStart);

    // Dibuja el cuadro inicial antes de ocultar el video (transición sin parpadeo)
    ctx.drawImage(frameCanvas, 0, 0, cw, ch);
    setPhase('dusting');

    const particles: DustParticle[] = [];
    let nextCellIdx = 0;
    let copyRevealed = false;
    let lastTs = performance.now();
    const startTs = lastTs;

    frameCtx.globalCompositeOperation = 'destination-out';

    const tick = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      const elapsed = (now - startTs) / 1000;

      while (nextCellIdx < cells.length && cells[nextCellIdx].tStart <= elapsed) {
        const item = cells[nextCellIdx++];

        const x = item.c * cell + cell * 0.5;
        const y = item.r * cell + cell * 0.5;

        frameCtx.beginPath();
        frameCtx.arc(
          x + (Math.random() - 0.5) * cell * 0.4,
          y + (Math.random() - 0.5) * cell * 0.4,
          cell * (0.72 + Math.random() * 0.28),
          0,
          Math.PI * 2
        );
        frameCtx.fill();

        const pIdx = (item.r * cols + item.c) * 4;
        const rCol = sampleData[pIdx];
        const gCol = sampleData[pIdx + 1];
        const bCol = sampleData[pIdx + 2];

        const count = Math.random() < 0.65 ? 2 : 1;
        for (let k = 0; k < count; k++) {
          particles.push({
            x: x + (Math.random() - 0.5) * cell,
            y: y + (Math.random() - 0.5) * cell,
            vx: 14 + Math.random() * 38,
            vy: -6 - Math.random() * 24,
            size: 1.3 + Math.random() * (cell * 0.42),
            r: rCol,
            g: gCol,
            b: bCol,
            age: 0,
            life: 1.5 + Math.random() * 1.4,
            seed: Math.random() * Math.PI * 2,
          });
        }
      }

      if (!copyRevealed && elapsed >= 2.1) {
        copyRevealed = true;
        setShowCopy(true);
      }

      ctx.clearRect(0, 0, cw, ch);

      if (nextCellIdx < cells.length) {
        ctx.drawImage(frameCanvas, 0, 0, cw, ch);
      }

      // Cenizas flotando lentamente en la brisa
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.age += dt;
        if (p.age >= p.life) {
          particles.splice(i, 1);
          continue;
        }
        const t = p.age / p.life;
        const wind = Math.sin(p.y * 0.03 + elapsed * 2.1 + p.seed) * 11;
        p.x += (p.vx + wind) * dt;
        p.y += p.vy * dt;
        p.vx *= 1 + 0.18 * dt;

        const ashMix = Math.min(1, t * 1.15);
        const r = Math.round(p.r * (1 - ashMix) + 86 * ashMix);
        const g = Math.round(p.g * (1 - ashMix) + 77 * ashMix);
        const b = Math.round(p.b * (1 - ashMix) + 68 * ashMix);
        const alpha = (1 - t) * (1 - t * 0.35);
        const sz = Math.max(0.8, p.size * (1 - t * 0.55));

        ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
        ctx.fillRect(p.x, p.y, sz, sz * 0.85);
      }

      if (nextCellIdx < cells.length || particles.length > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        setShowCopy(true);
        setPhase('done');
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const handleReplay = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setShowCopy(false);
    setPhase('playing');
    const video = videoRef.current;
    if (video) {
      video.currentTime = 0;
      video.volume = 1;
      video.muted = false;
      setIsMuted(false);
      video.play().catch(() => {
        video.muted = true;
        setIsMuted(true);
        video.play().catch(() => {});
      });
    }
  };

  return (
    <motion.div
      ref={containerRef}
      {...fadeUp(baseDelay, { y: 24, scale: 0.98, duration: 1.15 })}
      className="relative isolate w-full min-h-[268px] md:min-h-[258px] lg:h-full lg:min-h-[400px] rounded-[26px] lg:rounded-[30px] overflow-hidden bg-[#040714]"
    >
      {/* Escena final de Infinity War */}
      <video
        ref={videoRef}
        src="/Thanos.mp4"
        playsInline
        preload="auto"
        onEnded={startDisintegration}
        aria-label="Thanos contemplando el amanecer tras completar el UCM"
        className={`absolute inset-0 w-full h-full object-cover ${
          phase === 'playing' ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Fundido perimetral + sombra interior con desborde de 2px para sellar cualquier línea subpíxel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[2px] z-[25] rounded-[26px] lg:rounded-[30px]"
        style={{
          boxShadow: 'inset 0 0 28px 14px #040714',
          background: [
            'linear-gradient(to bottom, #040714 0%, #040714 4%, transparent 22%, transparent 78%, #040714 96%, #040714 100%)',
            'linear-gradient(to right, #040714 0%, #040714 3%, transparent 16%, transparent 84%, #040714 97%, #040714 100%)',
          ].join(', '),
        }}
      />

      {/* Control discreto de audio sin contenedor */}
      {phase === 'playing' && (
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? 'Activar sonido' : 'Silenciar video'}
          title={isMuted ? 'Activar sonido' : 'Silenciar'}
          className="absolute top-4 right-4 z-30 p-2 flex items-center gap-1.5 text-white/80 hover:text-white cursor-pointer active:scale-90 transition-all drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]"
        >
          {isMuted ? (
            <>
              <VolumeX className="w-5 h-5 shrink-0" />
              <span className="font-display font-semibold text-xs">Activar sonido</span>
            </>
          ) : (
            <Volume2 className="w-5 h-5 shrink-0" />
          )}
        </button>
      )}

      {/* Copy revelado palabra por palabra en dos tiempos tras la desintegración */}
      {showCopy && (
        <div className="relative z-10 w-full h-full min-h-[268px] md:min-h-[258px] lg:min-h-[400px] p-6 lg:p-10 flex flex-col items-center justify-center text-center gap-3">
          <h3 className="relative font-display font-bold text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight flex flex-wrap items-center justify-center gap-x-[0.3em] gap-y-1">
            {TITLE_WORDS.map((word, idx) => (
              <motion.span
                key={`t-${idx}`}
                initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{
                  duration: 1.4,
                  delay: idx * 0.55,
                  ease: SMOOTH_EASE,
                }}
                className="inline-block"
              >
                {word}
              </motion.span>
            ))}
          </h3>
          <p className="relative font-display font-medium text-sm sm:text-base lg:text-lg text-white/60 tracking-tight flex flex-wrap items-center justify-center gap-x-[0.3em] gap-y-1">
            {SUBTITLE_WORDS.map((word, idx) => (
              <motion.span
                key={`s-${idx}`}
                initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{
                  duration: 1.3,
                  delay: SUBTITLE_DELAY + idx * 0.45,
                  ease: SMOOTH_EASE,
                }}
                className="inline-block"
              >
                {word}
              </motion.span>
            ))}
          </p>
        </div>
      )}

      {/* Repetir escena (sin contenedor, por encima del fundido perimetral) */}
      {phase === 'done' && (
        <motion.button
          type="button"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          whileHover={{ opacity: 1 }}
          transition={{ duration: 0.9, ease: SMOOTH_EASE }}
          onClick={handleReplay}
          aria-label="Ver escena de nuevo"
          title="Ver escena de nuevo"
          className="absolute top-4 right-4 z-30 p-2 text-white cursor-pointer active:scale-90 transition-transform"
        >
          <RotateCcw className="w-5 h-5" />
        </motion.button>
      )}

      {/* Lienzo de cenizas (Endgame) por encima del copy para que el texto emerja del polvo */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`absolute inset-0 w-full h-full pointer-events-none z-20 ${
          phase === 'dusting' ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </motion.div>
  );
};
