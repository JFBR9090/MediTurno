import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowDown,
  ArrowRight,
  BarChart3,
  CalendarCheck2,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  MessageCircle,
  Pause,
  Play,
  Share2,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { ThemeToggle } from '../common/ThemeToggle';

const HIGHLIGHTS = [
  {
    id: 'reserva',
    eyebrow: 'Para Pacientes',
    title: 'Reserva guiada en 4 pasos, sin filas ni llamadas.',
    description:
      'Selecciona tu especialidad, compara profesionales activos, consulta cupos reales en el calendario y recibe tu comprobante al instante.',
    badge: 'Disponibilidad en vivo',
    icon: CalendarCheck2,
    metrics: [
      { label: 'Paso 1', value: 'Especialidad' },
      { label: 'Paso 2', value: 'Profesional' },
      { label: 'Paso 3', value: 'Fecha y hora' },
    ],
  },
  {
    id: 'agenda',
    eyebrow: 'Para Profesionales',
    title: 'Agenda clínica con vistas Día, Semana y Mes.',
    description:
      'Visualiza tus pacientes citados, filtra por estado y registra la atención médica desde un panel lateral ágil y ordenado.',
    badge: 'Flujo clínico',
    icon: Stethoscope,
    metrics: [
      { label: 'Vistas', value: 'Día · Sem · Mes' },
      { label: 'Detalle', value: 'Panel lateral' },
      { label: 'Estado', value: '1 clic' },
    ],
  },
  {
    id: 'admin',
    eyebrow: 'Para Administradores',
    title: 'Analítica operativa y control total de la clínica.',
    description:
      'Supervisa citas del día, calendario global por doctor, gestión de médicos, pacientes y exportación de reportes CSV.',
    badge: 'Datos reales',
    icon: BarChart3,
    metrics: [
      { label: 'Calendario', value: 'Por doctor' },
      { label: 'Horarios', value: 'Sin solapes' },
      { label: 'Exportar', value: 'CSV clínico' },
    ],
  },
  {
    id: 'seguridad',
    eyebrow: 'Confianza y Seguridad',
    title: 'Acceso protegido por roles y control anti-colisión.',
    description:
      'Protección transaccional contra reservas simultáneas, recuperación segura de contraseña, foto de perfil y modo claro/oscuro adaptable.',
    badge: 'Arquitectura segura',
    icon: ShieldCheck,
    metrics: [
      { label: 'Perfiles', value: '3 roles RBAC' },
      { label: 'Concurrencia', value: 'Lock 409' },
      { label: 'Regla', value: 'Cancelación 2h' },
    ],
  },
];

const CLOSER_LOOK_ITEMS = [
  {
    id: 'paciente',
    label: 'Portal del Paciente',
    icon: Users,
    title: 'Autogestión simple y transparente',
    description:
      'Visualiza tu próxima cita destacada en portada, reprograma horarios con más de 2 horas de anticipación, cancela si surge un imprevisto y consulta tu historial completo.',
    bullets: [
      'Tarjeta prioritaria con tu próxima consulta médica',
      'Buscador rápido por médico, especialidad o código',
      'Notificaciones en tiempo real de cada cambio',
    ],
    previewHeader: 'Próxima cita médica',
    previewTitle: 'Medicina General · Dr. Carlos Ramírez',
    previewMeta: 'Consultorio 102 · Horario confirmado',
    previewStatus: 'Confirmada',
  },
  {
    id: 'profesional',
    label: 'Agenda Médica',
    icon: CalendarDays,
    title: 'Tu jornada clínica organizada al minuto',
    description:
      'Alterna entre vista diaria, semanal o mensual, ubica pacientes con el buscador integrado y marca consultas como completadas o no asistidas sin perder contexto.',
    bullets: [
      'Minicalendario lateral con indicadores de días con citas',
      'Drawer lateral con motivo de consulta y datos del paciente',
      'Resumen instantáneo de pendientes y completadas del día',
    ],
    previewHeader: 'Agenda del día',
    previewTitle: '8 consultas programadas · 08:00 a 16:30',
    previewMeta: 'Vista Día / Semana / Mes sincronizada',
    previewStatus: 'En curso',
  },
  {
    id: 'admin',
    label: 'Panel Administrativo',
    icon: Activity,
    title: 'Visibilidad completa de la operación',
    description:
      'Administra el equipo médico, pacientes y especialidades, revisa el calendario global por doctor, consulta la analítica real y descarga reportes filtrados en CSV.',
    bullets: [
      'Calendario global con citas por doctor, hora y paciente',
      'Edición completa de profesionales, pacientes y especialidades',
      'Gráficas reales y tablas paginadas exportables a CSV',
    ],
    previewHeader: 'Analítica operativa',
    previewTitle: 'Demanda por especialidad y horas pico',
    previewMeta: 'Calendario global y reportes CSV en vivo',
    previewStatus: 'Activo',
  },
];

/**
 * Pantalla de bienvenida tipo showcase de MediTurno.
 * Diseño limpio, amplio a pantalla completa, con carrusel destacado,
 * vista por módulos, tarjeta de recomendación y fondo sólido fiel a la colorimetría.
 */
export function WelcomeOverlay({ isDark, onEnterComplete }) {
  const [transitioning, setTransitioning] = useState(false);
  const [activeHighlight, setActiveHighlight] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [activeLook, setActiveLook] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (!autoPlay || transitioning) return undefined;
    const timer = setInterval(() => {
      setActiveHighlight((prev) => (prev + 1) % HIGHLIGHTS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [autoPlay, transitioning]);

  useEffect(() => {
    if (!transitioning) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const duration = prefersReduced ? 40 : 700;
    const timer = setTimeout(() => {
      onEnterComplete();
    }, duration);

    return () => clearTimeout(timer);
  }, [transitioning, onEnterComplete]);

  const handleEnter = () => {
    if (transitioning) return;
    setTransitioning(true);
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const shareUrl =
    typeof window !== 'undefined' ? window.location.origin : 'https://mediturno-lkt7.onrender.com';

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // ignorar si clipboard no está disponible
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2600);
  };

  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(
    `Te recomiendo MediTurno para pedir tus citas médicas en línea sin hacer filas ni llamadas: ${shareUrl}`
  )}`;

  const currentHighlight = HIGHLIGHTS[activeHighlight];
  const HighlightIcon = currentHighlight.icon;
  const currentLook = CLOSER_LOOK_ITEMS[activeLook];

  return (
    <div
      role="region"
      aria-label="Bienvenida y resumen de MediTurno"
      className={`fixed inset-0 z-50 h-[100dvh] w-full overflow-y-auto overflow-x-hidden scroll-smooth transition-opacity duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        transitioning ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Fondo sólido limpio fiel a la colorimetría MediTurno */}
      <div aria-hidden="true" className="fixed inset-0 -z-10 bg-[#F7F9FA] dark:bg-[#0B1620]" />

      {/* Iluminación ambiental sutil */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-32 -left-32 h-[460px] w-[460px] rounded-full bg-[#1687A8]/12 dark:bg-[#2296B8]/14 blur-3xl" />
        <div className="absolute top-1/2 -right-32 h-[500px] w-[500px] rounded-full bg-[#123B50]/10 dark:bg-[#1687A8]/12 blur-3xl" />
      </div>

      {/* Barra superior sticky de ancho completo */}
      <header className="sticky top-0 z-30 border-b border-[var(--mt-border)] bg-[var(--mt-surface)]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between px-5 sm:px-10 lg:px-16">
          <Logo size="sm" variant={isDark ? 'dark' : 'light'} />

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => scrollToSection('mt-highlights')}
              className="hidden md:inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-semibold text-[var(--mt-text-muted)] hover:text-[var(--mt-text)] transition-colors"
            >
              Qué es MediTurno
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('mt-closer-look')}
              className="hidden md:inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-semibold text-[var(--mt-text-muted)] hover:text-[var(--mt-text)] transition-colors"
            >
              Módulos
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('mt-recomendar')}
              className="hidden md:inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-semibold text-[var(--mt-text-muted)] hover:text-[var(--mt-text)] transition-colors"
            >
              Recomendar
            </button>
            <ThemeToggle />
            <button
              type="button"
              onClick={handleEnter}
              className="inline-flex items-center gap-2 rounded-xl bg-[#123B50] hover:bg-[#1687A8] dark:bg-[#2296B8] dark:hover:bg-[#2CA9CD] px-4 py-2 text-xs sm:text-sm font-heading font-semibold text-white dark:text-[#0B1620] shadow-subtle transition-all"
            >
              <span>Ingresar al sistema</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* SECCIÓN 1: Hero amplio aprovechando toda la pantalla */}
      <section className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-[1440px] flex-col items-center justify-center px-5 py-12 text-center sm:px-10 lg:px-16">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#1687A8]/25 bg-[#E8F3F5] px-4 py-1.5 text-xs font-semibold text-[#123B50] dark:border-[#2296B8]/30 dark:bg-[#1687A8]/15 dark:text-[#2296B8]">
          <Sparkles className="h-3.5 w-3.5" />
          Plataforma Integral de Gestión Médica
        </span>

        <div className="mt-7">
          <Logo size="hero" stacked showSlogan variant={isDark ? 'dark' : 'light'} />
        </div>

        <h1 className="mt-7 max-w-4xl font-heading text-3xl font-extrabold tracking-tight text-[#123B50] dark:text-[#F1F5F8] sm:text-5xl lg:text-6xl leading-[1.08]">
          Tu atención médica, organizada en un solo lugar.
        </h1>

        <p className="mt-4 max-w-3xl text-base text-[#5B6E7D] dark:text-[#94A8B8] sm:text-lg leading-relaxed">
          MediTurno conecta a pacientes, profesionales de la salud y administradores para agendar
          citas sin filas, consultar disponibilidad real y gestionar la agenda clínica con total
          seguridad.
        </p>

        <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          <button
            type="button"
            onClick={handleEnter}
            className="group inline-flex w-full sm:w-auto min-w-[240px] items-center justify-center gap-2.5 rounded-xl bg-[#123B50] hover:bg-[#1687A8] dark:bg-[#2296B8] dark:hover:bg-[#2CA9CD] px-8 py-4 text-sm sm:text-base font-heading font-semibold text-white dark:text-[#0B1620] shadow-card transition-all active:scale-[0.98]"
          >
            <span>Ingresar al sistema</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('mt-highlights')}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-[var(--mt-border-strong)] bg-[var(--mt-surface)] px-7 py-4 text-sm font-semibold text-[var(--mt-text)] hover:bg-[var(--mt-surface-alt)] transition-colors"
          >
            <span>Ver resumen del sistema</span>
            <ArrowDown className="h-4 w-4 text-[#1687A8]" />
          </button>
        </div>

        {/* Barra amplia de confianza */}
        <div className="mt-10 grid w-full max-w-5xl grid-cols-1 gap-4 rounded-2xl border border-[var(--mt-border)] bg-[var(--mt-surface)] p-5 shadow-subtle sm:grid-cols-3">
          <div>
            <p className="font-heading text-xl font-extrabold text-[#123B50] dark:text-[#2296B8]">
              4 pasos
            </p>
            <p className="text-xs text-[var(--mt-text-muted)]">Reserva guiada sin llamadas</p>
          </div>
          <div className="sm:border-x border-[var(--mt-border)] sm:px-4">
            <p className="font-heading text-xl font-extrabold text-[#123B50] dark:text-[#2296B8]">
              Tiempo real
            </p>
            <p className="text-xs text-[var(--mt-text-muted)]">Cupos actualizados sin cruces</p>
          </div>
          <div>
            <p className="font-heading text-xl font-extrabold text-[#123B50] dark:text-[#2296B8]">
              3 perfiles
            </p>
            <p className="text-xs text-[var(--mt-text-muted)]">Paciente · Médico · Administrador</p>
          </div>
        </div>
      </section>

      {/* SECCIÓN 2: Lo más destacado (ancho completo) */}
      <section id="mt-highlights" className="mx-auto w-full max-w-[1440px] px-5 py-12 sm:px-10 lg:px-16">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1687A8] dark:text-[#2296B8]">
              Lo más destacado
            </p>
            <h2 className="mt-1 font-heading text-2xl font-bold text-[#123B50] dark:text-[#F1F5F8] sm:text-3xl">
              Conoce lo que puedes hacer en MediTurno.
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setActiveHighlight((prev) => (prev - 1 + HIGHLIGHTS.length) % HIGHLIGHTS.length)
              }
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--mt-border)] bg-[var(--mt-surface)] text-[var(--mt-text)] hover:bg-[var(--mt-surface-alt)]"
              aria-label="Anterior destacado"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveHighlight((prev) => (prev + 1) % HIGHLIGHTS.length)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--mt-border)] bg-[var(--mt-surface)] text-[var(--mt-text)] hover:bg-[var(--mt-surface-alt)]"
              aria-label="Siguiente destacado"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="card-surface overflow-hidden p-7 sm:p-10 lg:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F3F5] px-3.5 py-1 text-xs font-semibold text-[#123B50] dark:bg-[#1687A8]/20 dark:text-[#2296B8]">
                {currentHighlight.eyebrow}
              </span>
              <h3 className="mt-4 font-heading text-2xl font-bold text-[var(--mt-text)] sm:text-3xl">
                {currentHighlight.title}
              </h3>
              <p className="mt-3 text-sm sm:text-base text-[var(--mt-text-muted)] leading-relaxed">
                {currentHighlight.description}
              </p>

              <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
                {currentHighlight.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface-alt)] p-3.5 sm:p-4"
                  >
                    <p className="text-[11px] font-medium text-[var(--mt-text-muted)]">
                      {m.label}
                    </p>
                    <p className="mt-0.5 font-heading text-xs sm:text-sm font-bold text-[#123B50] dark:text-[#F1F5F8]">
                      {m.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[var(--mt-border)] bg-[#E8F3F5]/55 p-6 sm:p-7 dark:bg-[#132330]">
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#123B50] text-white dark:bg-[#1687A8]">
                    <HighlightIcon className="h-6 w-6" />
                  </div>
                  <span className="rounded-full border border-[#1687A8]/30 bg-[var(--mt-surface)] px-3 py-1 text-xs font-semibold text-[#1687A8] dark:text-[#2296B8]">
                    {currentHighlight.badge}
                  </span>
                </div>

                <div className="mt-6 space-y-3">
                  <div className="flex items-center justify-between rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface)] px-4 py-3.5 text-xs">
                    <span className="font-semibold text-[var(--mt-text)]">Estado del módulo</span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Operativo 24/7
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface)] px-4 py-3.5 text-xs">
                    <span className="font-semibold text-[var(--mt-text)]">Sincronización</span>
                    <span className="text-[var(--mt-text-muted)]">Base de datos en tiempo real</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--mt-border)] bg-[var(--mt-surface-alt)] px-4 py-2">
              {HIGHLIGHTS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveHighlight(idx)}
                  aria-label={`Ver destacado ${item.eyebrow}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === activeHighlight
                      ? 'w-7 bg-[#123B50] dark:bg-[#2296B8]'
                      : 'w-2 bg-[var(--mt-border-strong)] hover:bg-[#1687A8]/60'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => setAutoPlay((p) => !p)}
              aria-label={autoPlay ? 'Pausar presentación' : 'Reproducir presentación'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--mt-border)] bg-[var(--mt-surface-alt)] text-[var(--mt-text)] hover:bg-[#E8F3F5] dark:hover:bg-[#1687A8]/20"
            >
              {autoPlay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </section>

      {/* SECCIÓN 3: Un vistazo por dentro (ancho completo) */}
      <section id="mt-closer-look" className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-10 lg:px-16">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1687A8] dark:text-[#2296B8]">
            Un vistazo por dentro
          </p>
          <h2 className="mt-1 font-heading text-2xl font-bold text-[#123B50] dark:text-[#F1F5F8] sm:text-3xl">
            Diseñado para cada rol dentro de tu clínica.
          </h2>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            {CLOSER_LOOK_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              const selected = idx === activeLook;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveLook(idx)}
                  className={`flex w-full items-start gap-4 rounded-2xl border p-5 text-left transition-all ${
                    selected
                      ? 'border-[#1687A8] bg-[var(--mt-surface)] shadow-card'
                      : 'border-[var(--mt-border)] bg-[var(--mt-surface)]/70 hover:bg-[var(--mt-surface)]'
                  }`}
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      selected
                        ? 'bg-[#123B50] text-white dark:bg-[#2296B8] dark:text-[#0B1620]'
                        : 'bg-[#E8F3F5] text-[#1687A8] dark:bg-[#1687A8]/15 dark:text-[#2296B8]'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-heading text-sm font-bold text-[var(--mt-text)]">
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--mt-text-muted)] line-clamp-2">
                      {item.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="card-surface p-6 sm:p-8 lg:col-span-7">
            <h3 className="font-heading text-xl font-bold text-[var(--mt-text)]">
              {currentLook.title}
            </h3>
            <p className="mt-2 text-sm text-[var(--mt-text-muted)] leading-relaxed">
              {currentLook.description}
            </p>

            <ul className="mt-5 space-y-2.5">
              {currentLook.bullets.map((b) => (
                <li key={b} className="flex items-start gap-2.5 text-sm text-[var(--mt-text)]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1687A8] dark:text-[#2296B8]" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 rounded-2xl border border-[var(--mt-border)] bg-[var(--mt-surface-alt)] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--mt-text-muted)]">
                  {currentLook.previewHeader}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                  <Clock className="h-3 w-3" />
                  {currentLook.previewStatus}
                </span>
              </div>
              <p className="mt-2 font-heading text-sm font-bold text-[#123B50] dark:text-[#F1F5F8]">
                {currentLook.previewTitle}
              </p>
              <p className="mt-0.5 text-xs text-[var(--mt-text-muted)]">
                {currentLook.previewMeta}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECCIÓN 4: Recomendar MediTurno (compacta y de ancho completo) */}
      <section id="mt-recomendar" className="mx-auto w-full max-w-[1440px] px-5 py-4 sm:px-10 lg:px-16">
        <div className="rounded-3xl border border-[#1687A8]/25 bg-[#E8F3F5]/75 p-6 sm:p-8 dark:border-[#2296B8]/25 dark:bg-[#132330]">
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--mt-border)] bg-[var(--mt-surface)] px-3 py-1 text-xs font-semibold text-[#123B50] dark:text-[#2296B8]">
                <Share2 className="h-3.5 w-3.5 text-[#1687A8]" />
                Recomienda MediTurno
              </span>
              <h2 className="mt-3 font-heading text-xl font-bold text-[#123B50] dark:text-[#F1F5F8] sm:text-2xl">
                ¿Te gustó evitar filas? Comparte MediTurno con tu familia o amigos
              </h2>
              <p className="mt-1.5 text-sm text-[#5B6E7D] dark:text-[#94A8B8]">
                Envía el enlace directo del portal para que agenden su consulta médica en segundos.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--mt-border-strong)] bg-[var(--mt-surface)] px-5 py-3 text-xs sm:text-sm font-semibold text-[var(--mt-text)] hover:border-[#1687A8] transition-colors"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" />
                    ¡Enlace copiado!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-[#1687A8]" />
                    Copiar enlace
                  </>
                )}
              </button>

              <a
                href={whatsappShareHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp px-5 py-3 text-xs sm:text-sm"
              >
                <MessageCircle className="h-4 w-4" />
                Recomendar por WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* SECCIÓN 5: CTA Final inferior */}
      <section className="mx-auto w-full max-w-[1440px] px-5 pb-16 pt-6 sm:px-10 lg:px-16">
        <div className="rounded-3xl border border-[#1687A8]/25 bg-[#123B50] px-6 py-12 text-center text-white shadow-elevated sm:px-12 dark:bg-[#102838]">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#9AD9EC]">
            Acceso inmediato
          </p>
          <h2 className="mt-2 font-heading text-2xl font-extrabold sm:text-4xl">
            ¿Listo para gestionar tus citas en MediTurno?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base text-white/80">
            Ingresa con tu cuenta de paciente, profesional o administrador, o crea tu cuenta nueva
            en menos de un minuto.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleEnter}
              className="group inline-flex w-full sm:w-auto min-w-[260px] items-center justify-center gap-3 rounded-xl bg-[#1687A8] hover:bg-[#1E9BC0] px-8 py-4 text-base font-heading font-bold text-white shadow-card transition-all active:scale-[0.98]"
            >
              <span>Ingresar al sistema</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>

            <Link
              to="/registro"
              onClick={() => {
                try {
                  sessionStorage.setItem('mediturno_welcome_dismissed', 'true');
                } catch {
                  // ignorar
                }
              }}
              className="inline-flex w-full sm:w-auto items-center justify-center rounded-xl border border-white/25 bg-white/10 hover:bg-white/15 px-6 py-4 text-sm font-semibold text-white transition-colors"
            >
              Crear cuenta de paciente
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
