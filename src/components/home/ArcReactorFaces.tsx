import React from 'react';
import { DEPTH, SCENE, WallFacet } from './ArcReactorModel';

/**
 * Parte trasera del reactor Arc: carcasa de aluminio mecanizado en forma de cuenco escalonado.
 * Un disco ancho, un escalón que se angosta hacia atrás, aletas de disipador alrededor
 * y, en el centro, la tapa grabada con "Prueba de que Tony Stark tiene corazón".
 * Se renderiza dentro del mismo contenedor preserve-3d que el frente.
 */

const C = SCENE / 2;
const HALF = DEPTH / 2;
const hidden: React.CSSProperties = { backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' };

const R_STEP = 96; // escalón
const STEP_DEPTH = 12;
const R_CAP = 62; // tapa central
const FIN_DEPTH = 20;
const R_FIN_OUT = 92;
const CAP_Z = -HALF - STEP_DEPTH - FIN_DEPTH;

const rad = (deg: number) => (deg * Math.PI) / 180;
const arcPt = (r: number, deg: number) => `${C + r * Math.sin(rad(deg))} ${C - r * Math.cos(rad(deg))}`;

/** Tono del aluminio según hacia dónde mira cada cara del canto. */
const aluminium = (deg: number, dark = 0) => {
  const light = 0.5 + 0.5 * Math.cos(rad(deg + 45));
  const base = Math.round(80 + 120 * light) - dark;
  const hi = Math.min(245, base + 50);
  return `linear-gradient(0deg, rgb(${base - 35},${base - 29},${base - 22}) 0%, rgb(${hi},${hi + 4},${hi + 8}) 30%, rgb(${base},${base + 6},${base + 12}) 70%, rgb(${base - 35},${base - 29},${base - 22}) 100%)`;
};

const buildRingFacets = (r: number, n: number, z: number, height: number, dark: number, key: string) =>
  Array.from({ length: n }, (_, f) => {
    const deg = (f + 0.5) * (360 / n);
    return {
      key: `${key}-${f}`,
      deg,
      width: (2 * Math.PI * r) / n + 0.9,
      r,
      height,
      z,
      background: aluminium(deg, dark),
    };
  });

/* ---------- Geometría estática trasera precalculada una sola vez ---------- */

const FLANGE_RINGS = Array.from({ length: 6 }, (_, i) => ({
  i,
  r: 99 + i * 3.4,
  opacity: i % 2 ? 0.08 : 0.16,
}));

const CAP_RINGS = Array.from({ length: 9 }, (_, i) => ({
  i,
  r: 14 + i * 5.2,
  opacity: i % 2 ? 0.07 : 0.13,
}));

// Escalón (20 facetas, antes 44) y cuerpo central (16 facetas, antes 36)
const STEP_FACETS = buildRingFacets(R_STEP, 20, -HALF - STEP_DEPTH / 2, STEP_DEPTH, 0, 'step');
const BODY_FACETS = buildRingFacets(R_CAP, 16, -HALF - STEP_DEPTH - FIN_DEPTH / 2, FIN_DEPTH, 25, 'body');

// 24 aletas radiales del disipador (antes 32) sincronizadas con sus líneas frontales
const FIN_COUNT = 24;
const FIN_LEN = R_FIN_OUT - R_CAP + 2;
const FIN_MID = (R_FIN_OUT + R_CAP) / 2;
const FIN_Z = -HALF - STEP_DEPTH - FIN_DEPTH / 2;
const FINS = Array.from({ length: FIN_COUNT }, (_, i) => {
  const deg = i * (360 / FIN_COUNT);
  const sin = Math.sin(rad(deg));
  const cos = Math.cos(rad(deg));
  const light = 0.5 + 0.5 * Math.cos(rad(deg + 45));
  const c1 = (a: number, b: number) => Math.round(a + b * light);
  return {
    i,
    deg,
    x1: C + R_CAP * sin,
    y1: C - R_CAP * cos,
    x2: C + R_FIN_OUT * sin,
    y2: C - R_FIN_OUT * cos,
    lineOpacity: 0.35 + 0.55 * light,
    transform: `translateZ(${FIN_Z}px) rotateZ(${deg}deg) translateY(${-FIN_MID}px) rotateY(90deg)`,
    background: `linear-gradient(90deg, rgb(${c1(60, 90)},${c1(66, 92)},${c1(74, 94)}), rgb(${c1(30, 50)},${c1(34, 52)},${c1(40, 54)}))`,
  };
});

const HEART_PATH =
  'M120 133 C 104 122, 104 108, 112 106 C 116 105, 119 107, 120 110 C 121 107, 124 105, 128 106 C 136 108, 136 122, 120 133 Z';
const TOP_ARC_D = `M ${arcPt(50, -125)} A 50 50 0 1 1 ${arcPt(50, 125)}`;
const BOTTOM_ARC_D = `M ${C - 55} ${C} A 55 55 0 0 0 ${C + 55} ${C}`;
const ENGRAVE_LAYERS = [
  { fill: '#232A31', opacity: 1, dx: 0 },
  { fill: '#FFFFFF', opacity: 0.45, dx: 0.5 },
] as const;

/** Cara plana que mira hacia atrás, a una profundidad z (negativa). */
const BackPlane: React.FC<{ z: number; children: React.ReactNode }> = ({ z, children }) => (
  <div
    aria-hidden="true"
    className="absolute inset-0 pointer-events-none"
    style={{ transform: `translateZ(${z}px) rotateY(180deg)`, ...hidden }}
  >
    {children}
  </div>
);

export const ArcReactorRear: React.FC<{ uid: string; sheenRef?: React.Ref<HTMLDivElement> }> = React.memo(({ uid, sheenRef }) => {
  const id = (s: string) => `${uid}-rear-${s}`;

  return (
    <>
      {/* Disco ancho: cara trasera del cilindro principal */}
      <BackPlane z={-HALF}>
        <svg viewBox={`0 0 ${SCENE} ${SCENE}`} width={SCENE} height={SCENE} className="block">
          <defs>
            <linearGradient id={id('flange')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E6ECF2" />
              <stop offset="45%" stopColor="#98A4B0" />
              <stop offset="100%" stopColor="#3A4550" />
            </linearGradient>
          </defs>
          <circle cx={C} cy={C} r="120" fill={`url(#${id('flange')})`} />
          {FLANGE_RINGS.map(({ i, r, opacity }) => (
            <circle key={i} cx={C} cy={C} r={r} fill="none" stroke="#FFFFFF" strokeOpacity={opacity} />
          ))}
          <circle cx={C} cy={C} r="119.4" fill="none" stroke="#FFFFFF" strokeOpacity="0.45" />
          <circle cx={C} cy={C} r={R_STEP + 1} fill="#1A2027" fillOpacity="0.55" />
        </svg>
      </BackPlane>

      {/* Escalón: pared y cara */}
      {STEP_FACETS.map(({ key, deg, width, r, height, z, background }) => (
        <WallFacet key={key} deg={deg} width={width} r={r} height={height} z={z} style={{ background }} />
      ))}
      <BackPlane z={-HALF - STEP_DEPTH}>
        <svg viewBox={`0 0 ${SCENE} ${SCENE}`} width={SCENE} height={SCENE} className="block">
          <defs>
            <radialGradient id={id('step')} cx="40%" cy="35%">
              <stop offset="0%" stopColor="#B9C3CC" />
              <stop offset="70%" stopColor="#6C7883" />
              <stop offset="100%" stopColor="#3B444D" />
            </radialGradient>
          </defs>
          <circle cx={C} cy={C} r={R_STEP} fill={`url(#${id('step')})`} />
          <circle cx={C} cy={C} r={R_STEP - 0.6} fill="none" stroke="#FFFFFF" strokeOpacity="0.4" />
          {/* hueco oscuro donde se apoyan las aletas */}
          <circle cx={C} cy={C} r={R_FIN_OUT + 1} fill="#0C1015" />
          {/* cantos de las aletas, que se ven de frente */}
          {FINS.map(({ i, x1, y1, x2, y2, lineOpacity }) => (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#C9D3DC"
              strokeOpacity={lineOpacity}
              strokeWidth="2"
              strokeLinecap="round"
            />
          ))}
        </svg>
      </BackPlane>

      {/* Aletas radiales del disipador (doble cara intencional) */}
      {FINS.map(({ i, transform, background }) => (
        <div
          key={`fin-${i}`}
          aria-hidden="true"
          className="absolute pointer-events-none"
          style={{
            left: C - FIN_DEPTH / 2,
            top: C - FIN_LEN / 2,
            width: FIN_DEPTH,
            height: FIN_LEN,
            transform,
            background,
            boxShadow: 'inset 0 0 0 0.6px rgba(255,255,255,0.25)',
          }}
        />
      ))}

      {/* Cuerpo central y tapa grabada */}
      {BODY_FACETS.map(({ key, deg, width, r, height, z, background }) => (
        <WallFacet key={key} deg={deg} width={width} r={r} height={height} z={z} style={{ background }} />
      ))}
      <BackPlane z={CAP_Z}>
        <svg viewBox={`0 0 ${SCENE} ${SCENE}`} width={SCENE} height={SCENE} className="block overflow-visible">
          <defs>
            <radialGradient id={id('cap')} cx="40%" cy="35%">
              <stop offset="0%" stopColor="#E2E8EE" />
              <stop offset="60%" stopColor="#97A3AE" />
              <stop offset="100%" stopColor="#56616B" />
            </radialGradient>
            <path id={id('top')} d={TOP_ARC_D} />
            <path id={id('bottom')} d={BOTTOM_ARC_D} />
          </defs>
          <circle cx={C} cy={C} r={R_CAP} fill={`url(#${id('cap')})`} />
          {CAP_RINGS.map(({ i, r, opacity }) => (
            <circle key={i} cx={C} cy={C} r={r} fill="none" stroke="#FFFFFF" strokeOpacity={opacity} />
          ))}
          <circle cx={C} cy={C} r={R_CAP - 0.6} fill="none" stroke="#FFFFFF" strokeOpacity="0.5" />
          <circle cx={C} cy={C} r="39" fill="none" stroke="#2A323A" strokeOpacity="0.45" />

          {/* Grabado: sombra y brillo desplazado */}
          {ENGRAVE_LAYERS.map(({ fill, opacity, dx }) => (
            <g
              key={fill}
              fontFamily="'Plus Jakarta Sans', sans-serif"
              fontWeight="800"
              letterSpacing="1.1"
              fill={fill}
              fillOpacity={opacity}
              transform={`translate(${dx} ${dx})`}
            >
              <text fontSize="9.6">
                <textPath href={`#${id('top')}`} startOffset="50%" textAnchor="middle">
                  PRUEBA DE QUE TONY STARK
                </textPath>
              </text>
              <text fontSize="9.6">
                <textPath href={`#${id('bottom')}`} startOffset="50%" textAnchor="middle">
                  TIENE CORAZÓN
                </textPath>
              </text>
              <path d={HEART_PATH} fill="none" stroke={fill} strokeOpacity={opacity} strokeWidth={dx ? 0.9 : 2.2} strokeLinejoin="round" />
            </g>
          ))}
        </svg>
        {/* Reflejo metálico trasero acelerado en GPU (translate3d en lugar de backgroundPosition) */}
        <div
          aria-hidden="true"
          className="absolute rounded-full overflow-hidden pointer-events-none"
          style={{
            left: C - R_CAP,
            top: C - R_CAP,
            width: R_CAP * 2,
            height: R_CAP * 2,
          }}
        >
          <div
            ref={sheenRef}
            className="absolute inset-y-0 -left-[75%] w-[250%] pointer-events-none"
            style={{
              background: 'linear-gradient(115deg, transparent 30%, rgba(255,255,255,0.6) 48%, transparent 66%)',
              transform: 'translate3d(0%, 0, 0)',
              opacity: 0.12,
            }}
          />
        </div>
      </BackPlane>
    </>
  );
});

ArcReactorRear.displayName = 'ArcReactorRear';
