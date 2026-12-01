import { useEffect, useState } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { Modal } from '../ui/Modal';

export function ModalCancelar({ cita, isOpen, onClose, onConfirm }) {
  const [motivo, setMotivo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setMotivo('');
      setError('');
    }
  }, [isOpen]);

  if (!cita) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await onConfirm(cita.id, motivo.trim() || 'Cancelada por el paciente');
      onClose();
    } catch (err) {
      setError(err.message || 'No fue posible cancelar la cita.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Cancelar Cita Médica"
      subtitle={`Comprobante ${cita.codigo_cita || `#${cita.id}`}`}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-800 dark:border-amber-900/40 dark:bg-amber-950/20 dark:text-amber-300">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">¿Confirmas la cancelación de esta consulta?</p>
            <p className="mt-0.5 opacity-90">
              {cita.medico_nombre} · {cita.fecha} ({cita.hora_inicio?.slice(0, 5)})
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="motivo-cancelacion"
            className="mb-1.5 block text-xs font-semibold text-[var(--mt-text)]"
          >
            Motivo de cancelación (opcional)
          </label>
          <textarea
            id="motivo-cancelacion"
            rows={3}
            maxLength={240}
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            placeholder="Ej. Cambio de disponibilidad, reagendamiento..."
            className="input-field resize-none text-sm"
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-[var(--mt-border)] pt-4">
          <button type="button" onClick={onClose} className="btn-secondary">
            Mantener cita
          </button>
          <button type="submit" disabled={submitting} className="btn-danger">
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Confirmar cancelación
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default ModalCancelar;
