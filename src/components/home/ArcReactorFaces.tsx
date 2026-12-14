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

const rad = (deg: number) => (deg * Math.PI) / 180;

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

/** Tono del aluminio según hacia dónde mira cada cara del canto. */
const aluminium = (deg: number, dark = 0) => {
  const light = 0.5 + 0.5 * Math.cos(rad(deg + 45));
  const base = Math.round(80 + 120 * light) - dark;
  const hi = Math.min(245, base + 50);
  return `linear-gradient(0deg, rgb(${base - 35},${base - 29},${base - 22}) 0%, rgb(${hi},${hi + 4},${hi + 8}) 30%, rgb(${base},${base + 6},${base + 12}) 70%, rgb(${base - 35},${base - 29},${base - 22}) 100%)`;
};

const ring = (r: number, n: number, z: number, height: number, dark: number, key: string) =>
  Array.from({ length: n }, (_, f) => {
    const deg = (f + 0.5) * (360 / n);
    return (
      <WallFacet
        key={`${key}-${f}`}
        deg={deg}
        width={(2 * Math.PI * r) / n + 0.8}
        r={r}
        height={height}
        z={z}
        style={{ background: aluminium(deg, dark) }}
      />
    );
  });

export const ArcReactorRear: React.FC<{ uid: string; sheenRef?: React.Ref<HTMLDivElement> }> = ({ uid, sheenRef }) => {
  const id = (s: string) => `${uid}-rear-${s}`;
  const capZ = -HALF - STEP_DEPTH - FIN_DEPTH;
  const heart =
    'M120 133 C 104 122, 104 108, 112 106 C 116 105, 119 107, 120 110 C 121 107, 124 105, 128 106 C 136 108, 136 122, 120 133 Z';
  const arcPt = (r: number, deg: number) => `${C + r * Math.sin(rad(deg))} ${C - r * Math.cos(rad(deg))}`;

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
          {Array.from({ length: 6 }, (_, i) => (
            <circle key={i} cx={C} cy={C} r={99 + i * 3.4} fill="none" stroke="#FFFFFF" strokeOpacity={i % 2 ? 0.08 : 0.16} />
          ))}
          <circle cx={C} cy={C} r="119.4" fill="none" stroke="#FFFFFF" strokeOpacity="0.45" />
          <circle cx={C} cy={C} r={R_STEP + 1} fill="#1A2027" fillOpacity="0.55" />
        </svg>
      </BackPlane>

      {/* Escalón: pared y cara */}
      {ring(R_STEP, 44, -HALF - STEP_DEPTH / 2, STEP_DEPTH, 0, 'step')}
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
          {Array.from({ length: 32 }, (_, i) => {
            const deg = i * (360 / 32);
            const light = 0.5 + 0.5 * Math.cos(rad(deg + 45));
            return (
              <line
                key={i}
                x1={C + R_CAP * Math.sin(rad(deg))}
                y1={C - R_CAP * Math.cos(rad(deg))}
                x2={C + R_FIN_OUT * Math.sin(rad(deg))}
                y2={C - R_FIN_OUT * Math.cos(rad(deg))}
                stroke="#C9D3DC"
                strokeOpacity={0.35 + 0.55 * light}
                strokeWidth="2"
                strokeLinecap="round"
              />
            );
          })}
        </svg>
      </BackPlane>

      {/* Aletas radiales del disipador */}
      {Array.from({ length: 32 }, (_, i) => {
        const deg = i * (360 / 32);
        const len = R_FIN_OUT - R_CAP + 2;
        const mid = (R_FIN_OUT + R_CAP) / 2;
        const light = 0.5 + 0.5 * Math.cos(rad(deg + 45));
        const c1 = (a: number, b: number) => Math.round(a + b * light);
        return (
          <div
            key={`fin-${i}`}
            aria-hidden="true"
            className="absolute pointer-events-none"
            style={{
              left: C - FIN_DEPTH / 2,
              top: C - len / 2,
              width: FIN_DEPTH,
              height: len,
              transform: `translateZ(${-HALF - STEP_DEPTH - FIN_DEPTH / 2}px) rotateZ(${deg}deg) translateY(${-mid}px) rotateY(90deg)`,
              background: `linear-gradient(90deg, rgb(${c1(60, 90)},${c1(66, 92)},${c1(74, 94)}), rgb(${c1(30, 50)},${c1(34, 52)},${c1(40, 54)}))`,
              boxShadow: 'inset 0 0 0 0.6px rgba(255,255,255,0.25)',
            }}
          />
        );
      })}

      {/* Cuerpo central y tapa grabada */}
      {ring(R_CAP, 36, -HALF - STEP_DEPTH - FIN_DEPTH / 2, FIN_DEPTH, 25, 'body')}
      <BackPlane z={capZ}>
        <svg viewBox={`0 0 ${SCENE} ${SCENE}`} width={SCENE} height={SCENE} className="block overflow-visible">
          <defs>
            <radialGradient id={id('cap')} cx="40%" cy="35%">
              <stop offset="0%" stopColor="#E2E8EE" />
              <stop offset="60%" stopColor="#97A3AE" />
              <stop offset="100%" stopColor="#56616B" />
            </radialGradient>
            <path id={id('top')} d={`M ${arcPt(50, -125)} A 50 50 0 1 1 ${arcPt(50, 125)}`} />
            <path id={id('bottom')} d={`M ${C - 55} ${C} A 55 55 0 0 0 ${C + 55} ${C}`} />
          </defs>
          <circle cx={C} cy={C} r={R_CAP} fill={`url(#${id('cap')})`} />
          {Array.from({ length: 9 }, (_, i) => (
            <circle key={i} cx={C} cy={C} r={14 + i * 5.2} fill="none" stroke="#FFFFFF" strokeOpacity={i % 2 ? 0.07 : 0.13} />
          ))}
          <circle cx={C} cy={C} r={R_CAP - 0.6} fill="none" stroke="#FFFFFF" strokeOpacity="0.5" />
          <circle cx={C} cy={C} r="39" fill="none" stroke="#2A323A" strokeOpacity="0.45" />

          {/* Grabado: sombra y brillo desplazado */}
          {[
            { fill: '#232A31', opacity: 1, dx: 0 },
            { fill: '#FFFFFF', opacity: 0.45, dx: 0.5 },
          ].map(({ fill, opacity, dx }) => (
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
              <path d={heart} fill="none" stroke={fill} strokeOpacity={opacity} strokeWidth={dx ? 0.9 : 2.2} strokeLinejoin="round" />
            </g>
          ))}
        </svg>
        <div
          ref={sheenRef}
          aria-hidden="true"
          className="absolute rounded-full pointer-events-none"
          style={{
            left: C - R_CAP,
            top: C - R_CAP,
            width: R_CAP * 2,
            height: R_CAP * 2,
            background: 'linear-gradient(115deg, transparent 30%, rgba(255,255,255,0.6) 48%, transparent 66%)',
            backgroundSize: '250% 100%',
            backgroundPosition: '50% 50%',
            opacity: 0.12,
          }}
        />
      </BackPlane>
    </>
  );
};
