export function Logo({
  size = 'md',
  showText = true,
  showSlogan = true,
  stacked = false,
  variant = 'auto', // 'light' | 'dark' | 'auto'
  className = '',
}) {
  const sizes = {
    sm: { svg: 'h-8 w-8', text: 'text-base', slogan: 'text-[10px]', dot: 'h-1.5 w-1.5' },
    md: { svg: 'h-10 w-10', text: 'text-xl', slogan: 'text-[11px]', dot: 'h-2 w-2' },
    lg: { svg: 'h-12 w-12', text: 'text-2xl', slogan: 'text-xs', dot: 'h-2.5 w-2.5' },
    xl: { svg: 'h-16 w-16', text: 'text-3xl', slogan: 'text-sm', dot: 'h-3 w-3' },
    hero: { svg: 'h-28 w-28 sm:h-32 sm:w-32', text: 'text-5xl sm:text-6xl', slogan: 'text-base sm:text-lg', dot: 'h-3 w-3' },
  };

  const current = sizes[size] || sizes.md;
  const isDark = variant === 'dark';

  // Seed palette tokens:
  // Forest Depths: #0284C7
  // Lime Pulse: #38BDF8
  // Snow White: #F8FAFC
  // Sage Moss: #475569
  const strokeColor = isDark ? '#F8FAFC' : '#0284C7';
  const accentStroke = isDark ? '#38BDF8' : '#0284C7';
  const focalCircleFill = isDark ? '#38BDF8' : '#38BDF8';
  const focalCircleStroke = isDark ? '#0284C7' : '#0284C7';

  return (
    <div
      className={`${
        stacked
          ? 'flex flex-col items-center text-center gap-4'
          : 'inline-flex items-center gap-3'
      } select-none group ${className}`}
      aria-label="MediTurno - Sistema Clínico"
    >
      {/* Símbolo Clínico MediTurno: Cruz médica geométrica + silueta humana + checkmark de confirmación */}
      <div className="relative shrink-0 flex items-center justify-center">
        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`${current.svg} shrink-0 transition-transform duration-200 group-hover:scale-105`}
          aria-hidden="true"
        >
          {/* Brazo superior de la cruz médica */}
          <path
            d="M24 10C24 7.79086 25.7909 6 28 6H36C38.2091 6 40 7.79086 40 10V18.5C40 19.6046 39.1046 20.5 38 20.5"
            stroke={strokeColor}
            strokeWidth="4.2"
            strokeLinecap="round"
          />

          {/* Cuerpo perimetral de la cruz clínica */}
          <path
            d="M24 10V18.5C24 19.6046 23.1046 20.5 22 20.5H10C7.79086 20.5 6 22.2909 6 24.5V39.5C6 41.7091 7.79086 43.5 10 43.5H22C23.1046 43.5 24 44.3954 24 45.5V54C24 56.2091 25.7909 58 28 58H36C38.2091 58 40 56.2091 40 54V45.5C40 44.3954 40.8954 43.5 42 43.5H50C52.2091 43.5 54 41.7091 54 39.5V31"
            stroke={strokeColor}
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Trazo dinámico de turno confirmado (Checkmark clínico) */}
          <path
            d="M21 33.5L28.5 40.5C34.5 33 43.5 23.5 53.5 17"
            stroke={strokeColor}
            strokeWidth="4.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Arco conector botánico/clínico */}
          <path
            d="M35.5 32.5C39.5 28 45 24 50.5 21.5"
            stroke={accentStroke}
            strokeWidth="3.6"
            strokeLinecap="round"
          />

          {/* Punto focal superior (cabeza humana / pulso vital) con acento Lime Pulse */}
          <circle
            cx="44.5"
            cy="13.5"
            r="5"
            fill={focalCircleFill}
            stroke={focalCircleStroke}
            strokeWidth="1.5"
          />
        </svg>
      </div>

      {showText && (
        <div
          className={`flex flex-col justify-center ${
            stacked ? 'items-center text-center' : 'text-left'
          }`}
        >
          <div className="flex items-baseline tracking-[-0.48px] leading-none">
            <span
              className={`font-semibold ${current.text} ${
                isDark ? 'text-[#FFFFFF]' : 'text-[#0F172A]'
              }`}
            >
              Medi
            </span>
            <span
              className={`font-normal ${current.text} ${
                isDark ? 'text-[#FFFFFF]' : 'text-[#0F172A]'
              }`}
            >
              Turno
            </span>
            {/* Indicador de pulso clínico */}
            {!stacked && (
              <span
                className={`inline-block ${current.dot} rounded-full bg-[#38BDF8] ml-1.5 ring-1 ${
                  isDark ? 'ring-[#0284C7]' : 'ring-[#0284C7]/20'
                }`}
                title="MediTurno"
              />
            )}
          </div>

          {showSlogan && (
            <p
              className={`${stacked ? 'mt-3' : 'mt-1'} ${current.slogan} font-normal tracking-normal leading-tight ${
                isDark ? 'text-[#F1F5F9]/85' : 'text-[#475569]'
              }`}
            >
              Tu salud no espera. Tu cita tampoco.
            </p>
          )}
        </div>
      )}
    </div>
  );
}


