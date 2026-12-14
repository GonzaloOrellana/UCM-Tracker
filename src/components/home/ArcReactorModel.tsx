import React from 'react';

/**
 * Reactor Arc MK I en 3D con CSS, inspirado en la réplica física:
 * un cilindro grueso con un anillo de luz translúcido segmentado, diez bobinas de cobre
 * que lo envuelven por arriba y por el costado, un anillo negro ranurado y un núcleo
 * que es un túnel de anillos de luz (efecto espejo infinito).
 *
 * Todo se dibuja en una escena de 240 × 240 px; quien lo usa la escala.
 * Debe renderizarse dentro de un contenedor con transform-style: preserve-3d.
 */

export const SCENE = 240;
/** Grosor del cilindro (px de escena). */
export const DEPTH = 46;
const C = SCENE / 2;
const HALF = DEPTH / 2;
const CYAN = '#3FD4FF';
const COIL_HALF_DEG = 8.5;
const R_RING_IN = 64;
const R_RING_OUT = 108;
const R_WALL = 109;
const R_CASE = 119.5;

const rad = (deg: number) => (deg * Math.PI) / 180;
const pt = (r: number, deg: number) => ({ x: C + r * Math.sin(rad(deg)), y: C - r * Math.cos(rad(deg)) });

/** Sector de anillo entre dos ángulos (grados, 0 arriba, sentido horario). */
const sector = (r0: number, r1: number, a0: number, a1: number) => {
  const p0 = pt(r1, a0);
  const p1 = pt(r1, a1);
  const p2 = pt(r0, a1);
  const p3 = pt(r0, a0);
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M${p0.x} ${p0.y} A${r1} ${r1} 0 ${large} 1 ${p1.x} ${p1.y} L${p2.x} ${p2.y} A${r0} ${r0} 0 ${large} 0 ${p3.x} ${p3.y}Z`;
};

const hidden: React.CSSProperties = { backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' };

/* ---------- Geometría estática precalculada una sola vez ---------- */

const SEGMENTS = Array.from({ length: 10 }, (_, i) => {
  const a0 = i * 36 + COIL_HALF_DEG;
  const a1 = (i + 1) * 36 - COIL_HALF_DEG;
  const midDeg = (a0 + a1) / 2;
  const bloomCenter = pt((R_RING_IN + R_RING_OUT) / 2, midDeg);
  return {
    i,
    a0,
    a1,
    midDeg,
    bloomCenter,
    delay: `${0.35 + i * 0.09}s`,
  };
});

/** 3 capas volumétricas del anillo de luz (antes 6) con sus paths precalculados. */
const RING_LAYERS = [
  { z: -13, r0: 71, r1: 101, alpha: 0.65, hasBase: true },
  { z: -1, r0: 64.5, r1: 107.5, alpha: 0.94, hasBase: false },
  { z: 11, r0: 71, r1: 101, alpha: 0.52, hasBase: false },
].map((layer, n) => ({
  ...layer,
  n,
  paths: SEGMENTS.map((s) => sector(layer.r0, layer.r1, s.a0, s.a1)),
}));

/** 5 planos del túnel infinito (antes 9) sin filtros drop-shadow. */
const TUNNEL_RINGS = Array.from({ length: 5 }, (_, j) => {
  const depthT = j / 4; // 0 = fondo, 1 = frente
  return {
    j,
    z: -HALF + 3.5 + depthT * 28.3,
    r: 22 + depthT * 14,
    stroke: j % 2 ? '#BDF4FF' : CYAN,
    strokeWidth: 1.6 + depthT * 1.2,
    depthFactor: 0.3 + 0.7 * depthT,
  };
});

/** 24 facetas del canto metálico (antes 48; desviación < 0.9 px en 210 px). */
const OUTER_FACETS = 24;
const OUTER_FACET_W = (2 * Math.PI * R_CASE) / OUTER_FACETS + 0.9;
const WALL_FACETS_DATA = Array.from({ length: OUTER_FACETS }, (_, f) => {
  const deg = (f + 0.5) * (360 / OUTER_FACETS);
  const light = 0.5 + 0.5 * Math.cos(rad(deg + 45));
  const base = Math.round(70 + 120 * light);
  const hi = Math.round(Math.min(245, base + 55));
  return {
    key: `wall-${f}`,
    deg,
    background: `linear-gradient(0deg, rgb(${base - 40},${base - 34},${base - 28}) 0%, rgb(${hi},${hi + 4},${hi + 8}) 22%, rgb(${base},${base + 6},${base + 12}) 50%, rgb(${hi},${hi + 4},${hi + 8}) 78%, rgb(${base - 40},${base - 34},${base - 28}) 100%)`,
  };
});

/** Anillo negro ranurado (path compartido + 28 ranuras precalculadas). */
const INNER_RING_PATH = `M${C} ${C - 62} A62 62 0 1 1 ${C - 0.01} ${C - 62}Z M${C} ${C - 40} A40 40 0 1 0 ${C + 0.01} ${C - 40}Z`;
const INNER_SLOTS = Array.from({ length: 28 }, (_, s) => {
  const a = s * (360 / 28) + 6;
  const p = pt(51, a);
  return { s, a, x: p.x, y: p.y };
});

/** 10 bobinas de cobre (soportes + cobre superior + caras internas precalculadas). */
const COIL_LEN = R_RING_OUT - R_RING_IN + 14;
const COIL_WIRES_V = 'repeating-linear-gradient(0deg, #6B2A1C 0 1.3px, #D8875E 1.3px 2.1px, #8E3E27 2.1px 2.9px)';
// Tonos pre-oscurecidos al 60 % (reemplaza CSS filter: brightness(0.6) en 10 facetas 3D)
const COIL_WIRES_DARK_V = 'repeating-linear-gradient(0deg, #401911 0 1.3px, #825138 1.3px 2.1px, #552517 2.1px 2.9px)';
const COILS = Array.from({ length: 10 }, (_, i) => {
  const a = i * 36;
  const mid = pt((R_RING_IN + R_RING_OUT + 8) / 2, a);
  return { i, a, mid };
});

/** Capa plana a una altura z (centro del cilindro = 0). */
const Plane: React.FC<{ z: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ z, children, style }) => (
  <div
    aria-hidden="true"
    className="absolute inset-0 pointer-events-none"
    style={{ transform: `translateZ(${z}px)`, ...hidden, ...style }}
  >
    {children}
  </div>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox={`0 0 ${SCENE} ${SCENE}`} width={SCENE} height={SCENE} className="block overflow-visible">
    {children}
  </svg>
);

/** Cara rectangular apoyada en el costado del cilindro, mirando hacia afuera. */
export const WallFacet: React.FC<{ deg: number; width: number; r: number; height: number; z?: number; style: React.CSSProperties }> = ({
  deg,
  width,
  r,
  height,
  z = 0,
  style,
}) => (
  <div
    aria-hidden="true"
    className="absolute pointer-events-none"
    style={{
      left: C - width / 2,
      top: C - height / 2,
      width,
      height,
      transform: `translateZ(${z}px) rotateZ(${deg}deg) translateY(${-r}px) rotateX(90deg)`,
      ...hidden,
      ...style,
    }}
  />
);

interface ModelProps {
  uid: string;
  /** 0–100 */
  percentage: number;
  /** Las luces arrancan apagadas y se encienden en cascada cuando pasa a true */
  lit: boolean;
  /** Monta la cara frontal (falso cuando el reactor descansa dado vuelta a 180°) */
  showFront?: boolean;
  /** Monta el canto cilíndrico y las caras laterales (solo necesario durante el giro) */
  showShell?: boolean;
}

export const ArcReactorModel: React.FC<ModelProps> = React.memo(({ uid, percentage, lit, showFront = true, showShell = true }) => {
  const pct = Math.max(0, Math.min(100, percentage));
  const full = Math.floor(pct / 10);
  const part = (pct % 10) / 10;
  const k = lit ? pct / 100 : 0;
  const id = (s: string) => `${uid}-${s}`;

  const segOn = (i: number) => (!lit ? 0 : i < full ? 1 : i === full && part > 0 ? 0.25 + 0.75 * part : 0);

  return (
    <>
      {showFront && (
        <>
          {/* Fondo del cilindro + base del túnel (consolidados en un solo plano) */}
          <Plane z={-HALF + 0.5}>
            <Svg>
              <defs>
                <radialGradient id={id('tunnel')}>
                  <stop offset="0%" stopColor="#020507" />
                  <stop offset="70%" stopColor="#06141C" />
                  <stop offset="100%" stopColor="#0B2A38" />
                </radialGradient>
              </defs>
              <circle cx={C} cy={C} r={R_WALL + 2} fill="#03070B" />
              <circle
                cx={C}
                cy={C}
                r={R_RING_OUT}
                fill={CYAN}
                style={{ opacity: 0.06 + 0.18 * k, transition: 'opacity 1.2s ease' }}
              />
              <circle cx={C} cy={C} r="40" fill={`url(#${id('tunnel')})`} />
            </Svg>
          </Plane>

          {/* Túnel del núcleo: anillos de luz con doble trazo halo (sin filter: drop-shadow) */}
          {TUNNEL_RINGS.map(({ j, z, r, stroke, strokeWidth, depthFactor }) => (
            <Plane key={`tunnel-${j}`} z={z}>
              <Svg>
                <g
                  style={{
                    opacity: (0.15 + 0.85 * k) * depthFactor,
                    transition: 'opacity 1.2s ease 0.6s',
                  }}
                >
                  <circle cx={C} cy={C} r={r} fill="none" stroke={CYAN} strokeWidth={strokeWidth + 4.5} strokeOpacity={0.28} />
                  <circle cx={C} cy={C} r={r} fill="none" stroke={stroke} strokeWidth={strokeWidth} />
                </g>
              </Svg>
            </Plane>
          ))}

          {/* Anillo de luz segmentado (3 capas volumétricas) */}
          {RING_LAYERS.map(({ z, n, alpha, hasBase, paths }) => (
            <Plane key={`ring-${z}`} z={z}>
              <Svg>
                <defs>
                  <radialGradient id={id(`tube-${n}`)} cx={C} cy={C} r={R_RING_OUT} gradientUnits="userSpaceOnUse">
                    <stop offset={`${(R_RING_IN / R_RING_OUT) * 100}%`} stopColor={CYAN} stopOpacity="0.55" />
                    <stop offset="80%" stopColor="#E9FCFF" stopOpacity="1" />
                    <stop offset="100%" stopColor={CYAN} stopOpacity="0.55" />
                  </radialGradient>
                </defs>
                {SEGMENTS.map(({ i, delay }) => (
                  <g key={i}>
                    {hasBase && <path d={paths[i]} fill="#123447" fillOpacity="0.85" />}
                    <path
                      d={paths[i]}
                      fill={`url(#${id(`tube-${n}`)})`}
                      style={{ opacity: segOn(i) * alpha, transition: `opacity 0.5s ease ${delay}` }}
                    />
                  </g>
                ))}
              </Svg>
            </Plane>
          ))}

          {/* Bloom del anillo: gradiente radial suave por segmento (0 filtros feGaussianBlur) */}
          <Plane z={2}>
            <Svg>
              <defs>
                <radialGradient id={id('seg-bloom')} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor={CYAN} stopOpacity="0.82" />
                  <stop offset="46%" stopColor={CYAN} stopOpacity="0.44" />
                  <stop offset="76%" stopColor={CYAN} stopOpacity="0.14" />
                  <stop offset="100%" stopColor={CYAN} stopOpacity="0" />
                </radialGradient>
              </defs>
              {SEGMENTS.map(({ i, midDeg, bloomCenter, delay }) => (
                <ellipse
                  key={i}
                  cx={bloomCenter.x}
                  cy={bloomCenter.y}
                  rx="29"
                  ry="35"
                  transform={`rotate(${midDeg} ${bloomCenter.x} ${bloomCenter.y})`}
                  fill={`url(#${id('seg-bloom')})`}
                  style={{ opacity: 0.9 * segOn(i), transition: `opacity 0.5s ease ${delay}` }}
                />
              ))}
            </Svg>
          </Plane>
        </>
      )}

      {/* Costado metálico del cilindro: solo montado al girar */}
      {showShell &&
        WALL_FACETS_DATA.map(({ key, deg, background }) => (
          <WallFacet key={key} deg={deg} width={OUTER_FACET_W} r={R_CASE} height={DEPTH} style={{ background }} />
        ))}

      {showFront && (
        <>
          {/* Anillo negro ranurado: profundidad solo al girar + cara principal siempre */}
          {showShell && (
            <Plane z={5}>
              <Svg>
                <path d={INNER_RING_PATH} fillRule="evenodd" fill="#06080A" />
              </Svg>
            </Plane>
          )}
          <Plane z={11}>
            <Svg>
              <defs>
                <linearGradient id={id('inner-top')} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#2A3138" />
                  <stop offset="50%" stopColor="#0B0E12" />
                  <stop offset="100%" stopColor="#050709" />
                </linearGradient>
              </defs>
              <path d={INNER_RING_PATH} fillRule="evenodd" fill={`url(#${id('inner-top')})`} />
              <g style={{ opacity: 0.12 + 0.8 * k, transition: 'opacity 1.2s ease 0.4s' }}>
                {INNER_SLOTS.map(({ s, a, x, y }) => (
                  <rect
                    key={s}
                    x={x - 2.6}
                    y={y - 5}
                    width="5.2"
                    height="10"
                    rx="2.6"
                    transform={`rotate(${a} ${x} ${y})`}
                    fill="#A6EEFF"
                  />
                ))}
              </g>
              <circle cx={C} cy={C} r="61.5" fill="none" stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="1" />
              {/* Aro de luz blanco alrededor del túnel con halo por trazos (sin drop-shadow) */}
              <g style={{ opacity: 0.3 + 0.7 * k, transition: 'opacity 1.2s ease 0.6s' }}>
                <circle cx={C} cy={C} r="38.5" fill="none" stroke={CYAN} strokeWidth="10" strokeOpacity="0.22" />
                <circle cx={C} cy={C} r="38.5" fill="none" stroke={CYAN} strokeWidth="5.4" strokeOpacity="0.48" />
                <circle cx={C} cy={C} r="38.5" fill="none" stroke="#EFFFFF" strokeWidth="2.6" />
              </g>
            </Svg>
          </Plane>

          {/* Bobinas: los 10 soportes negros consolidados en 1 plano + 1 SVG */}
          <Plane z={HALF - 5}>
            <Svg>
              {COILS.map(({ i, a, mid }) => (
                <rect
                  key={i}
                  x={mid.x - 15}
                  y={mid.y - COIL_LEN / 2}
                  width="30"
                  height={COIL_LEN}
                  rx="4"
                  fill="#0A0D10"
                  stroke="#000"
                  transform={`rotate(${a} ${mid.x} ${mid.y})`}
                />
              ))}
            </Svg>
          </Plane>

          {/* Bobinas: los 10 cobres superiores consolidados en 1 plano */}
          <Plane z={HALF - 1}>
            {COILS.map(({ i, a, mid }) => (
              <div
                key={i}
                className="absolute"
                style={{
                  left: mid.x - 12,
                  top: mid.y - COIL_LEN / 2,
                  width: 24,
                  height: COIL_LEN,
                  borderRadius: 3,
                  background: COIL_WIRES_V,
                  boxShadow: 'inset 4px 0 6px rgba(0,0,0,0.55), inset -4px 0 6px rgba(0,0,0,0.6), 0 3px 6px rgba(0,0,0,0.7)',
                  transform: `rotate(${a}deg)`,
                }}
              />
            ))}
          </Plane>
        </>
      )}

      {/* Cobre por adentro hacia el anillo negro: solo montado al girar, sin filter: brightness */}
      {showShell &&
        COILS.map(({ i, a }) => (
          <WallFacet
            key={`coil-in-${i}`}
            deg={a + 180}
            width={24}
            r={-(R_RING_IN - 6)}
            height={DEPTH - 14}
            style={{ background: COIL_WIRES_DARK_V }}
          />
        ))}

      {/* Bisel metálico del frente (sombra con trazo desplazado, sin feDropShadow) */}
      {showFront && (
        <Plane z={HALF + 0.5}>
          <Svg>
            <defs>
              <linearGradient id={id('bezel')} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#EEF3F7" />
                <stop offset="40%" stopColor="#97A4B0" />
                <stop offset="70%" stopColor="#56626E" />
                <stop offset="100%" stopColor="#262F38" />
              </linearGradient>
              <linearGradient id={id('bezel-rev')} x1="1" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="#DDE4EA" />
                <stop offset="50%" stopColor="#6E7A86" />
                <stop offset="100%" stopColor="#1C232B" />
              </linearGradient>
            </defs>
            <circle cx={C} cy={C + 2} r="114" fill="none" stroke="#000000" strokeOpacity="0.45" strokeWidth="14" />
            <circle cx={C} cy={C + 1.5} r="114" fill="none" stroke="#000000" strokeOpacity="0.35" strokeWidth="12" />
            <circle cx={C} cy={C} r="114" fill="none" stroke={`url(#${id('bezel')})`} strokeWidth="11" />
            <circle cx={C} cy={C} r="119.4" fill="none" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1" />
            <circle cx={C} cy={C} r="108.6" fill="none" stroke={`url(#${id('bezel-rev')})`} strokeWidth="1.6" />
          </Svg>
        </Plane>
      )}
    </>
  );
});

ArcReactorModel.displayName = 'ArcReactorModel';
