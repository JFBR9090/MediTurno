import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  History,
  Loader2,
  Save,
  ShieldCheck,
  UserCheck,
  XCircle,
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
  const { user, updatePersonalData, checkSession } = useAuth();
  const { showToast, cargarNotificaciones } = useMediTurno();

  const [form, setForm] = useState({
    nombre: '',
    apellido: '',
    correo: '',
    tipo_documento: 'CC',
    numero_documento: '',
    telefono: '',
    fecha_nacimiento: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [solicitudes, setSolicitudes] = useState([]);
  const [auditoria, setAuditoria] = useState([]);
  const [loadingExtra, setLoadingExtra] = useState(true);
  const [processingSolId, setProcessingSolId] = useState(null);

  useEffect(() => {
    if (user) {
      setForm({
        nombre: user.nombre || '',
        apellido: user.apellido || '',
        correo: user.correo || '',
        tipo_documento: user.tipo_documento || 'CC',
        numero_documento: '',
        telefono: user.telefono || '',
        fecha_nacimiento: user.fecha_nacimiento || '',
      });
    }
  }, [user]);

  const cargarPrivacidad = useCallback(async () => {
    setLoadingExtra(true);
    try {
      const [solRes, audRes] = await Promise.all([
        apiRequest('/profile/solicitudes-cambio'),
        apiRequest('/profile/auditoria'),
      ]);
      setSolicitudes(solRes?.data || []);
      setAuditoria(audRes?.data || []);
    } catch {
      // Silencioso en carga inicial
    } finally {
      setLoadingExtra(false);
    }
  }, []);

  useEffect(() => {
    cargarPrivacidad();
  }, [cargarPrivacidad]);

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
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.correo.trim())) errs.correo = 'Correo inválido.';
    if (!/^\d{7,15}$/.test(form.telefono.trim())) errs.telefono = 'Entre 7 y 15 dígitos numéricos.';
    if (!form.fecha_nacimiento) errs.fecha_nacimiento = 'Fecha obligatoria.';
    if (form.numero_documento.trim() && !/^\d{5,15}$/.test(form.numero_documento.trim())) {
      errs.numero_documento = 'Debe tener entre 5 y 15 dígitos numéricos (sin asteriscos).';
    }

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        nombre: form.nombre.trim(),
        apellido: form.apellido.trim(),
        correo: form.correo.trim(),
        tipo_documento: form.tipo_documento,
        telefono: form.telefono.trim(),
        fecha_nacimiento: form.fecha_nacimiento,
      };
      if (form.numero_documento.trim()) {
        payload.numero_documento = form.numero_documento.trim();
      }

      const res = await updatePersonalData(payload);
      setForm((prev) => ({ ...prev, numero_documento: '' }));
      showToast({
        type: 'success',
        title: 'Perfil actualizado',
        message: res?.message || 'Tus datos personales fueron guardados con auditoría.',
      });
      await cargarPrivacidad();
    } catch (err) {
      setErrors({ general: err.message || 'No fue posible guardar tus datos.' });
      showToast({ type: 'error', title: 'Error de validación', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleResponderSolicitud = async (id, accion) => {
    setProcessingSolId(id);
    try {
      const res = await apiRequest(`/profile/solicitudes-cambio/${id}/${accion}`, {
        method: 'POST',
      });
      showToast({
        type: accion === 'aprobar' ? 'success' : 'info',
        title: accion === 'aprobar' ? 'Cambios aplicados' : 'Solicitud rechazada',
        message: res?.message || '',
      });
      await checkSession();
      await cargarNotificaciones();
      await cargarPrivacidad();
    } catch (err) {
      showToast({ type: 'error', title: 'Error', message: err.message });
    } finally {
      setProcessingSolId(null);
    }
  };

  const pendientes = solicitudes.filter((s) => s.estado === 'pendiente');

  return (
    <DashboardLayout
      title="Mi Perfil y Privacidad"
      subtitle="Consulta y actualiza tu información personal protegida conforme a la Ley 1581 de 2012."
    >
      <div className="space-y-6">
        {/* Solicitudes pendientes de consentimiento */}
        {pendientes.length > 0 && (
          <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-5 dark:border-amber-800/60 dark:bg-amber-950/20 space-y-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-bold text-amber-900 dark:text-amber-200">
                  Tienes {pendientes.length} solicitud(es) de cambio pendiente(s) de tu autorización
                </h2>
                <p className="text-xs text-amber-800/90 dark:text-amber-300/80 mt-0.5">
                  Ningún cambio administrativo se aplicará a tu cuenta sin tu aprobación explícita.
                </p>
              </div>
            </div>

            {pendientes.map((sol) => (
              <div key={sol.id} className="rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--mt-text)]">
                    Solicitud #{sol.id} · Por {sol.admin_nombre}
                  </span>
                  <span className="text-[11px] text-[var(--mt-text-muted)]">
                    Expira: {sol.expira_en ? new Date(sol.expira_en).toLocaleString('es-CO') : ''}
                  </span>
                </div>
                <div className="divide-y divide-[var(--mt-border)] rounded-lg border border-[var(--mt-border)]">
                  {(sol.cambios || []).map((c, idx) => (
                    <div key={idx} className="px-3 py-2 text-xs flex flex-wrap justify-between gap-2">
                      <span className="font-medium text-[var(--mt-text)]">{c.etiqueta}</span>
                      <span className="font-mono text-[11px]">
                        <span className="line-through text-[var(--mt-text-muted)] mr-2">{c.anterior || '—'}</span>
                        → <span className="font-semibold text-[#1687A8] dark:text-[#38BDF8] ml-1">{c.propuesto || '—'}</span>
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    disabled={processingSolId === sol.id}
                    onClick={() => handleResponderSolicitud(sol.id, 'rechazar')}
                    className="btn-secondary text-xs text-red-600 dark:text-red-400 border-red-300 dark:border-red-800"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Rechazar
                  </button>
                  <button
                    type="button"
                    disabled={processingSolId === sol.id}
                    onClick={() => handleResponderSolicitud(sol.id, 'aprobar')}
                    className="btn-primary text-xs"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Aceptar cambios
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Formulario de autoedición */}
          <div className="lg:col-span-7 card-surface p-6">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-[var(--mt-border)]">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8F3F5] text-[#1687A8] dark:bg-[#163042] dark:text-[#38BDF8]">
                  <UserCheck className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[var(--mt-text)]">Mis Datos Personales</h2>
                  <p className="text-xs text-[var(--mt-text-muted)]">
                    Documento actual protegido:{' '}
                    <span className="font-mono font-semibold text-[var(--mt-text)]">
                      {user?.tipo_documento || 'CC'} {user?.numero_documento || '—'}
                    </span>
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/30 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Enmascarado
              </span>
            </div>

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
                    Número de documento (opcional cambiar)
                  </label>
                  <input
                    name="numero_documento"
                    value={form.numero_documento}
                    onChange={handleChange}
                    placeholder={`Actual: ${user?.numero_documento || ''} (dejar vacío para conservar)`}
                    className={errors.numero_documento ? 'input-field-error' : 'input-field'}
                  />
                  {errors.numero_documento && (
                    <p className="mt-1 text-xs text-red-600">{errors.numero_documento}</p>
                  )}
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
                <label className="block text-xs font-medium text-[var(--mt-text)] mb-1">Correo electrónico</label>
                <input
                  type="email"
                  name="correo"
                  value={form.correo}
                  onChange={handleChange}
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

            {loadingExtra ? (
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
                      <StatusBadge status={a.accion} />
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
      </div>
    </DashboardLayout>
  );
}
