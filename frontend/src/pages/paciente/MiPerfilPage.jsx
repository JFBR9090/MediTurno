import { useCallback, useEffect, useState } from 'react';
import {
  Clock,
  Eye,
  EyeOff,
  History,
  Loader2,
  Lock,
  Save,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useMediTurno } from '../../context/MediTurnoContext';
import { apiRequest } from '../../services/api';

const TIPOS_DOC = [
  { value: 'CC', label: 'Cédula de Ciudadanía (CC)' },
  { value: 'TI', label: 'Tarjeta de Identidad (TI)' },
  { value: 'CE', label: 'Cédula de Extranjería (CE)' },
  { value: 'PA', label: 'Pasaporte (PA)' },
];

export function MiPerfilPage() {
  const { user, updatePersonalData } = useAuth();
  const { showToast } = useMediTurno();

  const [form, setForm] = useState({
    nombre: '',
    apellido: '',
    correo: '',
    tipo_documento: 'CC',
    telefono: '',
    fecha_nacimiento: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [auditoria, setAuditoria] = useState([]);
  const [loadingAudit, setLoadingAudit] = useState(true);

  // Estado para revelar documento/correo con contraseña
  const [revealOpen, setRevealOpen] = useState(false);
  const [revealPassword, setRevealPassword] = useState('');
  const [revealError, setRevealError] = useState('');
  const [revealing, setRevealing] = useState(false);
  const [revealedData, setRevealedData] = useState(null);

  useEffect(() => {
    if (user) {
      setForm({
        nombre: user.nombre || '',
        apellido: user.apellido || '',
        correo: '',
        tipo_documento: user.tipo_documento || 'CC',
        telefono: user.telefono || '',
        fecha_nacimiento: user.fecha_nacimiento || '',
      });
    }
  }, [user]);

  const cargarAuditoria = useCallback(async () => {
    setLoadingAudit(true);
    try {
      const audRes = await apiRequest('/profile/auditoria');
      setAuditoria(audRes?.data || []);
    } catch {
      // Silencioso en carga inicial
    } finally {
      setLoadingAudit(false);
    }
  }, []);

  useEffect(() => {
    cargarAuditoria();
  }, [cargarAuditoria]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name] || errors.general) {
      setErrors((prev) => ({ ...prev, [name]: '', general: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const errs = {};
    if (!form.nombre.trim() || form.nombre.trim().length < 2) errs.nombre = 'Mínimo 2 caracteres.';
    if (!form.apellido.trim() || form.apellido.trim().length < 2) errs.apellido = 'Mínimo 2 caracteres.';
    if (form.correo.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.correo.trim())) {
      errs.correo = 'Correo inválido.';
    }
    if (!/^\d{7,15}$/.test(form.telefono.trim())) errs.telefono = 'Entre 7 y 15 dígitos numéricos.';
    if (!form.fecha_nacimiento) errs.fecha_nacimiento = 'Fecha obligatoria.';

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        nombre: form.nombre.trim(),
        apellido: form.apellido.trim(),
        tipo_documento: form.tipo_documento,
        telefono: form.telefono.trim(),
        fecha_nacimiento: form.fecha_nacimiento,
      };
      if (form.correo.trim()) {
        payload.correo = form.correo.trim();
      }

      const res = await updatePersonalData(payload);
      setForm((prev) => ({ ...prev, correo: '' }));
      setRevealedData(null);
      showToast({
        type: 'success',
        title: 'Perfil actualizado',
        message: res?.message || 'Tus datos personales fueron guardados con auditoría.',
      });
      await cargarAuditoria();
    } catch (err) {
      setErrors({ general: err.message || 'No fue posible guardar tus datos.' });
      showToast({ type: 'error', title: 'Error de validación', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevelar = async (e) => {
    e.preventDefault();
    if (!revealPassword) {
      setRevealError('Ingresa tu contraseña actual.');
      return;
    }
    setRevealing(true);
    setRevealError('');
    try {
      const res = await apiRequest('/profile/revelar-documento', {
        method: 'POST',
        body: { password: revealPassword },
      });
      setRevealedData({
        numero_documento: res?.numero_documento,
        correo: res?.correo,
      });
      setRevealPassword('');
      setRevealOpen(false);
    } catch (err) {
      setRevealError(err.message || 'Contraseña incorrecta.');
    } finally {
      setRevealing(false);
    }
  };

  const docVisible = revealedData?.numero_documento || user?.numero_documento || '—';
  const correoVisible = revealedData?.correo || user?.correo || '—';

  return (
    <DashboardLayout
      title="Mi Perfil y Privacidad"
      subtitle="Consulta y actualiza tu información personal protegida conforme a la Ley 1581 de 2012."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Formulario de autoedición */}
        <div className="lg:col-span-7 card-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--mt-border)]">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8F3F5] text-[#1687A8] dark:bg-[#163042] dark:text-[#38BDF8]">
                <UserCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[var(--mt-text)]">Mis Datos Personales</h2>
                <p className="text-xs text-[var(--mt-text-muted)]">
                  Documento:{' '}
                  <span className="font-mono font-semibold text-[var(--mt-text)]">
                    {user?.tipo_documento || 'CC'} {docVisible}
                  </span>
                </p>
              </div>
            </div>

            {revealedData ? (
              <button
                type="button"
                onClick={() => setRevealedData(null)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--mt-border)] bg-[var(--mt-surface-alt)] px-3 py-1 text-[11px] font-medium text-[var(--mt-text)] hover:border-[#1687A8]"
              >
                <EyeOff className="h-3.5 w-3.5 text-[#1687A8]" />
                Ocultar datos sensibles
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setRevealOpen((p) => !p);
                  setRevealError('');
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/30 px-3 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300 hover:opacity-90"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Enmascarado · Ver completo
              </button>
            )}
          </div>

          {revealOpen && !revealedData && (
            <form
              onSubmit={handleRevelar}
              className="mt-4 rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface-alt)] p-3.5 space-y-2.5 animate-fade-in-up"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--mt-text)]">
                <Lock className="h-3.5 w-3.5 text-[#1687A8]" />
                Confirma tu contraseña para revelar documento y correo completo
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="password"
                  value={revealPassword}
                  onChange={(e) => {
                    setRevealPassword(e.target.value);
                    setRevealError('');
                  }}
                  placeholder="Tu contraseña actual"
                  className="input-field text-xs py-2 flex-1"
                />
                <div className="flex gap-2">
                  <button type="submit" disabled={revealing} className="btn-primary text-xs px-4 py-2">
                    {revealing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Eye className="h-3.5 w-3.5" />}
                    Revelar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRevealOpen(false);
                      setRevealPassword('');
                      setRevealError('');
                    }}
                    className="btn-secondary text-xs px-3 py-2"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
              {revealError && <p className="text-xs text-red-600 dark:text-red-400">{revealError}</p>}
            </form>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {errors.general && (
              <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-300">
                {errors.general}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--mt-text)] mb-1">Nombre</label>
                <input
                  name="nombre"
                  value={form.nombre}
                  onChange={handleChange}
                  className={errors.nombre ? 'input-field-error' : 'input-field'}
                />
                {errors.nombre && <p className="mt-1 text-xs text-red-600">{errors.nombre}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--mt-text)] mb-1">Apellido</label>
                <input
                  name="apellido"
                  value={form.apellido}
                  onChange={handleChange}
                  className={errors.apellido ? 'input-field-error' : 'input-field'}
                />
                {errors.apellido && <p className="mt-1 text-xs text-red-600">{errors.apellido}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--mt-text)] mb-1">Tipo de documento</label>
                <select
                  name="tipo_documento"
                  value={form.tipo_documento}
                  onChange={handleChange}
                  className="input-field"
                >
                  {TIPOS_DOC.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--mt-text)] mb-1">
                  Número de documento (inmutable)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    readOnly
                    disabled
                    value={docVisible}
                    className="input-field opacity-80 cursor-not-allowed pr-10 font-mono"
                  />
                  <Lock className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--mt-text-muted)]" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--mt-text)] mb-1">Teléfono</label>
                <input
                  name="telefono"
                  value={form.telefono}
                  onChange={handleChange}
                  className={errors.telefono ? 'input-field-error' : 'input-field'}
                />
                {errors.telefono && <p className="mt-1 text-xs text-red-600">{errors.telefono}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--mt-text)] mb-1">Fecha de nacimiento</label>
                <input
                  type="date"
                  name="fecha_nacimiento"
                  value={form.fecha_nacimiento}
                  onChange={handleChange}
                  className={errors.fecha_nacimiento ? 'input-field-error' : 'input-field'}
                />
                {errors.fecha_nacimiento && (
                  <p className="mt-1 text-xs text-red-600">{errors.fecha_nacimiento}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--mt-text)] mb-1">
                Correo electrónico (opcional cambiar)
              </label>
              <input
                type="email"
                name="correo"
                value={form.correo}
                onChange={handleChange}
                placeholder={`Actual: ${correoVisible} (dejar vacío para conservar)`}
                className={errors.correo ? 'input-field-error' : 'input-field'}
              />
              {errors.correo && <p className="mt-1 text-xs text-red-600">{errors.correo}</p>}
            </div>

            <div className="pt-2 flex justify-end">
              <button type="submit" disabled={submitting} className="btn-primary">
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Guardar mis datos
              </button>
            </div>
          </form>
        </div>

        {/* Auditoría de cambios */}
        <div className="lg:col-span-5 card-surface p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[var(--mt-border)]">
            <History className="h-4 w-4 text-[#1687A8]" />
            <h2 className="text-base font-bold text-[var(--mt-text)]">Auditoría de Datos Personales</h2>
          </div>

          {loadingAudit ? (
            <div className="py-8 text-center text-xs text-[var(--mt-text-muted)]">Cargando historial...</div>
          ) : auditoria.length === 0 ? (
            <p className="text-xs text-[var(--mt-text-muted)] py-6 text-center">
              Aún no se registran modificaciones sobre tus datos personales.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
              {auditoria.map((a) => (
                <div
                  key={a.id}
                  className="rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface-alt)] p-3 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--mt-text)]">{a.campo}</span>
                    <StatusBadge estado={a.accion} />
                  </div>
                  <p className="font-mono text-[11px] text-[var(--mt-text-muted)]">
                    {a.valor_anterior || '—'} → <span className="text-[var(--mt-text)]">{a.valor_nuevo || '—'}</span>
                  </p>
                  <p className="text-[10px] text-[var(--mt-text-muted)] flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {a.actor} · {a.fecha ? new Date(a.fecha).toLocaleString('es-CO') : ''}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
