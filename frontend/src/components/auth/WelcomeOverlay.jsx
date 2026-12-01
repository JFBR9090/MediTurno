import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Logo } from '../common/Logo';
import { ThemeToggle } from '../common/ThemeToggle';

/**
 * Capa de bienvenida cinematográfica de MediTurno.
 * Se superpone sobre la interfaz real de autenticación (desenfocada y bloqueada),
 * y al pulsar "Ingresar al sistema" realiza una transición fluida (780ms)
 * respetando `prefers-reduced-motion`.
 */
export function WelcomeOverlay({ isDark, onEnterComplete }) {
  const [transitioning, setTransitioning] = useState(false);

  useEffect(() => {
    if (!transitioning) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const duration = prefersReduced ? 40 : 780;
    const timer = setTimeout(() => {
      onEnterComplete();
    }, duration);

    return () => clearTimeout(timer);
  }, [transitioning, onEnterComplete]);

  const handleEnter = () => {
    if (transitioning) return;
    setTransitioning(true);
  };

  return (
    <div
      role="region"
      aria-label="Bienvenida a MediTurno"
      className={`fixed inset-0 z-50 min-h-[100dvh] w-full overflow-hidden transition-opacity duration-[780ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        transitioning ? 'pointer-events-none' : ''
      }`}
    >
      {/* Capa intermedia: desenfoque del formulario real + oscurecimiento controlado */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 transition-all duration-[780ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          transitioning
            ? 'backdrop-blur-0 bg-[#F7F9FA]/0 dark:bg-[#0B1620]/0 opacity-0'
            : 'backdrop-blur-[18px] bg-[#F7F9FA]/80 dark:bg-[#0B1620]/82 opacity-100'
        }`}
      />

      {/* Iluminación ambiental tenue y arcos orgánicos fieles a la dirección artística */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-[650ms] ease-out ${
          transitioning ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="absolute -top-32 -left-32 h-[420px] w-[420px] rounded-full bg-[#1687A8]/15 dark:bg-[#2296B8]/15 blur-3xl" />
        <div className="absolute -bottom-40 -right-24 h-[460px] w-[460px] rounded-full bg-[#123B50]/12 dark:bg-[#1687A8]/12 blur-3xl" />

        <svg
          className="absolute top-0 left-0 w-72 sm:w-96 h-auto text-[#1687A8]/10 dark:text-[#2296B8]/12"
          viewBox="0 0 400 260"
          fill="none"
        >
          <path d="M-20 180 C 80 150, 140 60, 260 20 L -20 -20 Z" fill="currentColor" />
          <path d="M-20 230 C 110 190, 190 95, 330 25" stroke="currentColor" strokeWidth="1.5" />
        </svg>

        <svg
          className="absolute bottom-0 right-0 w-72 sm:w-[440px] h-auto text-[#123B50]/10 dark:text-[#2296B8]/12"
          viewBox="0 0 440 280"
          fill="none"
        >
          <path d="M460 80 C 330 130, 250 220, 110 290 L 460 290 Z" fill="currentColor" />
          <path d="M460 40 C 310 110, 210 205, 60 290" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </div>

      {/* Control discreto de tema en esquina superior derecha durante la bienvenida */}
      <div
        className={`absolute top-4 right-4 sm:top-6 sm:right-8 z-20 transition-opacity duration-300 ${
          transitioning ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <ThemeToggle />
      </div>

      {/* Capa superior: identidad de marca y acción principal */}
      <div className="relative z-10 mx-auto flex min-h-[100dvh] max-w-6xl items-center px-6 py-12 sm:px-10">
        <div className="grid w-full grid-cols-1 lg:grid-cols-12 items-center">
          {/* Bloque de marca protagonista (centro-izquierda en escritorio, centrado en móvil) */}
          <div className="lg:col-span-6 flex flex-col items-center text-center">
            {/* Logo y nombre que se desplazan y escalan suavemente hacia su posición final */}
            <div
              className={`flex flex-col items-center transition-all duration-[780ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
                transitioning
                  ? 'scale-[0.88] lg:-translate-x-4 opacity-0'
                  : 'scale-100 translate-x-0 opacity-100'
              }`}
            >
              <Logo
                size="hero"
                stacked
                showSlogan
                variant={isDark ? 'dark' : 'light'}
              />

              {/* Separador institucional */}
              <div
                className={`mt-5 h-[3px] w-14 rounded-full bg-[#1687A8] dark:bg-[#2296B8] transition-all duration-300 ${
                  transitioning ? 'opacity-0 scale-x-50' : 'opacity-100 scale-x-100'
                }`}
              />

              {/* Texto complementario */}
              <p
                className={`mt-5 text-[clamp(0.95rem,1.5vw,1.125rem)] font-normal text-[#5B6E7D] dark:text-[#94A8B8] max-w-md leading-relaxed transition-all duration-300 ${
                  transitioning
                    ? 'opacity-0 -translate-y-2'
                    : 'opacity-100 translate-y-0'
                }`}
              >
                Tu atención médica, a un paso de distancia.
              </p>

              {/* Botón principal de entrada */}
              <div
                className={`mt-8 w-full sm:w-auto transition-all duration-300 ${
                  transitioning
                    ? 'opacity-0 translate-y-2 scale-95'
                    : 'opacity-100 translate-y-0 scale-100'
                }`}
              >
                <button
                  type="button"
                  onClick={handleEnter}
                  className="group relative inline-flex w-full sm:w-auto min-w-[260px] items-center justify-center gap-3 rounded-xl bg-[#123B50] hover:bg-[#1687A8] dark:bg-[#2296B8] dark:hover:bg-[#2CA9CD] px-8 py-3.5 text-base font-heading font-semibold text-white dark:text-[#0B1620] shadow-card active:scale-[0.98] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#1687A8] focus:ring-offset-2 dark:focus:ring-offset-[#0B1620]"
                >
                  <span>Ingresar al sistema</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </div>

          {/* Espacio reservado en escritorio para dejar entrever el formulario desenfocado */}
          <div className="hidden lg:block lg:col-span-6" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
