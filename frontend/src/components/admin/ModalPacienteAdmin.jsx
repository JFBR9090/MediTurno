import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { Modal } from '../ui/Modal';

export default function ModalPacienteAdmin({ paciente = null, onClose, onSave }) {
  const isEditing = Boolean(paciente);
  const [form, setForm] = useState({
    nombre: '',
    apellido: '',
    tipo_documento: 'CC',
    numero_documento: '',
    fecha_nacimiento: '',
    telefono: '',
    correo: '',
    password: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (paciente) {
      const partes = (paciente.nombre || '').trim().split(/\s+/);
      const nombres = paciente.nombres || partes[0] || '';
      const apellidos =
        paciente.apellidos || (partes.length > 1 ? partes.slice(1).join(' ') : '');
      setForm({
        nombre: nombres,
        apellido: apellidos,
        tipo_documento: paciente.tipo_documento || 'CC',
        numero_documento: '',
        fecha_nacimiento: paciente.fecha_nacimiento || '',
        telefono: paciente.telefono || '',
        correo: '',
        password: '',
      });
    } else {
      setForm({
        nombre: '',
        apellido: '',
        tipo_documento: 'CC',
        numero_documento: '',
        fecha_nacimiento: '',
        telefono: '',
        correo: '',
        password: '',
      });
    }
    setError('');
  }, [paciente]);

  const todayISO = new Date().toISOString().split('T')[0];

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const payload = { ...form };
      if (isEditing && !payload.password) {
        delete payload.password;
      }
      await onSave(payload);
    } catch (err) {
      setError(err.message || 'No fue posible guardar la información del paciente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={isEditing ? 'Editar Paciente' : 'Registrar Nuevo Paciente'}
      subtitle={
        isEditing
          ? 'Actualiza los datos personales y de contacto del paciente.'
          : 'Crea una cuenta de paciente desde el panel administrativo.'
      }
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
            {error}
          </div>
        )}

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
              placeholder="Ej. María"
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
              placeholder="Ej. Rodríguez"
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
              required={!isEditing}
              pattern="\d{5,15}"
              title="Solo números, entre 5 y 15 dígitos"
              value={form.numero_documento}
              onChange={handleChange('numero_documento')}
              placeholder={isEditing ? `Actual: ${paciente?.numero_documento || ''} (opcional)` : '1020304050'}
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
              Teléfono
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

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--mt-text)]">
              Correo electrónico
            </label>
            <input
              type="email"
              required={!isEditing}
              value={form.correo}
              onChange={handleChange('correo')}
              placeholder={isEditing ? `Actual: ${paciente?.correo || ''} (opcional)` : 'maria@correo.com'}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--mt-text)]">
              {isEditing ? 'Nueva contraseña (opcional)' : 'Contraseña temporal'}
            </label>
            <input
              type="password"
              required={!isEditing}
              minLength={8}
              value={form.password}
              onChange={handleChange('password')}
              placeholder={isEditing ? 'Dejar vacío para no cambiar' : 'Mínimo 8 caracteres'}
              className="input-field"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-[var(--mt-border)] pt-4">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancelar
          </button>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            {isEditing ? 'Guardar Cambios' : 'Registrar Paciente'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
