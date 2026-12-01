import { useEffect, useState } from 'react';
import { CalendarClock, Loader2 } from 'lucide-react';
import { Modal } from '../ui/Modal';
import MiniCalendarioDesplegable from './MiniCalendarioDesplegable';
import SelectorSlots from './SelectorSlots';
import { getNextBusinessDateISO } from '../../utils/dateUtils';

export function ModalReprogramar({ cita, isOpen, onClose, onConfirm }) {
  const [fecha, setFecha] = useState(() => getNextBusinessDateISO(1));
  const [slot, setSlot] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && cita) {
      setFecha(cita.fecha || getNextBusinessDateISO(1));
      setSlot(null);
      setError('');
    }
  }, [isOpen, cita]);

  if (!cita) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!slot) {
      setError('Selecciona un nuevo horario disponible.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await onConfirm(cita.id, {
        fecha,
        hora_inicio: slot.hora_inicio,
        hora_fin: slot.hora_fin,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'No fue posible reprogramar la cita.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Reprogramar Cita Médica"
      subtitle={`${cita.medico_nombre || 'Profesional'} · ${cita.codigo_cita || `#${cita.id}`}`}
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
            {error}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--mt-text-muted)]">
            Nueva fecha
          </label>
          <MiniCalendarioDesplegable
            medicoId={cita.medico_id}
            selectedDate={fecha}
            onSelectDate={(newDate) => {
              setFecha(newDate);
              setSlot(null);
            }}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--mt-text-muted)]">
            Nuevo horario disponible
          </label>
          <SelectorSlots
            medicoId={cita.medico_id}
            fecha={fecha}
            selectedSlot={slot}
            onSelectSlot={setSlot}
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-[var(--mt-border)] pt-4">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancelar
          </button>
          <button type="submit" disabled={submitting || !slot} className="btn-primary">
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CalendarClock className="h-4 w-4" />
            )}
            Confirmar cambio
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default ModalReprogramar;
