import React from 'react';

/**
 * Caras del reactor Arc (Mark I) dibujadas en SVG, 240 × 240.
 * Frente: 10 luces entre las bobinas (una por cada 10 %) y el núcleo hexagonal.
 * Dorso: placa metálica grabada con "Prueba de que Tony Stark tiene corazón".
 */

const C = 120;
const CYAN = '#3FD4FF';

const polar = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: C + r * Math.sin(a), y: C - r * Math.cos(a) };
};

interface FrontProps {
  uid: string;
  /** 0–100 */
  percentage: number;
  /** Las luces arrancan apagadas y se encienden en cascada cuando pasa a true */
  lit: boolean;
}

export const ArcReactorFront: React.FC<FrontProps> = ({ uid, percentage, lit }) => {
  const pct = Math.max(0, Math.min(100, percentage));
  const full = Math.floor(pct / 10);
  const part = (pct % 10) / 10;
  const k = lit ? pct / 100 : 0;
  const id = (s: string) => `${uid}-${s}`;

  return (
    <svg viewBox="0 0 240 240" className="block w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id={id('metal')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E3EAF0" />
          <stop offset="45%" stopColor="#8C99A6" />
          <stop offset="100%" stopColor="#2E3842" />
        </linearGradient>
        <linearGradient id={id('metal-dark')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9AA6B2" />
          <stop offset="100%" stopColor="#1F262E" />
        </linearGradient>
        <linearGradient id={id('cap')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6F7A85" />
          <stop offset="100%" stopColor="#2A3038" />
        </linearGradient>
        <radialGradient id={id('chamber')}>
          <stop offset="0%" stopColor="#0E2A3C" />
          <stop offset="75%" stopColor="#0A1724" />
          <stop offset="100%" stopColor="#050B12" />
        </radialGradient>
        <radialGradient id={id('ambient')}>
          <stop offset="30%" stopColor={CYAN} stopOpacity="0" />
          <stop offset="80%" stopColor={CYAN} stopOpacity={0.35 * k} />
          <stop offset="100%" stopColor={CYAN} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id('light')}>
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#BFF3FF" />
          <stop offset="100%" stopColor={CYAN} />
        </radialGradient>
        <radialGradient id={id('core')}>
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.35 + 0.65 * k} />
          <stop offset="50%" stopColor="#9DEBFF" stopOpacity={0.35 + 0.65 * k} />
          <stop offset="100%" stopColor="#1E7FA6" stopOpacity={0.6 + 0.4 * k} />
        </radialGradient>
        {/* Bobinado de cobre: franjas finas */}
        <pattern id={id('coil')} width="2.55" height="4" patternUnits="userSpaceOnUse">
          <rect width="2.55" height="4" fill="#2A0E0B" />
          <rect width="1.6" height="4" fill="#74271F" />
        </pattern>
        {/* Malla hexagonal del núcleo */}
        <pattern id={id('hex')} width="7.27" height="12.6" patternUnits="userSpaceOnUse" x="0.5" y="1">
          <path
            d="M3.64 0 L7.27 2.1 L7.27 6.3 L3.64 8.4 L0 6.3 L0 2.1 Z M3.64 8.4 L3.64 12.6"
            fill="none"
            stroke="#0B5F80"
            strokeOpacity="0.55"
            strokeWidth="0.8"
          />
        </pattern>
        <filter id={id('glow')} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <clipPath id={id('core-clip')}>
          <circle cx={C} cy={C} r="28" />
        </clipPath>
      </defs>

      {/* Anillo exterior y cámara */}
      <circle cx={C} cy={C} r="120" fill={`url(#${id('metal')})`} />
      <circle cx={C} cy={C} r="119.5" fill="none" stroke="#FFFFFF" strokeOpacity="0.35" />
      <circle cx={C} cy={C} r="104" fill={`url(#${id('chamber')})`} />
      <circle cx={C} cy={C} r="104" fill={`url(#${id('ambient')})`} style={{ transition: 'all 1.2s ease' }} />
      <circle cx={C} cy={C} r="64" fill="none" stroke="#1C232B" strokeWidth="1.5" />
      <circle cx={C} cy={C} r="97" fill="none" stroke="#1C232B" strokeWidth="1.5" />

      {/* Luces entre bobinas: una por cada 10 % */}
      {Array.from({ length: 10 }, (_, i) => {
        const on = !lit ? 0 : i < full ? 1 : i === full ? part : 0;
        const a = i * 36 + 18;
        const p = polar(81, a);
        const delay = `${0.35 + i * 0.09}s`;
        return (
          <g key={i} transform={`rotate(${a} ${p.x} ${p.y})`}>
            <rect x={p.x - 15} y={p.y - 13} width="30" height="26" rx="9" fill="#12293A" stroke="#FFFFFF" strokeOpacity="0.06" />
            <g style={{ opacity: on > 0 ? 0.25 + 0.75 * on : 0, transition: `opacity 0.5s ease ${delay}` }}>
              <rect x={p.x - 17} y={p.y - 15} width="34" height="30" rx="11" fill={CYAN} filter={`url(#${id('glow')})`} />
              <rect x={p.x - 15} y={p.y - 13} width="30" height="26" rx="9" fill={`url(#${id('light')})`} />
            </g>
          </g>
        );
      })}

      {/* Bobinas con tapas metálicas */}
      {Array.from({ length: 10 }, (_, i) => {
        const a = i * 36;
        const p = polar(81, a);
        const outer = polar(101, a);
        const inner = polar(61, a);
        return (
          <g key={i}>
            <g transform={`rotate(${a} ${p.x} ${p.y})`}>
              <rect x={p.x - 14} y={p.y - 20} width="28" height="40" rx="3" fill={`url(#${id('coil')})`} />
              <rect x={p.x - 14} y={p.y - 20} width="28" height="40" rx="3" fill="none" stroke="#000" strokeOpacity="0.45" strokeWidth="2" />
            </g>
            <rect x={outer.x - 16} y={outer.y - 3} width="32" height="6" rx="1.5" fill={`url(#${id('cap')})`} transform={`rotate(${a} ${outer.x} ${outer.y})`} />
            <rect x={inner.x - 16} y={inner.y - 3} width="32" height="6" rx="1.5" fill={`url(#${id('cap')})`} transform={`rotate(${a} ${inner.x} ${inner.y})`} />
          </g>
        );
      })}

      {/* Anillo interior */}
      <circle cx={C} cy={C} r="57" fill="#0A1520" />
      <circle
        cx={C}
        cy={C}
        r="56"
        fill="none"
        stroke={CYAN}
        strokeWidth="2"
        style={{ strokeOpacity: 0.25 + 0.75 * k, transition: 'stroke-opacity 1.2s ease 0.3s' }}
      />
      <circle cx={C} cy={C} r="47" fill="none" stroke="#7C2E25" strokeWidth="10" strokeDasharray="3 2.2" />
      <circle cx={C} cy={C} r="38" fill={`url(#${id('metal-dark')})`} />

      {/* Soportes y tornillos */}
      {[0, 120, 240].map((a) => {
        const m = polar(40, a);
        const b = polar(50, a);
        return (
          <g key={a}>
            <rect x={m.x - 4.5} y={m.y - 11} width="9" height="22" rx="2" fill={`url(#${id('metal-dark')})`} transform={`rotate(${a} ${m.x} ${m.y})`} />
            <circle cx={b.x} cy={b.y} r="6" fill={`url(#${id('metal')})`} stroke="#11161B" />
          </g>
        );
      })}

      {/* Núcleo */}
      <circle
        cx={C}
        cy={C}
        r="34"
        fill={CYAN}
        filter={`url(#${id('glow')})`}
        style={{ opacity: 0.25 + 0.75 * k, transition: 'opacity 1.2s ease 0.6s' }}
      />
      <g clipPath={`url(#${id('core-clip')})`}>
        <circle cx={C} cy={C} r="28" fill={`url(#${id('core')})`} style={{ transition: 'all 1.2s ease 0.6s' }} />
        <rect x={C - 28} y={C - 28} width="56" height="56" fill={`url(#${id('hex')})`} />
      </g>
      <circle cx={C} cy={C} r="28" fill="none" stroke="#11161B" strokeWidth="3" />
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
