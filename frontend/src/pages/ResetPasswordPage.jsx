import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { apiRequest } from '../services/api';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get('token') || '';
  const correo = searchParams.get('correo') || searchParams.get('email') || '';

  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!token || !correo) {
      setError('El enlace de recuperación es inválido o está incompleto.');
      return;
    }
    if (password.length < 8) {
      setError('La nueva contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (password !== passwordConfirmation) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setLoading(true);
    try {
      await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: {
          token,
          correo,
          password,
          password_confirmation: passwordConfirmation,
        },
      });
      setDone(true);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      setError(err.message || 'El enlace expiró o ya fue utilizado.');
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
              Token de un solo uso
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md card-surface p-7 sm:p-8 animate-fade-in-up">
          <div className="mb-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F3F5] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#123B50] dark:bg-[#1687A8]/15 dark:text-[#2296B8]">
              <KeyRound className="h-3 w-3" />
              Nueva contraseña
            </span>
            <h1 className="mt-2 font-heading text-2xl font-bold text-[var(--mt-text)]">
              Define tu nueva clave
            </h1>
            {correo && (
              <p className="mt-1 text-xs text-[var(--mt-text-muted)]">
                Cuenta: <strong className="text-[var(--mt-text)]">{correo}</strong>
              </p>
            )}
          </div>

          {done ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-800 dark:border-emerald-900/40 dark:bg-emerald-950/20 dark:text-emerald-300">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-semibold">Contraseña actualizada</p>
                    <p className="mt-1 text-xs opacity-90">
                      Ya puedes iniciar sesión con tu nueva contraseña. Redirigiendo...
                    </p>
                  </div>
                </div>
              </div>
              <Link to="/login" className="btn-primary w-full">
                Ir a iniciar sesión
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
                <label className="mb-1.5 block text-xs font-semibold text-[var(--mt-text)]">
                  Nueva contraseña
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--mt-text-muted)]" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="input-field pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--mt-text-muted)] hover:text-[var(--mt-text)]"
                    aria-label="Mostrar u ocultar contraseña"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--mt-text)]">
                  Confirmar contraseña
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--mt-text-muted)]" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={passwordConfirmation}
                    onChange={(e) => setPasswordConfirmation(e.target.value)}
                    placeholder="Repite la nueva contraseña"
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Guardar nueva contraseña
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
