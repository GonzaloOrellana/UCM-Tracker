import React, { useState, useEffect } from 'react';
import { Ticket } from 'lucide-react';

export interface CountdownTime {
  months: string;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  isExpired: boolean;
}

// Target release date: 18 de Diciembre de 2026 (Avengers: Doomsday)
const TARGET_DATE = new Date('2026-12-18T00:00:00');

export const calculateDoomsdayCountdown = (targetDate: Date = TARGET_DATE): CountdownTime => {
  const now = new Date();
  if (now >= targetDate) {
    return {
      months: '00',
      days: '00',
      hours: '00',
      minutes: '00',
      seconds: '00',
      isExpired: true,
    };
  }

  const y1 = now.getFullYear();
  const m1 = now.getMonth();
  const d1 = now.getDate();
  const h1 = now.getHours();
  const min1 = now.getMinutes();
  const s1 = now.getSeconds();

  const y2 = targetDate.getFullYear();
  const m2 = targetDate.getMonth();
  const d2 = targetDate.getDate();
  const h2 = targetDate.getHours();
  const min2 = targetDate.getMinutes();
  const s2 = targetDate.getSeconds();

  let seconds = s2 - s1;
  let minutes = min2 - min1;
  let hours = h2 - h1;
  let days = d2 - d1;
  let months = (y2 - y1) * 12 + (m2 - m1);

  if (seconds < 0) {
    seconds += 60;
    minutes--;
  }
  if (minutes < 0) {
    minutes += 60;
    hours--;
  }
  if (hours < 0) {
    hours += 24;
    days--;
  }
  if (days < 0) {
    const prevMonthDate = new Date(y2, m2, 0);
    days += prevMonthDate.getDate();
    months--;
  }
  if (months < 0) {
    months = 0;
  }

  return {
    months: String(months).padStart(2, '0'),
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
    isExpired: false,
  };
};

interface DoomsdayCountdownProps {
  /** Versión chica para tarjetas (cartelera de Estrenos): mismo diseño, sin la línea de copyright. */
  compact?: boolean;
}

const UNITS: { key: keyof Omit<CountdownTime, 'isExpired'>; label: string; short: string }[] = [
  { key: 'months', label: 'Meses', short: 'Mes' },
  { key: 'days', label: 'Días', short: 'Días' },
  { key: 'hours', label: 'Horas', short: 'Hrs' },
  { key: 'minutes', label: 'Minutos', short: 'Min' },
  { key: 'seconds', label: 'Segundos', short: 'Seg' },
];

export const DoomsdayCountdown: React.FC<DoomsdayCountdownProps> = ({ compact = false }) => {
  const [timeLeft, setTimeLeft] = useState<CountdownTime>(() => calculateDoomsdayCountdown(TARGET_DATE));

  useEffect(() => {
    if (timeLeft.isExpired) return;
    const interval = setInterval(() => {
      setTimeLeft(calculateDoomsdayCountdown(TARGET_DATE));
    }, 1000);
    return () => clearInterval(interval);
  }, [timeLeft.isExpired]);

  // Ya se estrenó: en lugar de la cuenta en cero, el aviso de que está en cines.
  if (timeLeft.isExpired) {
    if (compact) {
      return (
        <span className="inline-flex items-center gap-1 font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-300">
          <Ticket className="w-3.5 h-3.5 stroke-[2.2]" />
          Ya en cines
        </span>
      );
    }
    return (
      <div className="relative w-full flex flex-col items-center justify-center pt-1 pb-3 sm:pb-4 select-none" role="status">
        <div className="flex items-center gap-2.5 sm:gap-4">
          <Ticket className="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 text-emerald-400 stroke-[1.8] drop-shadow-[0_0_12px_rgba(16,185,129,0.45)]" />
          <span className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold uppercase text-white tracking-[0.14em] [text-shadow:0_0_16px_rgba(255,255,255,0.35)]">
            Ya en cines
          </span>
        </div>
        <p className="mt-2 sm:mt-3 text-[11px] sm:text-xs md:text-sm text-zinc-400 tracking-[0.18em] uppercase font-display text-center">
          Por ahora solo en salas · Todavía no está en streaming
        </p>
        <div className="mt-3 sm:mt-4 flex items-center justify-center gap-2 text-[9px] sm:text-[11px] text-zinc-400/90 tracking-widest font-display">
          <img
            src="/vecteezy_marvel-comics-logotype_.webp"
            alt="Marvel"
            loading="lazy"
            decoding="async"
            className="h-3.5 sm:h-4 w-auto object-contain rounded-[2px] shadow-sm select-none"
          />
          <span className="font-medium tracking-[0.22em] uppercase text-zinc-300">
            © 2026 MARVEL • ESTRENADA EL 18 DE DICIEMBRE
          </span>
        </div>
      </div>
    );
  }

  if (compact) {
    return (
      <div
        role="timer"
        aria-label={`Faltan ${timeLeft.months} meses, ${timeLeft.days} días, ${timeLeft.hours} horas y ${timeLeft.minutes} minutos para Avengers: Doomsday`}
        style={{ containerType: 'inline-size' }}
        className="relative w-full select-none"
      >
        <div className="flex items-start justify-between max-w-[184px]">
          {UNITS.map((u, i) => (
            <React.Fragment key={u.key}>
              {i > 0 && (
                <span className="font-display text-[length:clamp(10px,9.5cqi,16px)] font-light leading-none text-emerald-400/40">:</span>
              )}
              <div className="flex flex-col items-center">
                <span className="font-display text-[length:clamp(10px,9.5cqi,16px)] font-bold leading-none tracking-wide text-white tabular-nums [text-shadow:0_0_10px_rgba(255,255,255,0.35)]">
                  {timeLeft[u.key]}
                </span>
                <span className="mt-1 font-display text-[length:clamp(5.5px,4.5cqi,8px)] font-semibold uppercase leading-none tracking-[0.08em] text-zinc-400">
                  {u.short}
                </span>
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full flex flex-col items-center justify-center pt-1 pb-3 sm:pb-4 select-none">
      {/* Main Countdown Row with Numbers & Colons */}
      <div className="flex items-start justify-center gap-1.5 sm:gap-3 md:gap-4 lg:gap-6">
        {UNITS.map((u, i) => (
          <React.Fragment key={u.key}>
            {i > 0 && (
              <span className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-light text-emerald-400/40 select-none pt-0.5 sm:pt-1 font-display">
                :
              </span>
            )}
            <div className="flex flex-col items-center min-w-[42px] sm:min-w-[56px] md:min-w-[70px]">
              <span className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white tracking-wider [text-shadow:0_0_16px_rgba(255,255,255,0.35)] tabular-nums">
                {timeLeft[u.key]}
              </span>
              <span className="text-[9px] sm:text-[10px] md:text-xs font-semibold text-zinc-400 tracking-[0.22em] sm:tracking-[0.28em] uppercase font-display mt-1 sm:mt-1.5">
                {u.label}
              </span>
            </div>
          </React.Fragment>
        ))}
      </div>

      {/* Official Marvel Teaser Copyright / Subtitle (Replicating exact trailer layout) */}
      <div className="mt-3 sm:mt-4 flex items-center justify-center gap-2 text-[9px] sm:text-[11px] text-zinc-400/90 tracking-widest font-display">
        <img
          src="/vecteezy_marvel-comics-logotype_.webp"
          alt="Marvel"
          loading="lazy"
          decoding="async"
          className="h-3.5 sm:h-4 w-auto object-contain rounded-[2px] shadow-sm select-none"
        />
        <span className="font-medium tracking-[0.22em] uppercase text-zinc-300">
          © 2026 MARVEL • 18 DE DICIEMBRE EN CINES
        </span>
      </div>
    </div>
  );
};
