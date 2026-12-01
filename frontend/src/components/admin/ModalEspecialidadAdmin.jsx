import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { Modal } from '../ui/Modal';

export default function ModalEspecialidadAdmin({ especialidad, onClose, onSave }) {
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setNombre(especialidad?.nombre || '');
    setDescripcion(especialidad?.descripcion || '');
    setError('');
  }, [especialidad]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nombre.trim()) {
      setError('El nombre de la especialidad es obligatorio.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await onSave({
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
      });
    } catch (err) {
      setError(err.message || 'No fue posible guardar la especialidad.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={especialidad ? 'Editar Especialidad' : 'Nueva Especialidad'}
      subtitle="Define el nombre y la descripción clínica del servicio."
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
            {error}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[var(--mt-text)]">
            Nombre de la especialidad
          </label>
          <input
            type="text"
            required
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej. Cardiología, Pediatría..."
            className="input-field"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[var(--mt-text)]">
            Descripción (opcional)
          </label>
          <textarea
            rows={3}
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Breve descripción del área médica..."
            className="input-field resize-none"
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
            {especialidad ? 'Actualizar' : 'Crear Especialidad'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
