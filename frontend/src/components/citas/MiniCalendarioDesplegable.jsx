import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { formatDateLocalISO } from '../../utils/dateUtils';

const DIAS_SEMANA = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa', 'Do'];
const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

function parseISO(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function formatReadableDate(iso) {
  if (!iso) return 'Selecciona una fecha';
  const date = parseISO(iso);
  return date.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function MiniCalendarioDesplegable({
  medicoId,
  selectedDate,
  onSelectDate,
  disabled = false,
  inline = false,
}) {
  const [open, setOpen] = useState(inline);
  const [diasMap, setDiasMap] = useState({});
  const [maxLoadedISO, setMaxLoadedISO] = useState('');
  const [loading, setLoading] = useState(false);

  const initialCursor = useMemo(() => {
    const base = selectedDate ? parseISO(selectedDate) : new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  }, [selectedDate]);

  const [cursorMonth, setCursorMonth] = useState(initialCursor);

  useEffect(() => {
    if (selectedDate) {
      const parsed = parseISO(selectedDate);
      setCursorMonth(new Date(parsed.getFullYear(), parsed.getMonth(), 1));
    }
  }, [selectedDate]);

  useEffect(() => {
    if (!medicoId) {
      setDiasMap({});
      setMaxLoadedISO('');
      return;
    }

    let cancelled = false;
    async function cargarCalendario() {
      setLoading(true);
      try {
        const res = await apiRequest(`/horarios/${medicoId}/calendario?dias=21`);
        if (!cancelled && Array.isArray(res?.data)) {
          const map = {};
          let maxIso = '';
          res.data.forEach((item) => {
            const key = item.iso || item.fecha;
            if (key) {
              map[key] = item;
              if (!maxIso || key > maxIso) maxIso = key;
            }
          });
          setDiasMap(map);
          setMaxLoadedISO(maxIso);
        }
      } catch {
        if (!cancelled) {
          setDiasMap({});
          setMaxLoadedISO('');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    cargarCalendario();
    return () => {
      cancelled = true;
    };
  }, [medicoId]);

  const todayISO = useMemo(() => formatDateLocalISO(new Date()), []);

  const calendarDays = useMemo(() => {
    const year = cursorMonth.getFullYear();
    const month = cursorMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Lunes = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const hasCalendarData = Object.keys(diasMap).length > 0;

    const cells = [];
    for (let i = 0; i < startOffset; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateObj = new Date(year, month, day);
      const iso = formatDateLocalISO(dateObj);
      const info = diasMap[iso];
      const isPast = iso < todayISO;
      const isSunday = dateObj.getDay() === 0;
      const libres = info ? (info.slots_libres ?? info.disponibles ?? 0) : null;

      let status = 'unknown';
      if (isPast) {
        status = 'past';
      } else if (info) {
        status = libres > 0 ? 'available' : 'full';
      } else if (hasCalendarData && maxLoadedISO && iso <= maxLoadedISO) {
        status = 'off';
      } else if (isSunday) {
        status = 'off';
      }

      cells.push({
        day,
        iso,
        status,
        disponibles: libres,
      });
    }
    return cells;
  }, [cursorMonth, diasMap, maxLoadedISO, todayISO]);

  const calendarBody = (
    <div className="rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface)] p-4 shadow-[0_8px_24px_rgba(18,59,80,0.08)]">
      {/* Header del mes */}
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() =>
            setCursorMonth(
              new Date(cursorMonth.getFullYear(), cursorMonth.getMonth() - 1, 1)
            )
          }
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--mt-border)] text-[var(--mt-text-muted)] hover:bg-[var(--mt-surface-alt)] hover:text-[var(--mt-text)] transition-colors"
          aria-label="Mes anterior"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2">
          <span className="font-heading text-sm font-bold capitalize text-[var(--mt-text)]">
            {MESES[cursorMonth.getMonth()]} {cursorMonth.getFullYear()}
          </span>
          {loading && <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1687A8]" />}
        </div>

        <button
          type="button"
          onClick={() =>
            setCursorMonth(
              new Date(cursorMonth.getFullYear(), cursorMonth.getMonth() + 1, 1)
            )
          }
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--mt-border)] text-[var(--mt-text-muted)] hover:bg-[var(--mt-surface-alt)] hover:text-[var(--mt-text)] transition-colors"
          aria-label="Mes siguiente"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Días de semana */}
      <div className="mb-1.5 grid grid-cols-7 gap-1 text-center">
        {DIAS_SEMANA.map((d) => (
          <span
            key={d}
            className="py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--mt-text-muted)]"
          >
            {d}
          </span>
        ))}
      </div>

      {/* Grilla */}
      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((cell, idx) => {
          if (!cell) return <div key={`empty-${idx}`} className="h-9" />;

          const isSelected = cell.iso === selectedDate;
          const isToday = cell.iso === todayISO;
          const isDisabled = cell.status === 'past' || cell.status === 'off' || cell.status === 'full';

          return (
            <button
              key={cell.iso}
              type="button"
              disabled={isDisabled}
              onClick={() => {
                onSelectDate(cell.iso);
                if (!inline) setOpen(false);
              }}
              title={
                cell.disponibles !== null
                  ? `${cell.disponibles} horarios disponibles`
                  : cell.iso
              }
              className={`relative flex h-9 flex-col items-center justify-center rounded-lg text-xs font-semibold transition-all ${
                isSelected
                  ? 'bg-[#123B50] text-white shadow-sm dark:bg-[#1687A8]'
                  : isDisabled
                  ? 'cursor-not-allowed text-[var(--mt-text-muted)] opacity-35'
                  : 'text-[var(--mt-text)] hover:bg-[#E8F3F5] hover:text-[#123B50] dark:hover:bg-[#1687A8]/15 dark:hover:text-[#F1F5F8]'
              } ${isToday && !isSelected ? 'ring-1 ring-[#1687A8]' : ''}`}
            >
              <span>{cell.day}</span>
              {cell.status === 'available' && !isSelected && (
                <span className="mt-0.5 h-1 w-1 rounded-full bg-emerald-500" />
              )}
              {cell.status === 'full' && (
                <span className="mt-0.5 h-1 w-1 rounded-full bg-amber-500" />
              )}
            </button>
          );
        })}
      </div>

      {/* Leyenda */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--mt-border)] pt-2.5 text-[11px] text-[var(--mt-text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Con cupos
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-amber-500" />
          Sin cupos
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[var(--mt-border-strong)]" />
          No laboral
        </span>
      </div>
    </div>
  );

  if (inline) {
    return calendarBody;
  }

  return (
    <div className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className="input-field flex items-center justify-between text-left"
      >
        <span className="flex items-center gap-2.5 truncate">
          <CalendarDays className="h-4 w-4 shrink-0 text-[#1687A8]" />
          <span className="capitalize truncate">{formatReadableDate(selectedDate)}</span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[var(--mt-text-muted)] transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div className="mt-2">
          {calendarBody}
        </div>
      )}
    </div>
  );
}
