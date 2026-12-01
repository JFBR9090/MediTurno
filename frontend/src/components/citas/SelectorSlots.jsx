import { useEffect, useState } from 'react';
import { CalendarDays, Clock, Sparkles } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { SkeletonLoader } from '../common/SkeletonLoader';
import { MiniCalendarioDesplegable } from './MiniCalendarioDesplegable';

export function SelectorSlots({
  medico,
  selectedDate,
  onSelectDate,
  selectedSlot,
  onSelectSlot,
  refreshKey = 0,
}) {
  const [availableDates, setAvailableDates] = useState([]);
  const [slotsForSelectedDate, setSlotsForSelectedDate] = useState([]);
  const [loadingCalendar, setLoadingCalendar] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);

  // 1. Generar calendario de días hábiles desde Laravel (AgendaDisponibilidadService)
  useEffect(() => {
    if (!medico?.id) return undefined;
    let cancelled = false;
    setLoadingCalendar(true);

    apiRequest(`/horarios/${medico.id}/calendario?dias=10`)
      .then((res) => {
        if (cancelled) return;
        const days = res?.data || [];
        setAvailableDates(days);
        if (days.length > 0) {
          const valid = days.some((d) => d.iso === selectedDate);
          if (!valid) {
            onSelectDate(days[0].iso);
          }
        }
      })
      .catch(() => {
        if (!cancelled) setAvailableDates([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingCalendar(false);
      });

    return () => {
      cancelled = true;
    };
  }, [medico?.id, refreshKey]);

  // 2. Consultar disponibilidad de slots desde MySQL para la fecha elegida
  useEffect(() => {
    if (!medico?.id || !selectedDate) return undefined;
    let cancelled = false;
    setLoadingSlots(true);

    apiRequest(`/horarios/${medico.id}/disponibilidad?fecha=${selectedDate}`)
      .then((res) => {
        if (!cancelled) {
          setSlotsForSelectedDate(res?.data || []);
        }
      })
      .catch(() => {
        if (!cancelled) setSlotsForSelectedDate([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });

    return () => {
      cancelled = true;
    };
  }, [medico?.id, selectedDate, refreshKey]);

  const freeSlotsCount = slotsForSelectedDate.filter((s) => s.libre).length;
  const nextAvailableDate =
    freeSlotsCount === 0
      ? availableDates.find((d) => d.iso !== selectedDate && d.slots_libres > 0)
      : null;

  return (
    <div className="space-y-6">
      {/* Calendario de fechas hábiles + Mini Calendario Desplegable */}
      <div>
        <div className="mb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <label className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#0F172A] dark:text-[#F1F5F9]">
              <CalendarDays className="h-4 w-4 text-[#0F172A] dark:text-[#38BDF8]" />
              3. Selecciona una fecha hábil
            </label>
            <p className="text-[11px] font-mono text-[#475569] dark:text-[#94A3B8]">
              Agenda médica sincronizada con MySQL
            </p>
          </div>

          {/* Mini Calendario Desplegable interactivo */}
          <MiniCalendarioDesplegable
            selectedDate={selectedDate}
            onSelectDate={onSelectDate}
            onSelectSlot={onSelectSlot}
          />
        </div>

        {/* Carrusel / Franja de accesos rápidos a fechas hábiles */}
        {loadingCalendar && availableDates.length === 0 ? (
          <SkeletonLoader variant="slots" />
        ) : (
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
            {availableDates.map((d) => {
              const isSelected = d.iso === selectedDate;
              return (
                <button
                  key={d.iso}
                  type="button"
                  onClick={() => {
                    onSelectDate(d.iso);
                    onSelectSlot(null);
                  }}
                  className={`flex flex-col items-center justify-center rounded-2xl border px-3 py-2.5 text-center transition-all ${
                    isSelected
                      ? 'border-[#0284C7] bg-[#0284C7] text-[#FFFFFF] dark:border-[#38BDF8] dark:bg-[#38BDF8] dark:text-[#0B1120] shadow-sm'
                      : 'border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A] hover:border-[#E2E8F0] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F1F5F9] dark:hover:border-[#38BDF8]'
                  }`}
                >
                  <span
                    className={`text-[10px] font-mono uppercase ${
                      isSelected
                        ? 'text-[#38BDF8] dark:text-[#0B1120] font-semibold'
                        : 'text-[#475569] dark:text-[#94A3B8]'
                    }`}
                  >
                    {d.isToday ? 'Hoy' : d.dayName}
                  </span>
                  <span className="mt-0.5 text-base font-mono font-medium leading-none">
                    {d.dayNum}
                  </span>
                  <span
                    className={`mt-0.5 text-[10px] font-mono capitalize ${
                      isSelected
                        ? 'text-[#FFFFFF]/80 dark:text-[#0B1120]/80'
                        : 'text-[#475569] dark:text-[#94A3B8]'
                    }`}
                  >
                    {d.monthShort}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Cuadrícula de Slots Horarios */}
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#0F172A] dark:text-[#F1F5F9]">
            <Clock className="h-4 w-4 text-[#0F172A] dark:text-[#38BDF8]" />
            4. Elige una franja horaria ({medico?.duracion_cita_defecto_min || 30} min)
          </label>
          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="inline-flex items-center gap-1.5 text-[#0F172A] dark:text-[#38BDF8]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#38BDF8] border border-[#0284C7] dark:border-[#38BDF8]" />
              Disponible
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#475569] dark:text-[#94A3B8]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#FFFFFF] border border-[#E2E8F0] dark:bg-[#334155] dark:border-[#3a5e30]" />
              Ocupada
            </span>
          </div>
        </div>

        {loadingSlots ? (
          <SkeletonLoader variant="slots" />
        ) : freeSlotsCount === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#E2E8F0] dark:border-[#334155] bg-[#FFFFFF]/60 dark:bg-[#1E293B]/50 p-6 text-center">
            <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
              No hay horarios disponibles para esta fecha
            </p>
            <p className="mt-1 text-xs text-[#475569] dark:text-[#94A3B8]">
              Todos los turnos del día ya pasaron, están bloqueados o fueron reservados.
            </p>
            {nextAvailableDate && (
              <button
                type="button"
                onClick={() => {
                  onSelectDate(nextAvailableDate.iso);
                  onSelectSlot(null);
                }}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#0284C7] dark:border-[#38BDF8] bg-[#F8FAFC] dark:bg-[#0284C7] px-4 py-2 text-xs font-mono text-[#0F172A] dark:text-[#38BDF8] hover:bg-[#FFFFFF] dark:hover:bg-[#334155] transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#38BDF8]" />
                Saltar al próximo turno disponible: {nextAvailableDate.dayName}{' '}
                {nextAvailableDate.dayNum} {nextAvailableDate.monthShort}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {slotsForSelectedDate.map((slot) => {
              const isSelected = selectedSlot?.inicio === slot.inicio;

              if (!slot.libre) {
                return (
                  <button
                    key={slot.inicio}
                    type="button"
                    disabled
                    title={`Franja no disponible (${slot.motivo})`}
                    className="flex flex-col items-center justify-center rounded-full border border-[#E2E8F0] bg-[#FFFFFF] dark:border-[#334155] dark:bg-[#1E293B] px-3 py-2 text-xs font-mono text-[#475569]/60 dark:text-[#94A3B8]/50 cursor-not-allowed"
                  >
                    <span className="line-through">{slot.label}</span>
                    <span className="text-[9px] text-[#475569] dark:text-[#94A3B8]">{slot.motivo}</span>
                  </button>
                );
              }

              return (
                <button
                  key={slot.inicio}
                  type="button"
                  onClick={() => onSelectSlot(slot)}
                  className={`flex flex-col items-center justify-center rounded-full border px-3 py-2 text-xs font-mono transition-all ${
                    isSelected
                      ? 'border-[#0284C7] bg-[#0284C7] text-[#FFFFFF] dark:border-[#38BDF8] dark:bg-[#38BDF8] dark:text-[#0B1120] shadow-sm'
                      : 'border-[#0284C7]/30 bg-[#F8FAFC] text-[#0F172A] hover:bg-[#38BDF8]/30 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F1F5F9] dark:hover:border-[#38BDF8]/60'
                  }`}
                >
                  <span className="font-medium">{slot.label}</span>
                  <span
                    className={`text-[9px] ${
                      isSelected ? 'text-[#38BDF8] dark:text-[#0B1120]' : 'text-[#475569] dark:text-[#94A3B8]'
                    }`}
                  >
                    {isSelected ? 'Seleccionado' : 'Libre'}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
