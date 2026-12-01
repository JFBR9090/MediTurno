import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Loader2,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { useTheme } from '../context/ThemeContext';
import { apiRequest } from '../services/api';

export function ForgotPasswordPage() {
  const { isDark } = useTheme();
  const [correo, setCorreo] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sentMessage, setSentMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleaned = correo.trim().toLowerCase();
    if (!cleaned) {
      setError('El correo electrónico es obligatorio.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const res = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: { correo: cleaned },
      });
      setSentMessage(
        res?.message ||
          'Si el correo está registrado y activo en MediTurno, recibirás un enlace de recuperación válido por 60 minutos.'
      );
    } catch (err) {
      setError(err.message || 'No fue posible procesar la solicitud.');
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
              RECUPERACIÓN SEGURA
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
                    Restablecimiento de Acceso
                  </span>
                  <h1 className="mt-3 text-2xl sm:text-3xl font-heading font-extrabold tracking-[-0.025em] text-[#FFFFFF]">
                    ¿Olvidaste tu contraseña?
                  </h1>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#FFFFFF]/80 font-normal">
                    Aplica para Pacientes, Profesionales Médicos y Administradores.
                  </p>
                </div>
                <div className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#F8FAFC]/20 bg-[#F8FAFC]/10">
                  <KeyRound className="h-6 w-6 text-[#38BDF8]" />
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              {sentMessage ? (
                <div className="space-y-5">
                  <div className="rounded-2xl border border-[#38BDF8]/40 bg-[#0284C7]/10 dark:bg-[#38BDF8]/10 p-5 text-sm space-y-2">
                    <div className="flex items-center gap-2 font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                      <CheckCircle2 className="h-5 w-5 shrink-0" />
                      <span>Solicitud procesada</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#0F172A] dark:text-[#F1F5F9] leading-relaxed">
                      {sentMessage}
                    </p>
                    <p className="text-[11px] font-mono text-[#475569] dark:text-[#94A3B8]">
                      En entorno de desarrollo local (`MAIL_MAILER=log`), puedes consultar el enlace generado en{' '}
                      <code>backend/storage/logs/laravel.log</code>.
                    </p>
                  </div>

                  <Link to="/login" className="btn-primary w-full py-3 text-sm">
                    <ArrowLeft className="h-4 w-4" />
                    Volver al inicio de sesión
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                    Ingresa el correo asociado a tu cuenta y te enviaremos un enlace seguro de un solo uso válido por 60 minutos.
                  </p>

                  <div>
                    <label
                      htmlFor="correo-recuperacion"
                      className="block text-xs font-mono uppercase tracking-wider text-[#0F172A] dark:text-[#F1F5F9] mb-1.5"
                    >
                      Correo electrónico registrado
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#475569] dark:text-[#94A3B8]" />
                      <input
                        id="correo-recuperacion"
                        type="email"
                        value={correo}
                        onChange={(e) => {
                          setCorreo(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder="usuario@mediturno.com"
                        className={`${error ? 'input-field-error' : 'input-field'} pl-10 text-sm`}
                      />
                    </div>
                    {error && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary w-full py-3.5 text-sm"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Enviando enlace seguro...
                      </>
                    ) : (
                      'Enviar enlace de recuperación'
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
