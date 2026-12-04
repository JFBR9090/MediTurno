import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Baby,
  BarChart3,
  Bone,
  CalendarCheck2,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  HeartPulse,
  Lock,
  MapPin,
  MessageCircle,
  Share2,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserCheck,
  Users,
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { ThemeToggle } from '../common/ThemeToggle';

const DEMO_BOOKING_OPTIONS = [
  {
    id: 'cardio',
    especialidad: 'Cardiología',
    icon: HeartPulse,
    medico: 'Dr. Alejandro Martínez',
    consultorio: 'Consultorio 302 · Piso 3',
    slots: ['08:30 AM', '09:30 AM', '11:00 AM', '02:30 PM'],
  },
  {
    id: 'pediatria',
    especialidad: 'Pediatría',
    icon: Baby,
    medico: 'Dr. Mateo Valencia',
    consultorio: 'Consultorio 205 · Ala Pediátrica',
    slots: ['08:00 AM', '10:00 AM', '03:00 PM', '04:00 PM'],
  },
  {
    id: 'general',
    especialidad: 'Medicina General',
    icon: Stethoscope,
    medico: 'Dr. Roberto Ramírez',
    consultorio: 'Consultorio 101 · Piso 1',
    slots: ['09:00 AM', '10:30 AM', '02:00 PM', '03:30 PM'],
  },
];

const JOURNEY_STEPS = [
  {
    step: '01',
    title: 'Elige tu especialidad',
    desc: 'Cardiología, Pediatría, Medicina General, Oftalmología, Ortopedia y más.',
  },
  {
    step: '02',
    title: 'Escoge tu profesional',
    desc: 'Consulta los médicos activos, su consultorio y la duración de la cita.',
  },
  {
    step: '03',
    title: 'Fecha y cupo en vivo',
    desc: 'Solo ves días y horas realmente disponibles, sin choques ni llamadas.',
  },
  {
    step: '04',
    title: 'Comprobante al instante',
    desc: 'Código de reserva único, recordatorio en tu panel y acceso a WhatsApp.',
  },
];

const ESPECIALIDADES_SHOWCASE = [
  { nombre: 'Medicina General', icon: Stethoscope },
  { nombre: 'Cardiología', icon: HeartPulse },
  { nombre: 'Pediatría', icon: Baby },
  { nombre: 'Ortopedia', icon: Bone },
  { nombre: 'Oftalmología', icon: Eye },
  { nombre: 'Ginecología', icon: Activity },
];

const ROLES_PREVIEW = [
  {
    id: 'paciente',
    label: 'Paciente',
    icon: Users,
    headline: 'Tu próxima cita siempre a la vista',
    summary:
      'Olvídate de esperar al teléfono. Agenda desde tu celular o PC, recibe tu comprobante al instante y reprograma con un clic si surge un imprevisto.',
    items: [
      { label: 'Reserva guiada', value: 'En 4 pasos y menos de 1 minuto' },
      { label: 'Autonomía total', value: 'Reprograma o cancela (hasta 2h antes)' },
      { label: 'Historial médico', value: 'Todas tus citas y códigos guardados' },
    ],
  },
  {
    id: 'medico',
    label: 'Profesional',
    icon: Stethoscope,
    headline: 'Agenda ordenada sin pacientes duplicados',
    summary:
      'Visualiza tu jornada por Día, Semana o Mes, revisa el motivo de consulta de cada paciente y registra atenciones en segundos.',
    items: [
      { label: 'Vistas flexibles', value: 'Día, Semana y Mes en un clic' },
      { label: 'Cero solapes', value: 'Bloqueo transaccional automático' },
      { label: 'Detalle clínico', value: 'Panel lateral con datos del paciente' },
    ],
  },
  {
    id: 'admin',
    label: 'Administrador',
    icon: BarChart3,
    headline: 'Control operativo y métricas reales',
    summary:
      'Supervisa citas por día y especialidad, administra médicos y pacientes, configura horarios y revisa el calendario global de todos los doctores.',
    items: [
      { label: 'Calendario global', value: 'Todos los doctores, horas y pacientes' },
      { label: 'Analítica en vivo', value: 'Franjas pico y demanda real' },
      { label: 'Reportes CSV', value: 'Exportación filtrada en segundos' },
    ],
  },
];

/**
 * Portada de bienvenida tipo showcase interactivo de MediTurno.
 * Diseño asimétrico con Bento Grid, vista previa interactiva de reserva,
 * módulo de recomendación para pacientes y fondo sólido limpio fiel a la colorimetría.
 */
export function WelcomeOverlay({ isDark, onEnterComplete }) {
  const [transitioning, setTransitioning] = useState(false);
  const [demoSpecIdx, setDemoSpecIdx] = useState(0);
  const [demoSlotIdx, setDemoSlotIdx] = useState(0);
  const [activeJourney, setActiveJourney] = useState(0);
  const [activeRole, setActiveRole] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (!transitioning) return undefined;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const duration = prefersReduced ? 40 : 700;
    const timer = setTimeout(() => onEnterComplete(), duration);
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

  const handleCopyShareLink = async () => {
    const url = typeof window !== 'undefined' ? window.location.origin : 'https://mediturno-lkt7.onrender.com';
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2600);
    } catch {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2600);
    }
  };

  const shareUrl =
    typeof window !== 'undefined' ? window.location.origin : 'https://mediturno-lkt7.onrender.com';
  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(
    `Te recomiendo MediTurno para pedir tus citas médicas en línea sin hacer filas ni llamadas. Entra aquí: ${shareUrl}`
  )}`;

  const selectedDemo = DEMO_BOOKING_OPTIONS[demoSpecIdx];
  const selectedDemoSlot = selectedDemo.slots[demoSlotIdx] || selectedDemo.slots[0];
  const currentRole = ROLES_PREVIEW[activeRole];

  return (
    <div
      role="region"
      aria-label="Bienvenida a MediTurno"
      className={`fixed inset-0 z-50 h-[100dvh] w-full overflow-y-auto overflow-x-hidden scroll-smooth transition-opacity duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        transitioning ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Fondo sólido limpio fiel a la colorimetría MediTurno */}
      <div aria-hidden="true" className="fixed inset-0 -z-10 bg-[#F7F9FA] dark:bg-[#0B1620]" />

      {/* Acentos de luz ambientales muy sutiles (sin transparencia detrás) */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -right-24 h-[480px] w-[480px] rounded-full bg-[#1687A8]/12 dark:bg-[#2296B8]/12 blur-3xl" />
        <div className="absolute top-1/2 -left-36 h-[420px] w-[420px] rounded-full bg-[#123B50]/8 dark:bg-[#1687A8]/10 blur-3xl" />
      </div>

      {/* Barra superior sticky */}
      <header className="sticky top-0 z-30 border-b border-[var(--mt-border)] bg-[var(--mt-surface)]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-8">
          <Logo size="sm" variant={isDark ? 'dark' : 'light'} />

          <nav className="hidden md:flex items-center gap-1 rounded-full border border-[var(--mt-border)] bg-[var(--mt-surface-alt)] px-2 py-1">
            {[
              { id: 'mt-bento', label: 'Por qué MediTurno' },
              { id: 'mt-perfiles', label: 'Módulos' },
              { id: 'mt-recomendar', label: 'Recomendar' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="rounded-full px-3.5 py-1 text-xs font-semibold text-[var(--mt-text-muted)] hover:bg-[var(--mt-surface)] hover:text-[var(--mt-text)] transition-colors"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <ThemeToggle />
            <Link
              to="/registro"
              onClick={() => {
                try {
                  sessionStorage.setItem('mediturno_welcome_dismissed', 'true');
                } catch {
                  // ignorar
                }
              }}
              className="hidden sm:inline-flex items-center rounded-xl border border-[var(--mt-border-strong)] bg-[var(--mt-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--mt-text)] hover:bg-[var(--mt-surface-alt)] transition-colors"
            >
              Crear cuenta
            </Link>
            <button
              type="button"
              onClick={handleEnter}
              className="inline-flex items-center gap-2 rounded-xl bg-[#123B50] hover:bg-[#1687A8] dark:bg-[#2296B8] dark:hover:bg-[#2CA9CD] px-4 py-2 text-xs sm:text-sm font-heading font-semibold text-white dark:text-[#0B1620] shadow-subtle transition-all"
            >
              <span>Ingresar</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* SECCIÓN 1: Hero Asimétrico con Mockup Interactivo en vivo */}
      <section className="mx-auto max-w-6xl px-5 pb-14 pt-10 sm:px-8 lg:pt-14">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Columna izquierda: propuesta de valor clara para pacientes nuevos */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#1687A8]/25 bg-[#E8F3F5] px-3.5 py-1 text-xs font-semibold text-[#123B50] dark:border-[#2296B8]/30 dark:bg-[#1687A8]/15 dark:text-[#2296B8]">
              <Sparkles className="h-3.5 w-3.5" />
              Agenda tu cita médica en menos de 60 segundos
            </div>

            <div className="mt-5">
              <Logo size="lg" showSlogan={false} variant={isDark ? 'dark' : 'light'} />
            </div>

            <h1 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-[#123B50] dark:text-[#F1F5F8] sm:text-5xl leading-[1.08]">
              Deja atrás las filas.{' '}
              <span className="text-[#1687A8] dark:text-[#2296B8]">
                Tu cita médica, al instante.
              </span>
            </h1>

            <p className="mt-4 text-base text-[#5B6E7D] dark:text-[#94A8B8] sm:text-lg leading-relaxed">
              Consulta médicos disponibles en tiempo real, escoge el horario que mejor se adapte a
              tu día y recibe confirmación inmediata. Pensado para que cualquier paciente agende sin
              estrés y lo recomiende a su familia.
            </p>

            {/* Acciones principales */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={handleEnter}
                className="group inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#123B50] hover:bg-[#1687A8] dark:bg-[#2296B8] dark:hover:bg-[#2CA9CD] px-6 py-3.5 text-sm sm:text-base font-heading font-semibold text-white dark:text-[#0B1620] shadow-card transition-all active:scale-[0.98]"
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
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--mt-border-strong)] bg-[var(--mt-surface)] px-6 py-3.5 text-sm font-semibold text-[var(--mt-text)] hover:border-[#1687A8] hover:bg-[#E8F3F5]/50 dark:hover:bg-[#1687A8]/10 transition-colors"
              >
                Soy paciente nuevo · Registrarme
              </Link>
            </div>

            {/* Indicadores de confianza compactos */}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--mt-text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Sin filas ni llamadas
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Horarios reales 24/7
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Datos protegidos (Ley 1581)
              </span>
            </div>
          </div>

          {/* Columna derecha: Simulador visual interactivo ("Pruébalo aquí") */}
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl border border-[var(--mt-border)] bg-[var(--mt-surface)] p-5 shadow-elevated sm:p-6">
              {/* Cabecera del mockup */}
              <div className="flex items-center justify-between border-b border-[var(--mt-border)] pb-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1687A8] dark:text-[#2296B8]">
                    Vista previa interactiva
                  </span>
                  <h2 className="font-heading text-base font-bold text-[var(--mt-text)]">
                    Así reservas tu cita en MediTurno
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                  En vivo
                </span>
              </div>

              {/* 1. Selector interactivo de especialidad */}
              <div className="mt-4">
                <p className="mb-2 text-xs font-semibold text-[var(--mt-text-muted)]">
                  1. Toca una especialidad para probar:
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {DEMO_BOOKING_OPTIONS.map((opt, idx) => {
                    const Icon = opt.icon;
                    const active = idx === demoSpecIdx;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setDemoSpecIdx(idx);
                          setDemoSlotIdx(0);
                        }}
                        className={`flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-center transition-all ${
                          active
                            ? 'border-[#1687A8] bg-[#E8F3F5]/75 text-[#123B50] shadow-sm dark:bg-[#1687A8]/20 dark:text-[#F1F5F8]'
                            : 'border-[var(--mt-border)] bg-[var(--mt-surface-alt)] text-[var(--mt-text-muted)] hover:border-[#1687A8]/50'
                        }`}
                      >
                        <Icon className="h-4 w-4 text-[#1687A8] dark:text-[#2296B8]" />
                        <span className="text-[11px] font-semibold leading-tight">
                          {opt.especialidad}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Tarjeta del médico asignado + horarios */}
              <div className="mt-4 rounded-2xl border border-[var(--mt-border)] bg-[var(--mt-surface-alt)] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#123B50] font-heading text-xs font-bold text-white dark:bg-[#2296B8] dark:text-[#0B1620]">
                      MD
                    </div>
                    <div>
                      <p className="font-heading text-sm font-bold text-[var(--mt-text)]">
                        {selectedDemo.medico}
                      </p>
                      <p className="inline-flex items-center gap-1 text-xs text-[var(--mt-text-muted)]">
                        <MapPin className="h-3 w-3 text-[#1687A8]" />
                        {selectedDemo.consultorio}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-md bg-[var(--mt-surface)] px-2 py-0.5 text-[11px] font-semibold text-[#1687A8] border border-[var(--mt-border)]">
                    {selectedDemo.especialidad}
                  </span>
                </div>

                <p className="mt-4 mb-2 text-xs font-semibold text-[var(--mt-text-muted)]">
                  2. Escoge un cupo disponible:
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {selectedDemo.slots.map((slot, idx) => {
                    const active = idx === demoSlotIdx;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setDemoSlotIdx(idx)}
                        className={`rounded-lg border px-2 py-2 text-xs font-semibold transition-all ${
                          active
                            ? 'border-[#123B50] bg-[#123B50] text-white shadow-sm dark:border-[#2296B8] dark:bg-[#2296B8] dark:text-[#0B1620]'
                            : 'border-[var(--mt-border)] bg-[var(--mt-surface)] text-[var(--mt-text)] hover:border-[#1687A8]'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Comprobante instantáneo resultante */}
              <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-[#1687A8]/30 bg-[#E8F3F5]/60 p-4 sm:flex-row sm:items-center sm:justify-between dark:bg-[#1687A8]/12">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                    <CalendarCheck2 className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#123B50] dark:text-[#F1F5F8]">
                      Listo para confirmar · {selectedDemoSlot}
                    </p>
                    <p className="text-[11px] text-[var(--mt-text-muted)]">
                      {selectedDemo.especialidad} con {selectedDemo.medico}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleEnter}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#1687A8] hover:bg-[#123B50] px-4 py-2 text-xs font-semibold text-white transition-colors"
                >
                  Agendar real
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECCIÓN 2: Bento Grid Asimétrico (Reemplaza lo lineal por bloques visuales ricos) */}
      <section id="mt-bento" className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1687A8] dark:text-[#2296B8]">
              Experiencia pensada para ti
            </p>
            <h2 className="mt-1 font-heading text-2xl font-bold text-[#123B50] dark:text-[#F1F5F8] sm:text-3xl">
              Todo lo que hace única a la atención en MediTurno.
            </h2>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          {/* Bento Grande (7 cols): Viaje guiado interactivo */}
          <div className="card-surface flex flex-col justify-between p-6 lg:col-span-7">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#E8F3F5] px-3 py-1 text-xs font-semibold text-[#123B50] dark:bg-[#1687A8]/20 dark:text-[#2296B8]">
                  Flujo paso a paso
                </span>
                <span className="text-xs font-medium text-[var(--mt-text-muted)]">
                  Sin confusiones
                </span>
              </div>
              <h3 className="mt-4 font-heading text-xl font-bold text-[var(--mt-text)]">
                De buscar especialista a tener tu cita confirmada en 4 clics
              </h3>
              <p className="mt-1.5 text-sm text-[var(--mt-text-muted)]">
                Haz clic en cada paso para ver cómo te acompañamos desde el primer momento:
              </p>

              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {JOURNEY_STEPS.map((item, idx) => {
                  const selected = idx === activeJourney;
                  return (
                    <button
                      key={item.step}
                      type="button"
                      onClick={() => setActiveJourney(idx)}
                      className={`rounded-xl border p-3.5 text-left transition-all ${
                        selected
                          ? 'border-[#1687A8] bg-[#E8F3F5]/65 dark:bg-[#1687A8]/15'
                          : 'border-[var(--mt-border)] bg-[var(--mt-surface-alt)] hover:border-[#1687A8]/50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-md text-[11px] font-bold ${
                            selected
                              ? 'bg-[#123B50] text-white dark:bg-[#2296B8] dark:text-[#0B1620]'
                              : 'bg-[var(--mt-surface)] text-[var(--mt-text-muted)]'
                          }`}
                        >
                          {item.step}
                        </span>
                        <span className="font-heading text-xs font-bold text-[var(--mt-text)]">
                          {item.title}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-[var(--mt-text-muted)] leading-relaxed">
                        {item.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bento Alto (5 cols): Disponibilidad real y cero cruces */}
          <div className="card-surface flex flex-col justify-between p-6 lg:col-span-5">
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#123B50] text-white dark:bg-[#2296B8] dark:text-[#0B1620]">
                <CalendarDays className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-heading text-xl font-bold text-[var(--mt-text)]">
                Cupos reales, cero cruces de horario
              </h3>
              <p className="mt-2 text-sm text-[var(--mt-text-muted)] leading-relaxed">
                Cada vez que eliges una fecha, MediTurno consulta los horarios del médico y protege
                tu turno para que nadie más pueda tomar la misma hora.
              </p>
            </div>

            {/* Mini calendario decorativo real */}
            <div className="mt-5 rounded-2xl border border-[var(--mt-border)] bg-[var(--mt-surface-alt)] p-4">
              <div className="mb-2.5 flex items-center justify-between text-xs font-semibold text-[var(--mt-text)]">
                <span>Disponibilidad de agenda</span>
                <span className="text-[#1687A8]">Actualizada al segundo</span>
              </div>
              <div className="grid grid-cols-5 gap-2 text-center text-xs">
                {[
                  { dia: 'Lun', cupos: '6 cupos', ok: true },
                  { dia: 'Mar', cupos: '4 cupos', ok: true },
                  { dia: 'Mié', cupos: 'Lleno', ok: false },
                  { dia: 'Jue', cupos: '8 cupos', ok: true },
                  { dia: 'Vie', cupos: '5 cupos', ok: true },
                ].map((d) => (
                  <div
                    key={d.dia}
                    className={`rounded-xl border p-2 ${
                      d.ok
                        ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800 dark:border-emerald-900/40 dark:bg-emerald-950/30 dark:text-emerald-300'
                        : 'border-[var(--mt-border)] bg-[var(--mt-surface)] text-[var(--mt-text-muted)] opacity-60'
                    }`}
                  >
                    <p className="font-bold">{d.dia}</p>
                    <p className="mt-0.5 text-[10px]">{d.cupos}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Fila inferior del Bento: 3 tarjetas de 4 columnas */}
          <div className="card-surface p-5 lg:col-span-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F3F5] text-[#1687A8] dark:bg-[#1687A8]/15 dark:text-[#2296B8]">
              <Clock className="h-5 w-5" />
            </div>
            <h3 className="mt-3.5 font-heading text-base font-bold text-[var(--mt-text)]">
              Cambia de hora si surge algo
            </h3>
            <p className="mt-1.5 text-xs text-[var(--mt-text-muted)] leading-relaxed">
              Reprograma o cancela directamente desde tu panel hasta 2 horas antes de la consulta,
              liberando el turno automáticamente para otro paciente.
            </p>
          </div>

          <div className="card-surface p-5 lg:col-span-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F3F5] text-[#1687A8] dark:bg-[#1687A8]/15 dark:text-[#2296B8]">
              <UserCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-3.5 font-heading text-base font-bold text-[var(--mt-text)]">
              Especialidades para toda la familia
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {ESPECIALIDADES_SHOWCASE.map((esp) => {
                const Icon = esp.icon;
                return (
                  <span
                    key={esp.nombre}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--mt-border)] bg-[var(--mt-surface-alt)] px-2 py-1 text-[11px] font-medium text-[var(--mt-text)]"
                  >
                    <Icon className="h-3 w-3 text-[#1687A8]" />
                    {esp.nombre}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="card-surface p-5 lg:col-span-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F3F5] text-[#1687A8] dark:bg-[#1687A8]/15 dark:text-[#2296B8]">
              <Lock className="h-5 w-5" />
            </div>
            <h3 className="mt-3.5 font-heading text-base font-bold text-[var(--mt-text)]">
              Acceso protegido y personalización
            </h3>
            <p className="mt-1.5 text-xs text-[var(--mt-text-muted)] leading-relaxed">
              Sesiones seguras por rol, recuperación rápida de contraseña, foto de perfil en tu
              cuenta y modo claro u oscuro según tu preferencia.
            </p>
          </div>
        </div>
      </section>

      {/* SECCIÓN 3: Un vistazo por perfil */}
      <section id="mt-perfiles" className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <div className="card-surface overflow-hidden p-6 sm:p-8">
          <div className="flex flex-col gap-4 border-b border-[var(--mt-border)] pb-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1687A8] dark:text-[#2296B8]">
                Una plataforma conectada
              </p>
              <h2 className="mt-1 font-heading text-2xl font-bold text-[var(--mt-text)]">
                Cada persona ve exactamente lo que necesita
              </h2>
            </div>

            <div className="inline-flex rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface-alt)] p-1 self-start">
              {ROLES_PREVIEW.map((role, idx) => {
                const Icon = role.icon;
                const active = idx === activeRole;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setActiveRole(idx)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
                      active
                        ? 'bg-[#123B50] text-white shadow-sm dark:bg-[#2296B8] dark:text-[#0B1620]'
                        : 'text-[var(--mt-text-muted)] hover:text-[var(--mt-text)]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {role.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 grid items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <h3 className="font-heading text-xl font-bold text-[var(--mt-text)]">
                {currentRole.headline}
              </h3>
              <p className="mt-2.5 text-sm text-[var(--mt-text-muted)] leading-relaxed">
                {currentRole.summary}
              </p>
              <div className="mt-5">
                <button type="button" onClick={handleEnter} className="btn-primary text-xs">
                  Entrar a probar este acceso
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid gap-3 lg:col-span-6">
              {currentRole.items.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-4 rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface-alt)] px-4 py-3.5"
                >
                  <span className="text-xs font-semibold text-[#1687A8] dark:text-[#2296B8]">
                    {item.label}
                  </span>
                  <span className="text-right text-xs font-semibold text-[var(--mt-text)]">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECCIÓN 4: Invita / Recomienda MediTurno a familiares o amigos */}
      <section id="mt-recomendar" className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
        <div className="rounded-3xl border border-[#1687A8]/25 bg-[#E8F3F5]/75 p-6 sm:p-8 dark:border-[#2296B8]/25 dark:bg-[#132330]">
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--mt-surface)] px-3 py-1 text-xs font-semibold text-[#123B50] dark:text-[#2296B8] border border-[var(--mt-border)]">
                <Share2 className="h-3.5 w-3.5 text-[#1687A8]" />
                Comparte con quien más quieres
              </span>
              <h2 className="mt-3 font-heading text-2xl font-bold text-[#123B50] dark:text-[#F1F5F8]">
                ¿Te gustó evitar filas? Recomienda MediTurno a tu familia o amigos
              </h2>
              <p className="mt-2 text-sm text-[#5B6E7D] dark:text-[#94A8B8] leading-relaxed">
                Comparte el enlace directo del portal para que cualquier persona cercana pueda crear
                su cuenta gratuita en segundos y agendar su consulta sin madrugar ni hacer llamadas.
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

      {/* SECCIÓN 5: CTA Final inferior para ingresar al sistema */}
      <section className="mx-auto max-w-6xl px-5 pb-16 pt-6 sm:px-8">
        <div className="rounded-3xl border border-[#1687A8]/25 bg-[#123B50] px-6 py-12 text-center text-white shadow-elevated sm:px-12 dark:bg-[#102838]">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold text-[#9AD9EC]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Tu salud no espera. Tu cita tampoco.
          </div>

          <h2 className="mt-4 font-heading text-2xl font-extrabold sm:text-4xl">
            ¿Listo para agendar o gestionar tus citas en MediTurno?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base text-white/80">
            Ingresa con tu cuenta de paciente, profesional de salud o administrador, o crea tu
            cuenta nueva de paciente en menos de un minuto.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleEnter}
              className="group inline-flex w-full sm:w-auto min-w-[240px] items-center justify-center gap-3 rounded-xl bg-[#1687A8] hover:bg-[#1E9BC0] px-8 py-4 text-base font-heading font-bold text-white shadow-card transition-all active:scale-[0.98]"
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
