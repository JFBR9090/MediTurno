import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, KeyRound, Loader2, Mail, ShieldCheck } from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { apiRequest } from '../services/api';

export function ForgotPasswordPage() {
  const [correo, setCorreo] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [devResetUrl, setDevResetUrl] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!correo.trim()) {
      setError('Ingresa el correo electrónico registrado en tu cuenta.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: { correo: correo.trim() },
      });
      setSubmitted(true);
      if (res?.reset_url) {
        setDevResetUrl(res.reset_url);
      }
    } catch (err) {
      setError(err.message || 'No fue posible procesar la solicitud.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--mt-bg)] text-[var(--mt-text)] flex flex-col">
      <header className="border-b border-[var(--mt-border)] bg-[var(--mt-surface)]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/login" aria-label="Volver a MediTurno">
            <Logo />
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[var(--mt-border)] bg-[var(--mt-surface-alt)] px-3 py-1 text-xs font-medium text-[var(--mt-text-muted)]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#1687A8]" />
              Recuperación Segura
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md card-surface p-7 sm:p-8 animate-fade-in-up">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F3F5] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#123B50] dark:bg-[#1687A8]/15 dark:text-[#2296B8]">
                <KeyRound className="h-3 w-3" />
                Restablecer acceso
              </span>
              <h1 className="mt-2 font-heading text-2xl font-bold text-[var(--mt-text)]">
                ¿Olvidaste tu contraseña?
              </h1>
              <p className="mt-1 text-sm text-[var(--mt-text-muted)]">
                Aplica para pacientes, profesionales y administradores.
              </p>
            </div>
          </div>

          {submitted ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-800 dark:border-emerald-900/40 dark:bg-emerald-950/20 dark:text-emerald-300">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-semibold">Solicitud procesada</p>
                    <p className="mt-1 text-xs leading-relaxed opacity-90">
                      Si el correo existe en MediTurno, recibirás un enlace seguro de un solo uso
                      con vigencia de 60 minutos para definir una nueva contraseña.
                    </p>
                  </div>
                </div>
              </div>

              {devResetUrl && (
                <div className="rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface-alt)] p-4 text-xs">
                  <p className="font-semibold text-[var(--mt-text)]">
                    Enlace de recuperación generado:
                  </p>
                  {devResetUrl.startsWith('/') ? (
                    <Link
                      to={devResetUrl}
                      className="mt-1.5 block break-all font-mono text-[#1687A8] underline"
                    >
                      Restablecer contraseña ahora
                    </Link>
                  ) : (
                    <a
                      href={devResetUrl}
                      className="mt-1.5 block break-all font-mono text-[#1687A8] underline"
                    >
                      {devResetUrl}
                    </a>
                  )}
                </div>
              )}

              <Link to="/login" className="btn-primary w-full">
                <ArrowLeft className="h-4 w-4" />
                Volver al inicio de sesión
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
                  {error}
                </div>
              )}

              <div>
                <label
                  htmlFor="forgot-email"
                  className="mb-1.5 block text-xs font-semibold text-[var(--mt-text)]"
                >
                  Correo electrónico registrado
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--mt-text-muted)]" />
                  <input
                    id="forgot-email"
                    type="email"
                    required
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    placeholder="nombre@correo.com"
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Enviar enlace de recuperación
              </button>

              <div className="pt-2 text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1687A8] hover:underline"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Volver al inicio de sesión
                </Link>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
