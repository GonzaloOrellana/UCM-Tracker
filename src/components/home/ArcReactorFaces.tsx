import React from 'react';

/**
 * Dorso del reactor Arc: placa metálica grabada con "Prueba de que Tony Stark tiene corazón".
 * El frente en 3D está en ArcReactorModel.
 */

const C = 120;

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
