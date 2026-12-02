import { useEffect, useState } from 'react';
import { CalendarX2, Clock, Loader2, Sun, Sunset } from 'lucide-react';
import { apiRequest } from '../../services/api';

export default function SelectorSlots({
  medicoId,
  fecha,
  selectedSlot,
  onSelectSlot,
  refreshKey = 0,
}) {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!medicoId || !fecha) {
      setSlots([]);
      return;
    }

    let cancelled = false;
    async function cargarSlots() {
      setLoading(true);
      setError('');
      try {
        const res = await apiRequest(
          `/horarios/${medicoId}/disponibilidad?fecha=${encodeURIComponent(fecha)}`
        );
        if (!cancelled) {
          const list = Array.isArray(res?.data)
            ? res.data
            : Array.isArray(res?.slots)
            ? res.slots
            : Array.isArray(res?.data?.slots)
            ? res.data.slots
            : [];
          setSlots(list);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'No se pudieron cargar los horarios.');
          setSlots([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    cargarSlots();
    return () => {
      cancelled = true;
    };
  }, [medicoId, fecha, refreshKey]);

  if (!medicoId || !fecha) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--mt-border-strong)] bg-[var(--mt-surface-alt)] px-4 py-8 text-center text-sm text-[var(--mt-text-muted)]">
        Selecciona un profesional y una fecha para consultar los horarios disponibles.
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2.5 rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface-alt)] px-4 py-10 text-sm text-[var(--mt-text-muted)]">
        <Loader2 className="h-4 w-4 animate-spin text-[#1687A8]" />
        Consultando disponibilidad en tiempo real...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
        {error}
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface-alt)] px-4 py-8 text-center">
        <CalendarX2 className="h-8 w-8 text-[var(--mt-text-muted)]" />
        <p className="mt-2 text-sm font-semibold text-[var(--mt-text)]">
          Sin horarios disponibles para esta fecha
        </p>
        <p className="mt-1 text-xs text-[var(--mt-text-muted)]">
          Intenta elegir otro día marcado con punto verde en el calendario.
        </p>
      </div>
    );
  }

  const normalized = slots.map((s) => {
    const inicio = (s.inicio || s.hora_inicio || s.hora || '').slice(0, 5);
    const fin = (s.fin || s.hora_fin || '').slice(0, 5);
    const disponible =
      typeof s.libre === 'boolean'
        ? s.libre
        : s.disponible !== false && s.estado !== 'ocupado';
    return {
      ...s,
      inicio,
      fin,
      disponible,
    };
  });

  const morningSlots = normalized.filter((s) => Number(s.inicio.split(':')[0]) < 12);
  const afternoonSlots = normalized.filter((s) => Number(s.inicio.split(':')[0]) >= 12);
  const availableCount = normalized.filter((s) => s.disponible).length;

  const renderGroup = (title, Icon, list) => {
    if (list.length === 0) return null;
    return (
      <div>
        <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--mt-text-muted)]">
          <Icon className="h-3.5 w-3.5 text-[#1687A8]" />
          {title}
        </div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {list.map((slot) => {
            const isSelected = selectedSlot?.inicio === slot.inicio;
            return (
              <button
                key={slot.inicio}
                type="button"
                disabled={!slot.disponible}
                onClick={() => onSelectSlot(slot)}
                title={slot.motivo || (slot.disponible ? 'Disponible' : 'No disponible')}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all ${
                  isSelected
                    ? 'border-[#123B50] bg-[#123B50] text-white shadow-sm dark:border-[#1687A8] dark:bg-[#1687A8]'
                    : slot.disponible
                    ? 'border-[var(--mt-border)] bg-[var(--mt-surface)] text-[var(--mt-text)] hover:border-[#1687A8] hover:bg-[#E8F3F5]/70 dark:hover:bg-[#1687A8]/15'
                    : 'cursor-not-allowed border-[var(--mt-border)] bg-[var(--mt-surface-alt)] text-[var(--mt-text-muted)] line-through opacity-45'
                }`}
              >
                <Clock className="h-3.5 w-3.5 shrink-0" />
                <span>{slot.label || slot.inicio}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-[var(--mt-text-muted)]">
        <span>
          <strong className="text-[var(--mt-text)]">{availableCount}</strong> cupos disponibles
        </span>
        <span>Bloques en hora local</span>
      </div>

      {renderGroup('Jornada de la mañana', Sun, morningSlots)}
      {renderGroup('Jornada de la tarde', Sunset, afternoonSlots)}
    </div>
  );
}
