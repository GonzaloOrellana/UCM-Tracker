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
}

export const ArcReactorModel: React.FC<ModelProps> = ({ uid, percentage, lit }) => {
  const pct = Math.max(0, Math.min(100, percentage));
  const full = Math.floor(pct / 10);
  const part = (pct % 10) / 10;
  const k = lit ? pct / 100 : 0;
  const id = (s: string) => `${uid}-${s}`;

  const segOn = (i: number) => (!lit ? 0 : i < full ? 1 : i === full && part > 0 ? 0.25 + 0.75 * part : 0);
  const delay = (i: number) => `${0.35 + i * 0.09}s`;
  const segments = Array.from({ length: 10 }, (_, i) => ({
    i,
    a0: i * 36 + COIL_HALF_DEG,
    a1: (i + 1) * 36 - COIL_HALF_DEG,
  }));

  /* ---------- Anillo de luz: varias capas translúcidas apiladas = volumen ---------- */
  const ringLayers = [-17, -11, -5, 1, 7, 13];
  const ringLayer = (z: number, n: number) => {
    // las capas del medio son las más gruesas (sección del toroide)
    const t = (z + 17) / 30; // 0..1
    const bulge = Math.sin(t * Math.PI);
    const inset = 9 * (1 - bulge);
    const r0 = R_RING_IN + inset;
    const r1 = R_RING_OUT - inset;
    return (
      <Plane key={`ring-${z}`} z={z}>
        <Svg>
          <defs>
            <radialGradient id={id(`tube-${n}`)} cx={C} cy={C} r={R_RING_OUT} gradientUnits="userSpaceOnUse">
              <stop offset={`${(R_RING_IN / R_RING_OUT) * 100}%`} stopColor={CYAN} stopOpacity="0.55" />
              <stop offset="80%" stopColor="#E9FCFF" stopOpacity="1" />
              <stop offset="100%" stopColor={CYAN} stopOpacity="0.55" />
            </radialGradient>
          </defs>
          {segments.map(({ i, a0, a1 }) => (
            <g key={i}>
              {n === 0 && <path d={sector(r0, r1, a0, a1)} fill="#123447" fillOpacity="0.85" />}
              <path
                d={sector(r0, r1, a0, a1)}
                fill={`url(#${id(`tube-${n}`)})`}
                style={{ opacity: segOn(i) * (0.4 + 0.45 * bulge), transition: `opacity 0.5s ease ${delay(i)}` }}
              />
            </g>
          ))}
        </Svg>
      </Plane>
    );
  };

  /* ---------- Carcasa metálica: el canto del cilindro ---------- */
  const R_CASE = 119.5;
  const wallFacets: React.ReactNode[] = [];
  const FACETS = 48;
  const facetW = (2 * Math.PI * R_CASE) / FACETS + 0.8;
  for (let f = 0; f < FACETS; f++) {
    const deg = (f + 0.5) * (360 / FACETS);
    // luz desde arriba a la izquierda: cada cara del canto toma un tono distinto
    const light = 0.5 + 0.5 * Math.cos(rad(deg + 45));
    const base = Math.round(70 + 120 * light);
    const hi = Math.round(Math.min(245, base + 55));
    wallFacets.push(
      <WallFacet
        key={`wall-${f}`}
        deg={deg}
        width={facetW}
        r={R_CASE}
        height={DEPTH}
        style={{
          background: `linear-gradient(0deg, rgb(${base - 40},${base - 34},${base - 28}) 0%, rgb(${hi},${hi + 4},${hi + 8}) 22%, rgb(${base},${base + 6},${base + 12}) 50%, rgb(${hi},${hi + 4},${hi + 8}) 78%, rgb(${base - 40},${base - 34},${base - 28}) 100%)`,
        }}
      />,
    );
  }

  const coilWiresV = 'repeating-linear-gradient(0deg, #6B2A1C 0 1.3px, #D8875E 1.3px 2.1px, #8E3E27 2.1px 2.9px)';

  return (
    <>
      {/* Fondo del cilindro (oscuro, se ve a través del anillo translúcido) */}
      <Plane z={-HALF + 0.5}>
        <Svg>
          <circle cx={C} cy={C} r={R_WALL + 2} fill="#03070B" />
          <circle cx={C} cy={C} r={R_RING_OUT} fill={CYAN} fillOpacity={0.06 + 0.18 * k} style={{ transition: 'fill-opacity 1.2s ease' }} />
        </Svg>
      </Plane>

      {/* Túnel del núcleo: anillos de luz que se alejan */}
      <Plane z={-HALF + 1}>
        <Svg>
          <defs>
            <radialGradient id={id('tunnel')}>
              <stop offset="0%" stopColor="#020507" />
              <stop offset="70%" stopColor="#06141C" />
              <stop offset="100%" stopColor="#0B2A38" />
            </radialGradient>
          </defs>
          <circle cx={C} cy={C} r="40" fill={`url(#${id('tunnel')})`} />
        </Svg>
      </Plane>
      {Array.from({ length: 9 }, (_, j) => {
        const z = -HALF + 3 + j * 3.6;
        const depthT = j / 8; // 0 = fondo, 1 = frente
        const r = 22 + depthT * 14;
        return (
          <Plane key={`tunnel-${j}`} z={z}>
            <Svg>
              <circle
                cx={C}
                cy={C}
                r={r}
                fill="none"
                stroke={j % 2 ? '#BDF4FF' : CYAN}
                strokeWidth={1.6 + depthT * 1.2}
                style={{
                  strokeOpacity: (0.15 + 0.85 * k) * (0.3 + 0.7 * depthT),
                  filter: `drop-shadow(0 0 ${2 + 4 * k}px rgba(63,212,255,0.9))`,
                  transition: 'stroke-opacity 1.2s ease 0.6s',
                }}
              />
            </Svg>
          </Plane>
        );
      })}

      {/* Anillo de luz segmentado */}
      {ringLayers.map((z, n) => ringLayer(z, n))}

      {/* Bloom del anillo */}
      <Plane z={2}>
        <Svg>
          <defs>
            <filter id={id('bloom')} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="8" />
            </filter>
          </defs>
          {segments.map(({ i, a0, a1 }) => (
            <path
              key={i}
              d={sector(R_RING_IN - 4, R_RING_OUT + 6, a0 - 3, a1 + 3)}
              fill={CYAN}
              filter={`url(#${id('bloom')})`}
              style={{ opacity: 0.85 * segOn(i), transition: `opacity 0.5s ease ${delay(i)}` }}
            />
          ))}
        </Svg>
      </Plane>

      {/* Costado translúcido */}
      {wallFacets}

      {/* Anillo negro ranurado: cuerpo con grosor y ranuras que dejan pasar la luz */}
      {[3, 7, 11].map((z, n) => (
        <Plane key={`inner-${z}`} z={z}>
          <Svg>
            <defs>
              <linearGradient id={id(`inner-${n}`)} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#2A3138" />
                <stop offset="50%" stopColor="#0B0E12" />
                <stop offset="100%" stopColor="#050709" />
              </linearGradient>
            </defs>
            <path
              d={`M${C} ${C - 62} A62 62 0 1 1 ${C - 0.01} ${C - 62}Z M${C} ${C - 40} A40 40 0 1 0 ${C + 0.01} ${C - 40}Z`}
              fillRule="evenodd"
              fill={n === 2 ? `url(#${id(`inner-${n}`)})` : '#06080A'}
            />
            {n === 2 && (
              <>
                {Array.from({ length: 28 }, (_, s) => {
                  const a = s * (360 / 28) + 6;
                  const p = pt(51, a);
                  return (
                    <rect
                      key={s}
                      x={p.x - 2.6}
                      y={p.y - 5}
                      width="5.2"
                      height="10"
                      rx="2.6"
                      transform={`rotate(${a} ${p.x} ${p.y})`}
                      fill="#A6EEFF"
                      style={{ fillOpacity: 0.12 + 0.8 * k, transition: 'fill-opacity 1.2s ease 0.4s' }}
                    />
                  );
                })}
                <circle cx={C} cy={C} r="61.5" fill="none" stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="1" />
                {/* aro de luz blanco alrededor del túnel */}
                <circle
                  cx={C}
                  cy={C}
                  r="38.5"
                  fill="none"
                  stroke="#EFFFFF"
                  strokeWidth="2.6"
                  style={{
                    strokeOpacity: 0.3 + 0.7 * k,
                    filter: `drop-shadow(0 0 ${3 + 6 * k}px rgba(63,212,255,1))`,
                    transition: 'stroke-opacity 1.2s ease 0.6s',
                  }}
                />
              </>
            )}
          </Svg>
        </Plane>
      ))}

      {/* Bobinas: soporte negro + cobre por arriba y por el costado */}
      {Array.from({ length: 10 }, (_, i) => {
        const a = i * 36;
        const mid = pt((R_RING_IN + R_RING_OUT + 8) / 2, a);
        const len = R_RING_OUT - R_RING_IN + 14;
        return (
          <React.Fragment key={`coil-${i}`}>
            {/* soporte negro, un poco más ancho */}
            <Plane z={HALF - 5}>
              <Svg>
                <rect
                  x={mid.x - 15}
                  y={mid.y - len / 2}
                  width="30"
                  height={len}
                  rx="4"
                  fill="#0A0D10"
                  stroke="#000"
                  transform={`rotate(${a} ${mid.x} ${mid.y})`}
                />
              </Svg>
            </Plane>
            {/* cobre por arriba */}
            <Plane z={HALF - 1}>
              <div
                className="absolute"
                style={{
                  left: mid.x - 12,
                  top: mid.y - len / 2,
                  width: 24,
                  height: len,
                  borderRadius: 3,
                  background: coilWiresV,
                  boxShadow: 'inset 4px 0 6px rgba(0,0,0,0.55), inset -4px 0 6px rgba(0,0,0,0.6), 0 3px 6px rgba(0,0,0,0.7)',
                  transform: `rotate(${a}deg)`,
                }}
              />
            </Plane>
            {/* cobre por adentro, hacia el anillo negro */}
            <WallFacet
              deg={a + 180}
              width={24}
              r={-(R_RING_IN - 6)}
              height={DEPTH - 14}
              style={{ background: coilWiresV, filter: 'brightness(0.6)' }}
            />
          </React.Fragment>
        );
      })}

      {/* Bisel metálico del frente: tapa el borde de las bobinas como en la versión anterior */}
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
            <filter id={id('bezel-shadow')} x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#000" floodOpacity="0.7" />
            </filter>
          </defs>
          <g filter={`url(#${id('bezel-shadow')})`}>
            <circle cx={C} cy={C} r="114" fill="none" stroke={`url(#${id('bezel')})`} strokeWidth="11" />
            <circle cx={C} cy={C} r="119.4" fill="none" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1" />
            <circle cx={C} cy={C} r="108.6" fill="none" stroke={`url(#${id('bezel-rev')})`} strokeWidth="1.6" />
          </g>
        </Svg>
      </Plane>
    </>
  );
};
