import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  User,
} from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { useAuth } from '../context/AuthContext';
import { useMediTurno } from '../context/MediTurnoContext';
import { useTheme } from '../context/ThemeContext';

const PROFILES = [
  {
    id: 'paciente',
    name: 'Pacientes',
    roleKey: 'paciente',
    icon: User,
    badge: 'Portal Personal',
    description: 'Consulta, reserva y autogestión de citas médicas de pacientes.',
    activeClass: 'border-[#0284C7] bg-[#0284C7] text-[#FFFFFF]',
    iconActive: 'bg-[#38BDF8] text-[#0F172A]',
    demoEmail: 'carlos.mendoza@email.com',
    demoPass: 'paciente123',
    demoLabel: 'Carlos Mendoza',
  },
  {
    id: 'profesional',
    name: 'Profesionales',
    roleKey: 'profesional',
    icon: Stethoscope,
    badge: 'Agenda Clínica',
    description: 'Agenda médica diaria, pacientes citados y registro de atención.',
    activeClass: 'border-[#0284C7] bg-[#0284C7] text-[#FFFFFF]',
    iconActive: 'bg-[#38BDF8] text-[#0F172A]',
    demoEmail: 'dr.ramirez@mediturno.com',
    demoPass: 'medico123',
    demoLabel: 'Dr. Roberto Ramírez',
  },
  {
    id: 'administrador',
    name: 'Administrador',
    roleKey: 'admin',
    icon: Shield,
    badge: 'Gestión Integral',
    description: 'Supervisión global de profesionales, especialidades, pacientes y reportes.',
    activeClass: 'border-[#0284C7] bg-[#0284C7] text-[#FFFFFF]',
    iconActive: 'bg-[#38BDF8] text-[#0F172A]',
    demoEmail: 'admin@mediturno.com',
    demoPass: 'admin123',
    demoLabel: 'Administrador MediTurno',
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

  const [selectedProfile, setSelectedProfile] = useState('paciente');
  const [form, setForm] = useState({
    correo: PROFILES[0].demoEmail,
    password: PROFILES[0].demoPass,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  const activeProfileData = PROFILES.find((p) => p.id === selectedProfile) || PROFILES[0];

  // Countdown timer para bloqueo temporal por fuerza bruta
  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const interval = setInterval(() => {
      setLockoutSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [lockoutSeconds]);

  const handleProfileChange = (profileId) => {
    setSelectedProfile(profileId);
    setErrors({});
    const prof = PROFILES.find((p) => p.id === profileId);
    if (prof) {
      setForm({
        correo: prof.demoEmail,
        password: prof.demoPass,
      });
    }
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
    if (lockoutSeconds > 0) return;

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
        title: 'Acceso Seguro Concedido',
        message: `Bienvenido(a), ${loggedUser.nombre} ${loggedUser.apellido}.`,
      });

      const destino = ROLE_DEFAULT_ROUTES[loggedUser.rol] || '/';
      if (returnTo && loggedUser.rol === 'paciente') {
        navigate(returnTo, { replace: true });
      } else {
        navigate(destino, { replace: true });
      }
    } catch (err) {
      // Manejo de Rate Limiting (HTTP 429)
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
    if (lockoutSeconds > 0) return;
    try {
      const prof = PROFILES.find((p) => p.id === profileId);
      const demoUser = await loginDemo(prof?.roleKey || profileId);
      if (!demoUser) return;

      showToast({
        type: 'info',
        title: 'Sesión Segura Activada',
        message: `Ingreso con perfil ${demoUser.rol}: ${demoUser.nombre} ${demoUser.apellido}.`,
      });

      const destino = ROLE_DEFAULT_ROUTES[demoUser.rol] || '/';
      navigate(destino, { replace: true });
    } catch (err) {
      setErrors({ general: err.message || 'Error al iniciar sesión demo.' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F1F5F9] font-sans antialiased transition-colors duration-200">
      {/* Barra superior de navegación y auditoría Gatekeeper */}
      <header className="border-b border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC]/95 dark:bg-[#0B1120]/95 px-4 py-3.5 backdrop-blur-md sticky top-0 z-30 transition-colors">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo size="md" variant={isDark ? 'dark' : 'light'} />
          </div>
          <div className="flex items-center gap-3">
            <span className="badge-lime font-mono text-[11px]">
              <ShieldCheck className="h-3.5 w-3.5" />
              GATEKEEPER ACTIVO · ACCESO SEGURO
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Contenedor Principal del Gatekeeper con estética Seed */}
      <main className="flex-1 flex items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-xl bg-[#F8FAFC] dark:bg-[#1E293B] rounded-[32px] border border-[#E2E8F0] dark:border-[#334155] overflow-hidden transition-colors shadow-none">
          {/* Encabezado del Formulario (Dark Section con Forest Depths #0284C7) */}
          <div className="bg-[#0284C7] dark:bg-[#1E293B] px-6 sm:px-8 py-7 text-[#FFFFFF] transition-colors border-b dark:border-[#334155]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFFFF]/20 border border-[#FFFFFF]/30 px-3 py-0.5 text-[10px] font-mono font-medium uppercase text-[#FFFFFF] dark:bg-[#2DD4BF]/15 dark:border-transparent dark:text-[#2DD4BF]">
                  Seed Clinical Gatekeeper
                </span>
                <h1 className="mt-3 text-2xl sm:text-3xl font-heading font-extrabold tracking-[-0.025em] text-[#FFFFFF]">
                  Iniciar Sesión en MediTurno
                </h1>
                <p className="mt-1.5 text-xs sm:text-sm text-[#FFFFFF]/80 font-normal">
                  Selecciona tu perfil de usuario para ingresar a tu panel autorizado.
                </p>
              </div>
              <div className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#F8FAFC]/20 bg-[#F8FAFC]/10">
                <Shield className="h-6 w-6 text-[#38BDF8]" />
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* SELECTOR DE LOS 3 PERFILES DE USUARIO */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#475569] dark:text-[#94A3B8] mb-3">
                1. Selecciona tu perfil institucional:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {PROFILES.map((p) => {
                  const Icon = p.icon;
                  const isSelected = selectedProfile === p.id;

                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleProfileChange(p.id)}
                      className={`relative flex flex-col items-center justify-center p-4 rounded-2xl border transition-all text-center ${
                        isSelected
                          ? 'border-[#0284C7] bg-[#0284C7] text-[#FFFFFF] dark:border-[#38BDF8] dark:bg-[#38BDF8] dark:text-[#0B1120]'
                          : 'border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A] hover:border-[#E2E8F0] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F1F5F9] dark:hover:border-[#38BDF8]'
                      }`}
                    >
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full mb-2 transition-transform ${
                          isSelected
                            ? 'bg-[#38BDF8] text-[#0F172A] dark:bg-[#0284C7] dark:text-[#38BDF8]'
                            : 'bg-[#F8FAFC] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9]'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="text-sm font-medium">{p.name}</span>
                      <span
                        className={`text-[11px] mt-0.5 leading-tight font-mono ${
                          isSelected
                            ? 'text-[#38BDF8] dark:text-[#0B1120]'
                            : 'text-[#475569] dark:text-[#94A3B8]'
                        }`}
                      >
                        {p.badge}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Descripción del perfil activo */}
              <div className="mt-3 rounded-2xl bg-[#FFFFFF] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] px-4 py-2.5 text-xs text-[#0F172A] dark:text-[#F1F5F9] flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#0F172A] dark:text-[#38BDF8] shrink-0" />
                <span>
                  <strong>Perfil {activeProfileData.name}:</strong> {activeProfileData.description}
                </span>
              </div>
            </div>

            {/* ALERTA DE BLOQUEO TEMPORAL (RATE LIMITING) */}
            {lockoutSeconds > 0 && (
              <div className="rounded-2xl border border-red-500/50 bg-red-50 dark:bg-red-950/30 p-4 text-[#0F172A] dark:text-red-200 space-y-2">
                <div className="flex items-center gap-2 font-medium text-sm text-red-800 dark:text-red-400">
                  <ShieldAlert className="h-5 w-5 text-red-600 shrink-0" />
                  <span>Protección contra fuerza bruta activada</span>
                </div>
                <p className="text-xs text-red-700 dark:text-red-300 leading-relaxed">
                  Demasiados intentos fallidos consecutivos. Por política de seguridad institucional,
                  el acceso ha sido bloqueado temporalmente.
                </p>
                <div className="pt-1 flex items-center gap-2 text-xs font-mono text-red-900 dark:text-red-200">
                  <span>Reintentando en:</span>
                  <span className="font-mono text-sm px-3 py-0.5 rounded-full bg-[#0284C7] text-[#38BDF8]">
                    {lockoutSeconds}s
                  </span>
                </div>
              </div>
            )}

            {/* FORMULARIO DE ACCESO */}
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="correo"
                  className="block text-xs font-mono uppercase tracking-wider text-[#0F172A] dark:text-[#F1F5F9] mb-1.5"
                >
                  Correo electrónico institucional o de paciente
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#475569] dark:text-[#94A3B8]" />
                  <input
                    id="correo"
                    name="correo"
                    type="email"
                    autoComplete="email"
                    disabled={lockoutSeconds > 0}
                    value={form.correo}
                    onChange={handleChange}
                    placeholder="usuario@mediturno.com"
                    className={`${
                      errors.correo ? 'input-field-error' : 'input-field'
                    } pl-10 text-sm`}
                  />
                </div>
                {errors.correo && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.correo}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-xs font-mono uppercase tracking-wider text-[#0F172A] dark:text-[#F1F5F9] mb-1.5"
                >
                  Contraseña
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#475569] dark:text-[#94A3B8]" />
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    disabled={lockoutSeconds > 0}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className={`${
                      errors.password ? 'input-field-error' : 'input-field'
                    } pl-10 text-sm`}
                  />
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.password}</p>
                )}
              </div>

              {errors.general && (
                <div className="rounded-2xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-3.5 text-xs text-red-800 dark:text-red-300 flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{errors.general}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || lockoutSeconds > 0}
                className="btn-primary w-full py-3.5 text-sm"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-[#38BDF8] dark:text-[#0B1120]" />
                    Validando credenciales seguras...
                  </>
                ) : (
                  <>
                    <KeyRound className="h-4 w-4" />
                    Ingresar como {activeProfileData.name}
                  </>
                )}
              </button>
            </form>

            {/* SECCIÓN DE PRUEBAS RÁPIDAS DE AUDITORÍA */}
            <div className="border-t border-[#E2E8F0] dark:border-[#334155] pt-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                  Acceso de auditoría de un clic:
                </span>
                <span className="text-[10px] font-mono text-[#475569] dark:text-[#94A3B8]">
                  Prueba rápida de roles
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {PROFILES.map((p) => {
                  const Icon = p.icon;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={lockoutSeconds > 0}
                      onClick={() => handleQuickDemo(p.id)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E2E8F0]/60 dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] px-3 py-2 text-xs font-mono text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#38BDF8] dark:hover:bg-[#38BDF8] hover:border-[#38BDF8] dark:hover:text-[#0F172A] transition-colors"
                    >
                      <Icon className="h-3.5 w-3.5 text-[#0F172A] dark:text-[#38BDF8]" />
                      <span className="truncate">{p.name} Demo</span>
                    </button>
                  );
                })}
              </div>

              <div className="text-center pt-3 border-t border-dashed border-[#E2E8F0] dark:border-[#334155] text-xs text-[#475569] dark:text-[#94A3B8]">
                ¿Eres paciente nuevo?{' '}
                <Link to="/registro" className="font-medium text-[#0F172A] dark:text-[#38BDF8] underline hover:text-[#284f1c]">
                  Crea tu cuenta aquí
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Pie institucional Seed */}
      <footer className="border-t border-[#E2E8F0] dark:border-[#334155] py-4 text-center text-xs font-mono text-[#475569] dark:text-[#94A3B8] transition-colors">
        MediTurno · Sistema de Gestión Clínica · Estándar Seed · SENA ADSO Ficha 3413988
      </footer>
    </div>
  );
}
