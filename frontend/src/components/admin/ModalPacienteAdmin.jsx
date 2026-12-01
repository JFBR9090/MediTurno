import { useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { Modal } from '../ui/Modal';

export default function ModalPacienteAdmin({ onClose, onSave }) {
  const [form, setForm] = useState({
    nombre: '',
    apellido: '',
    tipo_documento: 'CC',
    numero_documento: '',
    telefono: '',
    correo: '',
    password: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await onSave(form);
    } catch (err) {
      setError(err.message || 'No fue posible registrar al paciente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Registrar Nuevo Paciente"
      subtitle="Crea una cuenta de paciente desde el panel administrativo."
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
              required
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
              Teléfono
            </label>
            <input
              type="tel"
              required
              value={form.telefono}
              onChange={handleChange('telefono')}
              placeholder="3001234567"
              className="input-field"
            />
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
              placeholder="maria@correo.com"
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[var(--mt-text)]">
            Contraseña temporal
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={form.password}
            onChange={handleChange('password')}
            placeholder="Mínimo 6 caracteres"
            className="input-field"
          />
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
            Registrar Paciente
          </button>
        </div>
      </form>
    </Modal>
  );
}
