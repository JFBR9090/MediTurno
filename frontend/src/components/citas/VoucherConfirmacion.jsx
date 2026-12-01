import { CalendarCheck2, CalendarDays, CheckCircle2, Clock, MapPin, Stethoscope, User } from 'lucide-react';

export default function VoucherConfirmacion({ cita, onNuevaReserva, onIrMisCitas }) {
  if (!cita) return null;

  const fechaLegible = cita.fecha
    ? new Date(`${cita.fecha}T00:00:00`).toLocaleDateString('es-ES', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '';

  return (
    <div className="mx-auto max-w-2xl animate-fade-in-up">
      <div className="card-surface overflow-hidden">
        {/* Cabecera de confirmación */}
        <div className="border-b border-[var(--mt-border)] bg-[#E8F3F5]/60 px-6 py-6 text-center dark:bg-[#1687A8]/10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Reserva confirmada
          </p>
          <h2 className="mt-1 font-heading text-2xl font-bold text-[var(--mt-text)]">
            Tu cita médica fue agendada
          </h2>
          <p className="mt-1 text-sm text-[var(--mt-text-muted)]">
            Código de comprobante{' '}
            <span className="font-mono font-bold text-[#123B50] dark:text-[#2296B8]">
              {cita.codigo_cita || `#${cita.id}`}
            </span>
          </p>
        </div>

        {/* Detalle estructurado */}
        <div className="divide-y divide-[var(--mt-border)] px-6">
          <div className="flex items-start gap-3.5 py-4">
            <User className="mt-0.5 h-4 w-4 shrink-0 text-[#1687A8]" />
            <div>
              <p className="text-xs font-medium text-[var(--mt-text-muted)]">Profesional</p>
              <p className="text-sm font-semibold text-[var(--mt-text)]">
                {cita.medico_nombre || 'Médico asignado'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 py-4">
            <Stethoscope className="mt-0.5 h-4 w-4 shrink-0 text-[#1687A8]" />
            <div>
              <p className="text-xs font-medium text-[var(--mt-text-muted)]">Especialidad</p>
              <p className="text-sm font-semibold text-[var(--mt-text)]">
                {cita.especialidad_nombre || 'Consulta médica'}
              </p>
            </div>
          </div>

          <div className="grid gap-4 py-4 sm:grid-cols-2">
            <div className="flex items-start gap-3.5">
              <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-[#1687A8]" />
              <div>
                <p className="text-xs font-medium text-[var(--mt-text-muted)]">Fecha</p>
                <p className="text-sm font-semibold capitalize text-[var(--mt-text)]">
                  {fechaLegible}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#1687A8]" />
              <div>
                <p className="text-xs font-medium text-[var(--mt-text-muted)]">Horario</p>
                <p className="text-sm font-semibold text-[var(--mt-text)]">
                  {cita.hora_inicio?.slice(0, 5)} – {cita.hora_fin?.slice(0, 5)}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3.5 py-4">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1687A8]" />
            <div>
              <p className="text-xs font-medium text-[var(--mt-text-muted)]">Consultorio</p>
              <p className="text-sm font-semibold text-[var(--mt-text)]">
                {cita.consultorio || 'Por confirmar en recepción'}
              </p>
            </div>
          </div>

          {cita.motivo_consulta && (
            <div className="py-4">
              <p className="text-xs font-medium text-[var(--mt-text-muted)]">Motivo de consulta</p>
              <p className="mt-1 text-sm text-[var(--mt-text)]">{cita.motivo_consulta}</p>
            </div>
          )}
        </div>

        {/* Acciones */}
        <div className="flex flex-col-reverse gap-3 border-t border-[var(--mt-border)] bg-[var(--mt-surface-alt)] px-6 py-4 sm:flex-row sm:justify-end">
          <button type="button" onClick={onNuevaReserva} className="btn-secondary">
            Reservar otra cita
          </button>
          <button type="button" onClick={onIrMisCitas} className="btn-primary">
            <CalendarCheck2 className="h-4 w-4" />
            Ir a Mis Citas
          </button>
        </div>
      </div>
    </div>
  );
}
