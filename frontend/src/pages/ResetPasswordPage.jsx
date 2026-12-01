import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { useMediTurno } from '../context/MediTurnoContext';
import { useTheme } from '../context/ThemeContext';
import { apiRequest } from '../services/api';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useMediTurno();
  const { isDark } = useTheme();

  const token = searchParams.get('token') || '';
  const initialEmail = searchParams.get('email') || '';

  const [form, setForm] = useState({
    correo: initialEmail,
    password: '',
    password_confirmation: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name] || errors.general) {
      setErrors((prev) => ({ ...prev, [name]: '', general: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErr = {};
    if (!token) {
      nextErr.general = 'El enlace de recuperación no contiene un token válido.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.correo.trim())) {
      nextErr.correo = 'Ingresa un correo electrónico válido.';
    }
    if (form.password.length < 8) {
      nextErr.password = 'La nueva contraseña debe tener mínimo 8 caracteres.';
    }
    if (form.password !== form.password_confirmation) {
      nextErr.password_confirmation = 'Las contraseñas no coinciden.';
    }

    if (Object.keys(nextErr).length > 0) {
      setErrors(nextErr);
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: {
          token,
          correo: form.correo.trim().toLowerCase(),
          password: form.password,
          password_confirmation: form.password_confirmation,
        },
      });
      setCompleted(true);
      showToast({
        type: 'success',
        title: 'Contraseña actualizada',
        message: 'Ya puedes iniciar sesión con tu nueva contraseña.',
      });
    } catch (err) {
      setErrors({ general: err.message || 'No fue posible restablecer la contraseña.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F1F5F9] font-sans antialiased transition-colors duration-200">
      <header className="border-b border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC]/95 dark:bg-[#0B1120]/95 px-4 py-3 sm:px-6 lg:px-8 backdrop-blur-md sticky top-0 z-30 transition-colors">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <Link to="/login" className="flex items-center shrink-0">
            <Logo size="md" variant={isDark ? 'dark' : 'light'} />
          </Link>
          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline-flex badge-lime font-mono text-[11px]">
              <ShieldCheck className="h-3.5 w-3.5" />
              NUEVA CONTRASEÑA
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
          <div className="lg:col-span-5 flex flex-col items-center justify-center py-4 lg:py-8">
            <Logo size="hero" stacked variant={isDark ? 'dark' : 'light'} />
          </div>

          <div className="lg:col-span-7 w-full max-w-xl mx-auto lg:mx-0 lg:ml-auto bg-[#F8FAFC] dark:bg-[#1E293B] rounded-[32px] border border-[#E2E8F0] dark:border-[#334155] overflow-hidden transition-colors shadow-none">
            <div className="bg-[#0284C7] dark:bg-[#1E293B] px-6 sm:px-8 py-7 text-[#FFFFFF] transition-colors border-b dark:border-[#334155]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFFFF]/20 border border-[#FFFFFF]/30 px-3 py-0.5 text-[10px] font-mono font-medium uppercase text-[#FFFFFF] dark:bg-[#2DD4BF]/15 dark:border-transparent dark:text-[#2DD4BF]">
                    Token de Un Solo Uso
                  </span>
                  <h1 className="mt-3 text-2xl sm:text-3xl font-heading font-extrabold tracking-[-0.025em] text-[#FFFFFF]">
                    Definir Nueva Contraseña
                  </h1>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#FFFFFF]/80 font-normal">
                    Ingresa tu nueva clave de acceso (mínimo 8 caracteres).
                  </p>
                </div>
                <div className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#F8FAFC]/20 bg-[#F8FAFC]/10">
                  <KeyRound className="h-6 w-6 text-[#38BDF8]" />
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              {completed ? (
                <div className="space-y-5">
                  <div className="rounded-2xl border border-[#38BDF8]/40 bg-[#0284C7]/10 dark:bg-[#38BDF8]/10 p-5 text-sm space-y-2">
                    <div className="flex items-center gap-2 font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                      <CheckCircle2 className="h-5 w-5 shrink-0" />
                      <span>Contraseña restablecida</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#0F172A] dark:text-[#F1F5F9]">
                      Tu contraseña ha sido actualizada correctamente. Ya puedes ingresar con tu perfil.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate('/login', { replace: true })}
                    className="btn-primary w-full py-3.5 text-sm"
                  >
                    Ir a Iniciar Sesión
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div>
                    <label
                      htmlFor="reset-correo"
                      className="block text-xs font-mono uppercase tracking-wider text-[#0F172A] dark:text-[#F1F5F9] mb-1.5"
                    >
                      Correo electrónico
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#475569] dark:text-[#94A3B8]" />
                      <input
                        id="reset-correo"
                        name="correo"
                        type="email"
                        value={form.correo}
                        onChange={handleChange}
                        className={`${errors.correo ? 'input-field-error' : 'input-field'} pl-10 text-sm`}
                      />
                    </div>
                    {errors.correo && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.correo}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="reset-password"
                      className="block text-xs font-mono uppercase tracking-wider text-[#0F172A] dark:text-[#F1F5F9] mb-1.5"
                    >
                      Nueva contraseña
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#475569] dark:text-[#94A3B8]" />
                      <input
                        id="reset-password"
                        name="password"
                        type="password"
                        value={form.password}
                        onChange={handleChange}
                        placeholder="Mínimo 8 caracteres"
                        className={`${errors.password ? 'input-field-error' : 'input-field'} pl-10 text-sm`}
                      />
                    </div>
                    {errors.password && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.password}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="reset-password-confirm"
                      className="block text-xs font-mono uppercase tracking-wider text-[#0F172A] dark:text-[#F1F5F9] mb-1.5"
                    >
                      Confirmar nueva contraseña
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#475569] dark:text-[#94A3B8]" />
                      <input
                        id="reset-password-confirm"
                        name="password_confirmation"
                        type="password"
                        value={form.password_confirmation}
                        onChange={handleChange}
                        placeholder="Repite la contraseña"
                        className={`${errors.password_confirmation ? 'input-field-error' : 'input-field'} pl-10 text-sm`}
                      />
                    </div>
                    {errors.password_confirmation && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                        {errors.password_confirmation}
                      </p>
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
                    disabled={submitting}
                    className="btn-primary w-full py-3.5 text-sm"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Actualizando contraseña...
                      </>
                    ) : (
                      'Guardar nueva contraseña'
                    )}
                  </button>

                  <div className="text-center pt-2">
                    <Link
                      to="/login"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0284C7] dark:text-[#38BDF8] hover:underline"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Volver al inicio de sesión
                    </Link>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#E2E8F0] dark:border-[#334155] py-4 text-center text-xs font-mono text-[#475569] dark:text-[#94A3B8] transition-colors">
        MediTurno · Sistema de Gestión Clínica · SENA ADSO Ficha 3413988
      </footer>
    </div>
  );
}
