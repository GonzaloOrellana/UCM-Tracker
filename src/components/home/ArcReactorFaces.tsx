import React from 'react';

/**
 * Reactor Arc (Mark I) dibujado en SVG, 240 × 240.
 * El frente se arma con capas a distintas alturas (ver ARC_LAYERS) para que, al girar,
 * las piezas se desplacen entre sí y se vea en relieve.
 * Dorso: placa metálica grabada con "Prueba de que Tony Stark tiene corazón".
 */

const C = 120;
const CYAN = '#3FD4FF';

const polar = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: C + r * Math.sin(a), y: C - r * Math.cos(a) };
};

export type ArcLayer = 'base' | 'core' | 'inner' | 'bezel' | 'coils' | 'hub';

/** Capas del frente, de la más hundida a la más alta, con su altura en px sobre la cara. */
export const ARC_LAYERS: { layer: ArcLayer; z: number }[] = [
  { layer: 'base', z: 0 },
  { layer: 'core', z: 2 },
  { layer: 'inner', z: 4 },
  { layer: 'bezel', z: 6 },
  { layer: 'coils', z: 8 },
  { layer: 'hub', z: 11 },
];

interface FrontProps {
  uid: string;
  layer: ArcLayer;
  /** 0–100 */
  percentage: number;
  /** Las luces arrancan apagadas y se encienden en cascada cuando pasa a true */
  lit: boolean;
}

export const ArcReactorLayer: React.FC<FrontProps> = ({ uid, layer, percentage, lit }) => {
  const pct = Math.max(0, Math.min(100, percentage));
  const full = Math.floor(pct / 10);
  const part = (pct % 10) / 10;
  const k = lit ? pct / 100 : 0;
  const id = (s: string) => `${uid}-${layer}-${s}`;

  const shadow = (
    <filter id={id('shadow')} x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="2.5" stdDeviation="2.2" floodColor="#000" floodOpacity="0.75" />
    </filter>
  );

  return (
    <svg viewBox="0 0 240 240" className="block w-full h-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={id('metal')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#EEF3F7" />
          <stop offset="40%" stopColor="#97A4B0" />
          <stop offset="70%" stopColor="#56626E" />
          <stop offset="100%" stopColor="#262F38" />
        </linearGradient>
        <linearGradient id={id('metal-rev')} x1="1" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#DDE4EA" />
          <stop offset="50%" stopColor="#6E7A86" />
          <stop offset="100%" stopColor="#1C232B" />
        </linearGradient>
        <linearGradient id={id('metal-dark')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#B4BEC8" />
          <stop offset="55%" stopColor="#56606B" />
          <stop offset="100%" stopColor="#1A2027" />
        </linearGradient>
        <linearGradient id={id('cap')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#A3AEB9" />
          <stop offset="45%" stopColor="#5C6772" />
          <stop offset="100%" stopColor="#262C33" />
        </linearGradient>
        <radialGradient id={id('chamber')}>
          <stop offset="0%" stopColor="#0E2A3C" />
          <stop offset="70%" stopColor="#081521" />
          <stop offset="92%" stopColor="#03080D" />
          <stop offset="100%" stopColor="#000000" />
        </radialGradient>
        <radialGradient id={id('ambient')}>
          <stop offset="30%" stopColor={CYAN} stopOpacity="0" />
          <stop offset="78%" stopColor={CYAN} stopOpacity={0.4 * k} />
          <stop offset="100%" stopColor={CYAN} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id('light')}>
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="50%" stopColor="#CFF6FF" />
          <stop offset="100%" stopColor={CYAN} />
        </radialGradient>
        <radialGradient id={id('core')}>
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.35 + 0.65 * k} />
          <stop offset="45%" stopColor="#A8EEFF" stopOpacity={0.35 + 0.65 * k} />
          <stop offset="100%" stopColor="#1E7FA6" stopOpacity={0.6 + 0.4 * k} />
        </radialGradient>
        <radialGradient id={id('well')}>
          <stop offset="70%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.85" />
        </radialGradient>
        <linearGradient id={id('coil-shade')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#000" stopOpacity="0.55" />
          <stop offset="30%" stopColor="#FFF" stopOpacity="0.12" />
          <stop offset="55%" stopColor="#FFF" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.6" />
        </linearGradient>
        {/* Bobinado de cobre */}
        <pattern id={id('coil')} width="2.55" height="4" patternUnits="userSpaceOnUse">
          <rect width="2.55" height="4" fill="#2A0E0B" />
          <rect width="1.6" height="4" fill="#7E2B22" />
          <rect x="0.3" width="0.5" height="4" fill="#B5543F" opacity="0.6" />
        </pattern>
        <pattern id={id('hex')} width="7.27" height="12.6" patternUnits="userSpaceOnUse" x="0.5" y="1">
          <path
            d="M3.64 0 L7.27 2.1 L7.27 6.3 L3.64 8.4 L0 6.3 L0 2.1 Z M3.64 8.4 L3.64 12.6"
            fill="none"
            stroke="#0B5F80"
            strokeOpacity="0.6"
            strokeWidth="0.8"
          />
        </pattern>
        <filter id={id('glow')} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter id={id('glow-big')} x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        {shadow}
        <clipPath id={id('core-clip')}>
          <circle cx={C} cy={C} r="28" />
        </clipPath>
      </defs>

      {layer === 'base' && (
        <g>
          {/* Placa de fondo: cámara hundida con sombra en el borde */}
          <circle cx={C} cy={C} r="119" fill="#11161C" />
          <circle cx={C} cy={C} r="106" fill={`url(#${id('chamber')})`} />
          <circle cx={C} cy={C} r="106" fill={`url(#${id('ambient')})`} style={{ transition: 'all 1.2s ease' }} />
          <circle cx={C} cy={C} r="64" fill="none" stroke="#1C232B" strokeWidth="1.5" />
          <circle cx={C} cy={C} r="97" fill="none" stroke="#1C232B" strokeWidth="1.5" />
          {/* Luces: una por cada 10 % */}
          {Array.from({ length: 10 }, (_, i) => {
            const on = !lit ? 0 : i < full ? 1 : i === full ? part : 0;
            const a = i * 36 + 18;
            const p = polar(81, a);
            const delay = `${0.35 + i * 0.09}s`;
            return (
              <g key={i} transform={`rotate(${a} ${p.x} ${p.y})`}>
                <rect x={p.x - 15} y={p.y - 13} width="30" height="26" rx="9" fill="#0C1C29" stroke="#FFFFFF" strokeOpacity="0.05" />
                <g style={{ opacity: on > 0 ? 0.25 + 0.75 * on : 0, transition: `opacity 0.5s ease ${delay}` }}>
                  <rect x={p.x - 20} y={p.y - 18} width="40" height="36" rx="14" fill={CYAN} filter={`url(#${id('glow-big')})`} />
                  <rect x={p.x - 15} y={p.y - 13} width="30" height="26" rx="9" fill={`url(#${id('light')})`} />
                </g>
              </g>
            );
          })}
          <circle cx={C} cy={C} r="106" fill={`url(#${id('well')})`} />
        </g>
      )}

      {layer === 'core' && (
        <g>
          <circle
            cx={C}
            cy={C}
            r="36"
            fill={CYAN}
            filter={`url(#${id('glow-big')})`}
            style={{ opacity: 0.2 + 0.8 * k, transition: 'opacity 1.2s ease 0.6s' }}
          />
          <g clipPath={`url(#${id('core-clip')})`}>
            <circle cx={C} cy={C} r="28" fill={`url(#${id('core')})`} style={{ transition: 'all 1.2s ease 0.6s' }} />
            <rect x={C - 28} y={C - 28} width="56" height="56" fill={`url(#${id('hex')})`} />
            {/* Sombra interior: el núcleo queda hundido */}
            <circle cx={C} cy={C} r="28" fill={`url(#${id('well')})`} opacity="0.6" />
          </g>
        </g>
      )}

      {layer === 'inner' && (
        <g filter={`url(#${id('shadow')})`}>
          {/* Anillo interior con bobinado: anillo, sin tapar el núcleo */}
          <circle cx={C} cy={C} r="47.5" fill="none" stroke="#0A1520" strokeWidth="19" />
          <circle
            cx={C}
            cy={C}
            r="56"
            fill="none"
            stroke={CYAN}
            strokeWidth="2"
            style={{ strokeOpacity: 0.25 + 0.75 * k, transition: 'stroke-opacity 1.2s ease 0.3s' }}
          />
          <circle cx={C} cy={C} r="47" fill="none" stroke="#7E2B22" strokeWidth="10" strokeDasharray="3 2.2" />
          <circle cx={C} cy={C} r="47" fill="none" stroke="#C0604A" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="1 4.2" />
        </g>
      )}

      {layer === 'bezel' && (
        <g filter={`url(#${id('shadow')})`}>
          {/* Bisel exterior: luz arriba a la izquierda, sombra abajo a la derecha */}
          <circle cx={C} cy={C} r="113" fill="none" stroke={`url(#${id('metal')})`} strokeWidth="14" />
          <circle cx={C} cy={C} r="119.3" fill="none" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1" />
          <circle cx={C} cy={C} r="106.6" fill="none" stroke={`url(#${id('metal-rev')})`} strokeWidth="2" />
        </g>
      )}

      {layer === 'coils' && (
        <g filter={`url(#${id('shadow')})`}>
          {Array.from({ length: 10 }, (_, i) => {
            const a = i * 36;
            const p = polar(81, a);
            const outer = polar(101, a);
            const inner = polar(61, a);
            return (
              <g key={i}>
                <g transform={`rotate(${a} ${p.x} ${p.y})`}>
                  <rect x={p.x - 14} y={p.y - 20} width="28" height="40" rx="3" fill={`url(#${id('coil')})`} />
                  <rect x={p.x - 14} y={p.y - 20} width="28" height="40" rx="3" fill={`url(#${id('coil-shade')})`} />
                  <rect x={p.x - 14} y={p.y - 20} width="28" height="40" rx="3" fill="none" stroke="#000" strokeOpacity="0.5" strokeWidth="1.2" />
                </g>
                {[outer, inner].map((q, j) => (
                  <g key={j} transform={`rotate(${a} ${q.x} ${q.y})`}>
                    <rect x={q.x - 16} y={q.y - 3.5} width="32" height="7" rx="1.5" fill={`url(#${id('cap')})`} />
                    <rect x={q.x - 15.5} y={q.y - 3} width="31" height="1" fill="#FFFFFF" opacity="0.35" />
                    <circle cx={q.x - 11} cy={q.y} r="1.3" fill="#1A1F25" />
                    <circle cx={q.x + 11} cy={q.y} r="1.3" fill="#1A1F25" />
                  </g>
                ))}
              </g>
            );
          })}
        </g>
      )}

      {layer === 'hub' && (
        <g filter={`url(#${id('shadow')})`}>
          {/* Aro metálico que enmarca el núcleo */}
          <circle cx={C} cy={C} r="33" fill="none" stroke={`url(#${id('metal-dark')})`} strokeWidth="10" />
          <circle cx={C} cy={C} r="37.6" fill="none" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="0.8" />
          <circle cx={C} cy={C} r="28.4" fill="none" stroke="#0B0F13" strokeWidth="1.6" />
          {[0, 120, 240].map((a) => {
            const m = polar(44, a);
            const b = polar(52, a);
            return (
              <g key={a}>
                <rect x={m.x - 4.5} y={m.y - 11} width="9" height="22" rx="2" fill={`url(#${id('metal-dark')})`} transform={`rotate(${a} ${m.x} ${m.y})`} />
                <circle cx={b.x} cy={b.y} r="6.2" fill={`url(#${id('metal')})`} stroke="#0E1216" />
                <circle cx={b.x - 1.2} cy={b.y - 1.4} r="2.2" fill="#FFFFFF" opacity="0.45" />
                <path d={`M ${b.x - 3} ${b.y} L ${b.x + 3} ${b.y}`} stroke="#1A1F25" strokeWidth="1.2" />
              </g>
            );
          })}
        </g>
      )}
    </svg>
  );
};

export const ArcReactorBack: React.FC<{ uid: string }> = ({ uid }) => {
  const id = (s: string) => `${uid}-b-${s}`;
  return (
    <svg viewBox="0 0 240 240" className="block w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id={id('metal')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E9EEF3" />
          <stop offset="45%" stopColor="#97A3AF" />
          <stop offset="100%" stopColor="#323C46" />
        </linearGradient>
        <radialGradient id={id('plate')} cx="40%" cy="35%">
          <stop offset="0%" stopColor="#C9D2DA" />
          <stop offset="60%" stopColor="#7D8994" />
          <stop offset="100%" stopColor="#4A545E" />
        </radialGradient>
        <path id={id('top')} d={`M ${C - 86} ${C} A 86 86 0 0 1 ${C + 86} ${C}`} />
        <path id={id('bottom')} d={`M ${C - 94} ${C} A 94 94 0 0 0 ${C + 94} ${C}`} />
      </defs>
      <circle cx={C} cy={C} r="120" fill={`url(#${id('metal')})`} />
      <circle cx={C} cy={C} r="119.5" fill="none" stroke="#FFFFFF" strokeOpacity="0.4" />
      <circle cx={C} cy={C} r="106" fill={`url(#${id('plate')})`} />
      {/* Cepillado concéntrico */}
      {Array.from({ length: 14 }, (_, i) => (
        <circle key={i} cx={C} cy={C} r={30 + i * 5.4} fill="none" stroke="#FFFFFF" strokeOpacity={i % 2 ? 0.06 : 0.1} />
      ))}
      <circle cx={C} cy={C} r="106" fill="none" stroke="#2A323A" strokeOpacity="0.6" strokeWidth="1.5" />
      <circle cx={C} cy={C} r="64" fill="none" stroke="#2A323A" strokeOpacity="0.45" />

      {/* Grabado */}
      <g fontFamily="'Plus Jakarta Sans', sans-serif" fontWeight="800" letterSpacing="2.2" fill="#232A31">
        <text fontSize="13.5">
          <textPath href={`#${id('top')}`} startOffset="50%" textAnchor="middle">
            PRUEBA DE QUE TONY STARK
          </textPath>
        </text>
        <text fontSize="13.5">
          <textPath href={`#${id('bottom')}`} startOffset="50%" textAnchor="middle">
            TIENE CORAZÓN
          </textPath>
        </text>
      </g>
      {/* Brillo del grabado */}
      <g
        fontFamily="'Plus Jakarta Sans', sans-serif"
        fontWeight="800"
        letterSpacing="2.2"
        fill="#FFFFFF"
        fillOpacity="0.45"
        transform="translate(0.6 0.8)"
      >
        <text fontSize="13.5">
          <textPath href={`#${id('top')}`} startOffset="50%" textAnchor="middle">
            PRUEBA DE QUE TONY STARK
          </textPath>
        </text>
        <text fontSize="13.5">
          <textPath href={`#${id('bottom')}`} startOffset="50%" textAnchor="middle">
            TIENE CORAZÓN
          </textPath>
        </text>
      </g>
      {/* Corazón grabado al centro */}
      <path
        d="M120 146 C 92 126, 92 102, 107 98 C 114 96, 118 100, 120 105 C 122 100, 126 96, 133 98 C 148 102, 148 126, 120 146 Z"
        fill="none"
        stroke="#232A31"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M120 146 C 92 126, 92 102, 107 98 C 114 96, 118 100, 120 105 C 122 100, 126 96, 133 98 C 148 102, 148 126, 120 146 Z"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.35"
        strokeWidth="1"
        transform="translate(0.6 0.8)"
      />
    </svg>
  );
};
