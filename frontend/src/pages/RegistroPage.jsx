import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMediTurno } from '../context/MediTurnoContext';
import { Logo } from '../components/common/Logo';
import { ThemeToggle } from '../components/common/ThemeToggle';

export function RegistroPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { showToast } = useMediTurno();

  const [form, setForm] = useState({
    nombre: '',
    apellido: '',
    tipo_documento: 'CC',
    numero_documento: '',
    fecha_nacimiento: '',
    telefono: '',
    correo: '',
    password: '',
    password_confirmation: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const todayISO = new Date().toISOString().split('T')[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.fecha_nacimiento) {
      setError('Ingresa tu fecha de nacimiento.');
      return;
    }
    if (form.password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (form.password !== form.password_confirmation) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setSubmitting(true);
    try {
      await register(form);
      showToast({
        type: 'success',
        title: 'Cuenta creada',
        message: 'Bienvenido a MediTurno. Ya puedes agendar tu cita.',
      });
      navigate('/paciente/citas', { replace: true });
    } catch (err) {
      setError(err.message || 'No fue posible completar el registro.');
    } finally {
      setSubmitting(false);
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
              Portal de Pacientes
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-xl card-surface p-7 sm:p-8 animate-fade-in-up">
          <div className="mb-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F3F5] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#123B50] dark:bg-[#1687A8]/15 dark:text-[#2296B8]">
              <UserPlus className="h-3 w-3" />
              Registro de paciente
            </span>
            <h1 className="mt-2 font-heading text-2xl font-bold text-[var(--mt-text)]">
              Crea tu cuenta en MediTurno
            </h1>
            <p className="mt-1 text-sm text-[var(--mt-text-muted)]">
              Agenda, consulta y gestiona tus citas médicas en minutos.
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--mt-text)]">
                  Nombres
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={form.nombre}
                  onChange={handleChange('nombre')}
                  placeholder="Ej. Carlos"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--mt-text)]">
                  Apellidos
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={form.apellido}
                  onChange={handleChange('apellido')}
                  placeholder="Ej. Mendoza"
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--mt-text)]">
                  Tipo de documento
                </label>
                <select
                  value={form.tipo_documento}
                  onChange={handleChange('tipo_documento')}
                  className="input-field"
                >
                  <option value="CC">Cédula de Ciudadanía (CC)</option>
                  <option value="TI">Tarjeta de Identidad (TI)</option>
                  <option value="CE">Cédula de Extranjería (CE)</option>
                  <option value="PA">Pasaporte (PA)</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--mt-text)]">
                  Número de documento
                </label>
                <input
                  type="text"
                  required
                  pattern="\d{5,15}"
                  title="Solo números, entre 5 y 15 dígitos"
                  value={form.numero_documento}
                  onChange={handleChange('numero_documento')}
                  placeholder="1020304050"
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--mt-text)]">
                  Fecha de nacimiento
                </label>
                <input
                  type="date"
                  required
                  max={todayISO}
                  value={form.fecha_nacimiento}
                  onChange={handleChange('fecha_nacimiento')}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--mt-text)]">
                  Teléfono celular
                </label>
                <input
                  type="tel"
                  required
                  pattern="\d{7,15}"
                  title="Solo números, entre 7 y 15 dígitos"
                  value={form.telefono}
                  onChange={handleChange('telefono')}
                  placeholder="3001234567"
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--mt-text)]">
                Correo electrónico
              </label>
              <input
                type="email"
                required
                value={form.correo}
                onChange={handleChange('correo')}
                placeholder="carlos@correo.com"
                className="input-field"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--mt-text)]">
                  Contraseña
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={form.password}
                    onChange={handleChange('password')}
                    placeholder="Mínimo 8 caracteres"
                    className="input-field pr-10"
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
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={form.password_confirmation}
                  onChange={handleChange('password_confirmation')}
                  placeholder="Repite la contraseña"
                  className="input-field"
                />
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              Crear cuenta de paciente
            </button>

            <div className="pt-2 text-center text-xs text-[var(--mt-text-muted)]">
              ¿Ya tienes cuenta?{' '}
              <Link
                to="/login"
                className="inline-flex items-center gap-1 font-semibold text-[#1687A8] hover:underline"
              >
                <ArrowLeft className="h-3 w-3" />
                Inicia sesión aquí
              </Link>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default RegistroPage;
