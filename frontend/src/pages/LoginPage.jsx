import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ChevronDown,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Shield,
  ShieldAlert,
  Stethoscope,
  User,
} from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { WelcomeOverlay } from '../components/auth/WelcomeOverlay';
import { useAuth } from '../context/AuthContext';
import { useMediTurno } from '../context/MediTurnoContext';
import { useTheme } from '../context/ThemeContext';

const WELCOME_SESSION_KEY = 'mediturno_welcome_dismissed';

const PROFILES = [
  {
    id: 'paciente',
    name: 'Paciente',
    roleKey: 'paciente',
    icon: User,
    badge: 'Portal personal',
    description: 'Consulta, reserva y gestiona tus citas médicas en línea.',
    demoEmail: 'carlos.mendoza@email.com',
    demoPass: 'paciente123',
  },
  {
    id: 'profesional',
    name: 'Profesional de salud',
    roleKey: 'profesional',
    icon: Stethoscope,
    badge: 'Agenda clínica',
    description: 'Consulta tu agenda diaria, pacientes citados y registro de atención.',
    demoEmail: 'dr.ramirez@mediturno.com',
    demoPass: 'medico123',
  },
  {
    id: 'administrador',
    name: 'Administrador',
    roleKey: 'admin',
    icon: Shield,
    badge: 'Gestión integral',
    description: 'Administra profesionales, especialidades, pacientes y reportes.',
    demoEmail: 'admin@mediturno.com',
    demoPass: 'admin123',
  },
];

const ROLE_DEFAULT_ROUTES = {
  paciente: '/paciente/citas',
  profesional: '/medico/agenda',
  medico: '/medico/agenda',
  administrador: '/admin/dashboard',
};

export function LoginPage() {
  const { login, loginDemo } = useAuth();
  const { showToast } = useMediTurno();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = searchParams.get('returnTo');

  const emailInputRef = useRef(null);

  const [showWelcome, setShowWelcome] = useState(() => {
    try {
      return sessionStorage.getItem(WELCOME_SESSION_KEY) !== 'true';
    } catch {
      return false;
    }
  });

  const [selectedProfile, setSelectedProfile] = useState('paciente');
  const [form, setForm] = useState({
    correo: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);
  const [showDemoEnv, setShowDemoEnv] = useState(false);

  const activeProfileData = PROFILES.find((p) => p.id === selectedProfile) || PROFILES[0];

  // Countdown timer para bloqueo temporal por fuerza bruta
  useEffect(() => {
    if (lockoutSeconds <= 0) return undefined;
    const interval = setInterval(() => {
      setLockoutSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [lockoutSeconds]);

  const handleWelcomeComplete = () => {
    try {
      sessionStorage.setItem(WELCOME_SESSION_KEY, 'true');
    } catch {
      // Ignorar si sessionStorage está restringido
    }
    setShowWelcome(false);
    // Transferir foco al primer campo del formulario tras la transición
    requestAnimationFrame(() => {
      emailInputRef.current?.focus();
    });
  };

  const handleProfileChange = (profileId) => {
    setSelectedProfile(profileId);
    setErrors({});
  };

  const validateField = (name, value) => {
    if (name === 'correo') {
      if (!value.trim()) return 'El correo electrónico es obligatorio.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
        return 'Ingresa un correo electrónico válido.';
      }
    }
    if (name === 'password') {
      if (!value) return 'La contraseña es requerida.';
      if (value.length < 6) return 'Debe tener al menos 6 caracteres.';
    }
    return '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name] || errors.general) {
      setErrors((prev) => ({ ...prev, [name]: '', general: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || lockoutSeconds > 0 || showWelcome) return;

    const correoErr = validateField('correo', form.correo);
    const passErr = validateField('password', form.password);

    if (correoErr || passErr) {
      setErrors({ correo: correoErr, password: passErr });
      return;
    }

    setSubmitting(true);
    try {
      const result = await login({
        correo: form.correo,
        password: form.password,
        perfil: selectedProfile,
      });
      const loggedUser = result?.user;

      showToast({
        type: 'success',
        title: 'Sesión iniciada',
        message: `Bienvenido(a), ${loggedUser.nombre} ${loggedUser.apellido}.`,
      });

      const destino = ROLE_DEFAULT_ROUTES[loggedUser.rol] || '/';
      if (returnTo && loggedUser.rol === 'paciente') {
        navigate(returnTo, { replace: true });
      } else {
        navigate(destino, { replace: true });
      }
    } catch (err) {
      if (err.status === 429 || (err.message && err.message.includes('bloqueado temporalmente'))) {
        const match = err.message?.match(/(\d+)\s*segundos/);
        const secs = err.retryAfter || (match ? parseInt(match[1], 10) : 60);
        setLockoutSeconds(secs);
      }
      setErrors({ general: err.message || 'No fue posible iniciar sesión.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemo = async (profileId) => {
    if (submitting || lockoutSeconds > 0 || showWelcome) return;
    setSubmitting(true);
    try {
      const prof = PROFILES.find((p) => p.id === profileId);
      const demoUser = await loginDemo(prof?.roleKey || profileId);
      if (!demoUser) return;

      showToast({
        type: 'info',
        title: 'Sesión de demostración activa',
        message: `Ingresaste como ${demoUser.nombre} ${demoUser.apellido}.`,
      });

      const destino = ROLE_DEFAULT_ROUTES[demoUser.rol] || '/';
      navigate(destino, { replace: true });
    } catch (err) {
      setErrors({ general: err.message || 'Error al iniciar sesión de demostración.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-[100dvh] flex flex-col bg-[#F8FAFC] dark:bg-[#0B1220] text-[#0F172A] dark:text-[#F8FAFC] font-sans antialiased transition-colors duration-200">
      {/* Capa superior de bienvenida (ocupa 100dvh hasta pulsar "Ingresar al sistema") */}
      {showWelcome && (
        <WelcomeOverlay isDark={isDark} onEnterComplete={handleWelcomeComplete} />
      )}

      {/* Capa inferior: interfaz real de autenticación (inaccesible mientras la bienvenida esté activa) */}
      <div
        aria-hidden={showWelcome}
        inert={showWelcome ? '' : undefined}
        className={`flex min-h-[100dvh] flex-col transition-all duration-[780ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          showWelcome ? 'pointer-events-none select-none' : 'pointer-events-auto'
        }`}
      >
        {/* Barra superior sobria */}
        <header className="border-b border-[#E2E8F0] dark:border-white/10 bg-[#F8FAFC]/95 dark:bg-[#0B1220]/95 px-4 py-3 sm:px-6 lg:px-8 backdrop-blur-md sticky top-0 z-30 transition-colors">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
            <div className="flex items-center shrink-0">
              <Logo size="md" variant={isDark ? 'dark' : 'light'} />
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#475569] dark:text-[#94A3B8]">
                Atención médica digital
              </span>
              <ThemeToggle />
            </div>
          </div>
        </header>

        {/* Contenedor Principal en dos columnas (Marca izquierda + Acceso derecha) */}
        <main className="flex-1 flex items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
            {/* Columna Izquierda: Identidad MediTurno */}
            <div className="hidden lg:flex lg:col-span-5 flex-col items-center justify-center py-8">
              <Logo
                size="hero"
                stacked
                variant={isDark ? 'dark' : 'light'}
              />
            </div>

            {/* Columna Derecha: Tarjeta de Inicio de Sesión */}
            <div className="lg:col-span-7 w-full max-w-xl mx-auto lg:mx-0 lg:ml-auto bg-[#FFFFFF] dark:bg-[#131E2E] rounded-2xl border border-[#E2E8F0] dark:border-white/10 overflow-hidden transition-colors shadow-sm dark:shadow-none">
              {/* Encabezado del Formulario */}
              <div className="bg-[#123B50] dark:bg-[#172C3E] px-6 sm:px-8 py-6 text-white transition-colors border-b border-transparent dark:border-[var(--mt-border)]">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-heading font-bold tracking-[-0.025em] text-white">
                      Bienvenido a MediTurno
                    </h1>
                    <p className="mt-1 text-xs sm:text-sm text-white/80 font-normal">
                      Ingresa tus credenciales para acceder a tu panel de atención.
                    </p>
                  </div>
                  <div className="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10">
                    <Shield className="h-5 w-5 text-[#7DD3E8]" />
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                {/* Selector de perfil */}
                <div>
                  <label className="block text-xs font-medium text-[var(--mt-text-muted)] mb-2.5">
                    Selecciona cómo deseas ingresar
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {PROFILES.map((p) => {
                      const Icon = p.icon;
                      const isSelected = selectedProfile === p.id;

                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handleProfileChange(p.id)}
                          className={`relative flex flex-col items-center justify-center p-3.5 rounded-xl border transition-all duration-150 text-center focus:outline-none focus:ring-2 focus:ring-[#1687A8] ${
                            isSelected
                              ? 'border-[#1687A8] bg-[#1687A8] text-white dark:border-[#2296B8] dark:bg-[#2296B8] dark:text-[#0B1620]'
                              : 'border-[var(--mt-border)] bg-[var(--mt-surface-alt)] text-[var(--mt-text)] hover:border-[#1687A8]/50'
                          }`}
                        >
                          <div
                            className={`flex h-8 w-8 items-center justify-center rounded-lg mb-2 transition-colors ${
                              isSelected
                                ? 'bg-white/20 text-white dark:bg-[#0B1620]/15 dark:text-[#0B1620]'
                                : 'bg-[var(--mt-surface)] text-[#1687A8] dark:text-[#2296B8]'
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <span className="text-xs font-semibold leading-tight">{p.name}</span>
                          <span
                            className={`text-[11px] mt-0.5 leading-tight ${
                              isSelected
                                ? 'text-white/90 dark:text-[#0B1620]/80'
                                : 'text-[var(--mt-text-muted)]'
                            }`}
                          >
                            {p.badge}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8] px-1">
                    <span className="font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                      {activeProfileData.name}:
                    </span>{' '}
                    {activeProfileData.description}
                  </p>
                </div>

                {/* Alerta de bloqueo temporal */}
                {lockoutSeconds > 0 && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-500/40 bg-red-50 dark:bg-red-950/30 p-4 text-[#0F172A] dark:text-red-200 space-y-2 animate-fade-in-up"
                  >
                    <div className="flex items-center gap-2 font-medium text-sm text-red-800 dark:text-red-400">
                      <ShieldAlert className="h-5 w-5 text-red-600 shrink-0" />
                      <span>Acceso bloqueado temporalmente</span>
                    </div>
                    <p className="text-xs text-red-700 dark:text-red-300 leading-relaxed">
                      Se detectaron demasiados intentos fallidos consecutivos. Por seguridad, espera antes de intentarlo de nuevo.
                    </p>
                    <div className="pt-1 flex items-center gap-2 text-xs text-red-900 dark:text-red-200">
                      <span>Disponible nuevamente en:</span>
                      <span className="font-mono text-sm px-2.5 py-0.5 rounded-md bg-[#0B1220] text-[#38BDF8] tabular-nums">
                        {lockoutSeconds}s
                      </span>
                    </div>
                  </div>
                )}

                {/* Formulario de acceso */}
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div>
                    <label
                      htmlFor="correo"
                      className="block text-xs font-medium text-[#0F172A] dark:text-[#F8FAFC] mb-1.5"
                    >
                      Correo electrónico
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#475569] dark:text-[#94A3B8]" />
                      <input
                        ref={emailInputRef}
                        id="correo"
                        name="correo"
                        type="email"
                        autoComplete="email"
                        disabled={lockoutSeconds > 0}
                        value={form.correo}
                        onChange={handleChange}
                        placeholder="nombre@correo.com"
                        className={`${
                          errors.correo ? 'input-field-error' : 'input-field'
                        } pl-10 text-sm`}
                      />
                    </div>
                    {errors.correo && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400 animate-fade-in-up">
                        {errors.correo}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="password"
                        className="block text-xs font-medium text-[#0F172A] dark:text-[#F8FAFC]"
                      >
                        Contraseña
                      </label>
                      <Link
                        to="/recuperar-password"
                        className="text-xs font-medium text-[#0284C7] dark:text-[#38BDF8] hover:underline focus:outline-none focus:ring-2 focus:ring-[#38BDF8] rounded"
                      >
                        ¿Olvidaste tu contraseña?
                      </Link>
                    </div>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--mt-text-muted)]" />
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        disabled={lockoutSeconds > 0}
                        value={form.password}
                        onChange={handleChange}
                        placeholder="Ingresa tu contraseña"
                        className={`${
                          errors.password ? 'input-field-error' : 'input-field'
                        } pl-10 pr-10 text-sm`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-2.5 top-2 rounded-lg p-1 text-[var(--mt-text-muted)] hover:text-[var(--mt-text)] hover:bg-[var(--mt-surface-alt)] transition-colors"
                        aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                        title={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400 animate-fade-in-up">
                        {errors.password}
                      </p>
                    )}
                  </div>

                  {errors.general && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-3.5 text-xs text-red-800 dark:text-red-300 flex items-start gap-2 animate-fade-in-up"
                    >
                      <AlertTriangle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                      <span>{errors.general}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || lockoutSeconds > 0}
                    className="btn-primary w-full py-3.5 text-sm active:scale-[0.99] transition-all"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Verificando credenciales...
                      </>
                    ) : (
                      <>
                        <KeyRound className="h-4 w-4" />
                        Iniciar sesión
                      </>
                    )}
                  </button>
                </form>

                {/* Registro de pacientes */}
                <div className="text-center pt-3 border-t border-[#E2E8F0] dark:border-white/10 text-xs text-[#475569] dark:text-[#94A3B8]">
                  ¿Eres paciente nuevo?{' '}
                  <Link
                    to="/registro"
                    className="font-medium text-[#0284C7] dark:text-[#38BDF8] underline hover:text-[#0369A1]"
                  >
                    Crea tu cuenta aquí
                  </Link>
                </div>

                {/* Entorno de demostración académica claramente diferenciado y colapsado */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setShowDemoEnv((prev) => !prev)}
                    aria-expanded={showDemoEnv}
                    className="mx-auto flex items-center gap-1.5 text-[11px] font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] transition-colors"
                  >
                    <span>Entorno de demostración</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        showDemoEnv ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {showDemoEnv && (
                    <div className="mt-3 rounded-xl border border-dashed border-[#E2E8F0] dark:border-white/15 bg-[#F8FAFC] dark:bg-[#0B1220]/60 p-3 space-y-2.5 animate-fade-in-up">
                      <p className="text-[11px] text-center text-[#475569] dark:text-[#94A3B8]">
                        Accesos de prueba para evaluación académica
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {PROFILES.map((p) => {
                          const Icon = p.icon;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              disabled={submitting || lockoutSeconds > 0}
                              onClick={() => handleQuickDemo(p.id)}
                              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] dark:border-white/10 bg-[#FFFFFF] dark:bg-[#1B293B] px-3 py-2 text-xs font-medium text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#0284C7] dark:hover:border-[#38BDF8] transition-colors"
                            >
                              <Icon className="h-3.5 w-3.5 text-[#0284C7] dark:text-[#38BDF8]" />
                              <span className="truncate">{p.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Pie institucional */}
        <footer className="border-t border-[#E2E8F0] dark:border-white/10 py-4 text-center text-xs text-[#475569] dark:text-[#94A3B8] transition-colors">
          MediTurno · Plataforma de Gestión de Citas Médicas
        </footer>
      </div>
    </div>
  );
}
