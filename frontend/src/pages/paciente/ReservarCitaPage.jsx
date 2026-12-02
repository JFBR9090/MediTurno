import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Search,
  ShieldAlert,
  Stethoscope,
  UserCheck,
} from 'lucide-react';
import { useMediTurno } from '../../context/MediTurnoContext';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { UserAvatar } from '../../components/common/UserAvatar';
import MiniCalendarioDesplegable from '../../components/citas/MiniCalendarioDesplegable';
import SelectorSlots from '../../components/citas/SelectorSlots';
import VoucherConfirmacion from '../../components/citas/VoucherConfirmacion';
import { getNextBusinessDateISO } from '../../utils/dateUtils';

const STEPS = [
  { id: 1, title: 'Especialidad' },
  { id: 2, title: 'Profesional' },
  { id: 3, title: 'Fecha y horario' },
  { id: 4, title: 'Confirmación' },
];

export function ReservarCitaPage() {
  const navigate = useNavigate();
  const { especialidades, medicos, crearCita, showToast } = useMediTurno();

  const [step, setStep] = useState(1);
  const [especialidadId, setEspecialidadId] = useState(null);
  const [busquedaMedico, setBusquedaMedico] = useState('');
  const [selectedMedicoId, setSelectedMedicoId] = useState(null);
  const [selectedDate, setSelectedDate] = useState(() => getNextBusinessDateISO(1));
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [motivoConsulta, setMotivoConsulta] = useState('');
  const [simularConflicto409, setSimularConflicto409] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [slotRefreshKey, setSlotRefreshKey] = useState(0);
  const [citaConfirmada, setCitaConfirmada] = useState(null);

  const medicosActivos = useMemo(() => medicos.filter((m) => m.activo), [medicos]);

  const medicosFiltrados = useMemo(() => {
    const q = busquedaMedico.trim().toLowerCase();
    return medicosActivos.filter((m) => {
      const matchEsp = !especialidadId || Number(m.especialidad_id) === Number(especialidadId);
      const matchQuery =
        !q ||
        m.nombre.toLowerCase().includes(q) ||
        (m.especialidad || m.especialidad_nombre || '').toLowerCase().includes(q) ||
        (m.consultorio || '').toLowerCase().includes(q);
      return matchEsp && matchQuery;
    });
  }, [medicosActivos, especialidadId, busquedaMedico]);

  const selectedEspecialidad = useMemo(
    () => especialidades.find((e) => Number(e.id) === Number(especialidadId)) || null,
    [especialidades, especialidadId]
  );

  const selectedMedico = useMemo(
    () => medicos.find((m) => Number(m.id) === Number(selectedMedicoId)) || null,
    [medicos, selectedMedicoId]
  );

  useEffect(() => {
    setSelectedSlot(null);
    setErrorMsg('');
  }, [selectedMedicoId, selectedDate]);

  const handleSelectEspecialidad = (id) => {
    setEspecialidadId(id);
    if (selectedMedico && Number(selectedMedico.especialidad_id) !== Number(id)) {
      setSelectedMedicoId(null);
    }
    setStep(2);
  };

  const handleSelectMedico = (medicoId) => {
    setSelectedMedicoId(medicoId);
    setStep(3);
  };

  const handleConfirmar = async (e) => {
    e.preventDefault();
    if (!selectedMedico || !selectedSlot) {
      setErrorMsg('Selecciona un profesional, una fecha y un horario disponible.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      const nuevaCita = await crearCita({
        medico: selectedMedico,
        fechaISO: selectedDate,
        slot: selectedSlot,
        motivoConsulta: motivoConsulta.trim() || 'Consulta médica general',
        simularConflicto: simularConflicto409,
      });
      setCitaConfirmada(nuevaCita);
      setSimularConflicto409(false);
    } catch (err) {
      const status = err.status || err.response?.status;
      if (status === 409) {
        const msg =
          'El horario seleccionado ya fue tomado por otro paciente. Actualizamos la disponibilidad.';
        setErrorMsg(msg);
        showToast({ type: 'error', title: 'Horario no disponible', message: msg });
        setSelectedSlot(null);
        setSlotRefreshKey((k) => k + 1);
        setStep(3);
      } else {
        setErrorMsg(err.message || 'No fue posible agendar la cita.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const resetWizard = () => {
    setCitaConfirmada(null);
    setStep(1);
    setEspecialidadId(null);
    setSelectedMedicoId(null);
    setSelectedSlot(null);
    setMotivoConsulta('');
    setErrorMsg('');
    setSimularConflicto409(false);
  };

  if (citaConfirmada) {
    return (
      <DashboardLayout
        title="Comprobante de Cita"
        subtitle="Tu reserva quedó registrada en el sistema."
      >
        <VoucherConfirmacion
          cita={citaConfirmada}
          onNuevaReserva={resetWizard}
          onIrMisCitas={() => navigate('/paciente/citas')}
        />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Reservar Cita Médica"
      subtitle="Completa los 4 pasos para agendar tu consulta con disponibilidad en tiempo real."
      actions={
        <button type="button" onClick={() => navigate('/paciente/citas')} className="btn-secondary">
          <ArrowLeft className="h-4 w-4" />
          Volver a Mis Citas
        </button>
      }
    >
      {/* Barra de progreso */}
      <div className="card-surface mb-6 px-5 py-4">
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {STEPS.map((item) => {
            const isCompleted = step > item.id;
            const isActive = step === item.id;
            const canJump =
              item.id === 1 ||
              (item.id === 2 && Boolean(especialidadId)) ||
              (item.id === 3 && Boolean(selectedMedicoId)) ||
              (item.id === 4 && Boolean(selectedMedicoId && selectedSlot));

            return (
              <li key={item.id}>
                <button
                  type="button"
                  disabled={!canJump}
                  onClick={() => canJump && setStep(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-all ${
                    isActive
                      ? 'border-[#1687A8] bg-[#E8F3F5]/70 dark:bg-[#1687A8]/15'
                      : isCompleted
                      ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/40 dark:bg-emerald-950/20'
                      : 'border-[var(--mt-border)] bg-[var(--mt-surface)] opacity-75'
                  } ${canJump ? 'cursor-pointer' : 'cursor-not-allowed'}`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                      isCompleted
                        ? 'bg-emerald-600 text-white'
                        : isActive
                        ? 'bg-[#123B50] text-white dark:bg-[#1687A8]'
                        : 'bg-[var(--mt-surface-alt)] text-[var(--mt-text-muted)]'
                    }`}
                  >
                    {isCompleted ? <Check className="h-3.5 w-3.5" /> : item.id}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--mt-text-muted)]">
                      Paso {item.id}
                    </p>
                    <p className="truncate text-xs font-semibold text-[var(--mt-text)]">
                      {item.title}
                    </p>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Layout principal + resumen lateral */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {/* PASO 1: Especialidad */}
          {step === 1 && (
            <section className="card-surface p-6">
              <div className="mb-5">
                <h2 className="font-heading text-lg font-bold text-[var(--mt-text)]">
                  1. Selecciona una especialidad médica
                </h2>
                <p className="mt-1 text-sm text-[var(--mt-text-muted)]">
                  Elige el área clínica que necesitas para ver los profesionales disponibles.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {especialidades.map((esp) => {
                  const selected = Number(especialidadId) === Number(esp.id);
                  const countMedicos = medicosActivos.filter(
                    (m) => Number(m.especialidad_id) === Number(esp.id)
                  ).length;
                  return (
                    <button
                      key={esp.id}
                      type="button"
                      onClick={() => handleSelectEspecialidad(esp.id)}
                      className={`group flex items-start justify-between gap-3 rounded-xl border p-4 text-left transition-all ${
                        selected
                          ? 'border-[#1687A8] bg-[#E8F3F5]/70 shadow-sm dark:bg-[#1687A8]/15'
                          : 'border-[var(--mt-border)] bg-[var(--mt-surface)] hover:border-[#1687A8]/60 hover:bg-[var(--mt-surface-alt)]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F3F5] text-[#1687A8] dark:bg-[#1687A8]/15 dark:text-[#2296B8]">
                          <Stethoscope className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-semibold text-[var(--mt-text)]">{esp.nombre}</p>
                          <p className="mt-0.5 text-xs text-[var(--mt-text-muted)]">
                            {countMedicos} {countMedicos === 1 ? 'profesional activo' : 'profesionales activos'}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="mt-1 h-4 w-4 text-[var(--mt-text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[#1687A8]" />
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setEspecialidadId(null);
                    setStep(2);
                  }}
                  className="text-xs font-semibold text-[#1687A8] hover:underline"
                >
                  Ver todos los profesionales sin filtrar
                </button>
              </div>
            </section>
          )}

          {/* PASO 2: Profesional */}
          {step === 2 && (
            <section className="card-surface p-6">
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-heading text-lg font-bold text-[var(--mt-text)]">
                    2. Elige tu profesional de salud
                  </h2>
                  <p className="mt-1 text-sm text-[var(--mt-text-muted)]">
                    {selectedEspecialidad
                      ? `Especialidad: ${selectedEspecialidad.nombre}`
                      : 'Mostrando todas las especialidades'}
                  </p>
                </div>
                <button type="button" onClick={() => setStep(1)} className="btn-secondary text-xs">
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Cambiar especialidad
                </button>
              </div>

              <div className="relative mb-4">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--mt-text-muted)]" />
                <input
                  type="text"
                  value={busquedaMedico}
                  onChange={(e) => setBusquedaMedico(e.target.value)}
                  placeholder="Buscar por nombre del médico o consultorio..."
                  className="input-field pl-10"
                />
              </div>

              {medicosFiltrados.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--mt-border-strong)] px-4 py-10 text-center text-sm text-[var(--mt-text-muted)]">
                  No se encontraron profesionales activos con ese filtro.
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {medicosFiltrados.map((medico) => {
                    const selected = Number(selectedMedicoId) === Number(medico.id);
                    return (
                      <button
                        key={medico.id}
                        type="button"
                        onClick={() => handleSelectMedico(medico.id)}
                        className={`flex items-start gap-3.5 rounded-xl border p-4 text-left transition-all ${
                          selected
                            ? 'border-[#1687A8] bg-[#E8F3F5]/70 shadow-sm dark:bg-[#1687A8]/15'
                            : 'border-[var(--mt-border)] bg-[var(--mt-surface)] hover:border-[#1687A8]/60 hover:bg-[var(--mt-surface-alt)]'
                        }`}
                      >
                        <UserAvatar nombre={medico.nombre} size="lg" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-[var(--mt-text)]">
                            {medico.nombre}
                          </p>
                          <p className="text-xs font-medium text-[#1687A8]">
                            {medico.especialidad || medico.especialidad_nombre || 'Medicina'}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--mt-text-muted)]">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5" />
                              {medico.consultorio || 'Consultorio asignado'}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              {medico.duracion_cita_defecto_min || 30} min
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* PASO 3: Fecha y horario */}
          {step === 3 && (
            <section className="card-surface p-6">
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-heading text-lg font-bold text-[var(--mt-text)]">
                    3. Selecciona fecha y horario
                  </h2>
                  <p className="mt-1 text-sm text-[var(--mt-text-muted)]">
                    Disponibilidad en vivo para {selectedMedico?.nombre}
                  </p>
                </div>
                <button type="button" onClick={() => setStep(2)} className="btn-secondary text-xs">
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Cambiar profesional
                </button>
              </div>

              {errorMsg && (
                <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="grid gap-6 md:grid-cols-12">
                <div className="md:col-span-5">
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[var(--mt-text-muted)]">
                    Fecha de consulta
                  </label>
                  <MiniCalendarioDesplegable
                    medicoId={selectedMedicoId}
                    selectedDate={selectedDate}
                    onSelectDate={setSelectedDate}
                    inline
                  />
                </div>

                <div className="md:col-span-7">
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[var(--mt-text-muted)]">
                    Horarios disponibles
                  </label>
                  <SelectorSlots
                    medicoId={selectedMedicoId}
                    fecha={selectedDate}
                    selectedSlot={selectedSlot}
                    onSelectSlot={setSelectedSlot}
                    refreshKey={slotRefreshKey}
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end border-t border-[var(--mt-border)] pt-4">
                <button
                  type="button"
                  disabled={!selectedSlot}
                  onClick={() => setStep(4)}
                  className="btn-primary"
                >
                  Continuar a confirmación
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </section>
          )}

          {/* PASO 4: Confirmación */}
          {step === 4 && (
            <form onSubmit={handleConfirmar} className="card-surface p-6">
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-heading text-lg font-bold text-[var(--mt-text)]">
                    4. Confirma los detalles de tu cita
                  </h2>
                  <p className="mt-1 text-sm text-[var(--mt-text-muted)]">
                    Revisa la información antes de finalizar la reserva.
                  </p>
                </div>
                <button type="button" onClick={() => setStep(3)} className="btn-secondary text-xs">
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Cambiar horario
                </button>
              </div>

              {errorMsg && (
                <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="motivo-consulta"
                    className="mb-1.5 block text-sm font-medium text-[var(--mt-text)]"
                  >
                    Motivo de consulta (opcional)
                  </label>
                  <textarea
                    id="motivo-consulta"
                    rows={3}
                    maxLength={280}
                    value={motivoConsulta}
                    onChange={(e) => setMotivoConsulta(e.target.value)}
                    placeholder="Ej. Control preventivo, dolor de cabeza recurrente, revisión de exámenes..."
                    className="input-field resize-none"
                  />
                  <p className="mt-1 text-right text-xs text-[var(--mt-text-muted)]">
                    {motivoConsulta.length}/280 caracteres
                  </p>
                </div>

                {/* Simulación de concurrencia 409 (herramienta de auditoría existente) */}
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 dark:border-amber-900/40 dark:bg-amber-950/20">
                  <input
                    type="checkbox"
                    checked={simularConflicto409}
                    onChange={(e) => setSimularConflicto409(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-[var(--mt-border-strong)] text-[#1687A8] focus:ring-[#1687A8]"
                  />
                  <div className="text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-amber-800 dark:text-amber-300">
                      <ShieldAlert className="h-3.5 w-3.5" />
                      Simular colisión de horario (HTTP 409)
                    </span>
                    <p className="mt-0.5 text-amber-700/90 dark:text-amber-400/80">
                      Prueba la protección contra reservas simultáneas de un mismo cupo.
                    </p>
                  </div>
                </label>
              </div>

              <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[var(--mt-border)] pt-4 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => setStep(3)} className="btn-secondary">
                  Volver atrás
                </button>
                <button type="submit" disabled={submitting} className="btn-primary">
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Confirmando reserva...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Confirmar Cita Médica
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Panel lateral sticky de resumen */}
        <aside className="lg:col-span-4">
          <div className="card-surface sticky top-24 p-5">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[var(--mt-text-muted)]">
              Resumen de tu reserva
            </h3>

            <div className="mt-4 space-y-4">
              <div className="flex items-start gap-3">
                <Stethoscope className="mt-0.5 h-4 w-4 shrink-0 text-[#1687A8]" />
                <div>
                  <p className="text-xs text-[var(--mt-text-muted)]">Especialidad</p>
                  <p className="text-sm font-semibold text-[var(--mt-text)]">
                    {selectedEspecialidad?.nombre ||
                      selectedMedico?.especialidad ||
                      selectedMedico?.especialidad_nombre ||
                      'Pendiente por elegir'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1687A8]" />
                <div>
                  <p className="text-xs text-[var(--mt-text-muted)]">Profesional</p>
                  <p className="text-sm font-semibold text-[var(--mt-text)]">
                    {selectedMedico?.nombre || 'Pendiente por elegir'}
                  </p>
                  {selectedMedico?.consultorio && (
                    <p className="text-xs text-[var(--mt-text-muted)]">
                      {selectedMedico.consultorio}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-[#1687A8]" />
                <div>
                  <p className="text-xs text-[var(--mt-text-muted)]">Fecha</p>
                  <p className="text-sm font-semibold capitalize text-[var(--mt-text)]">
                    {selectedDate
                      ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString('es-ES', {
                          weekday: 'short',
                          day: 'numeric',
                          month: 'long',
                        })
                      : 'Pendiente'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#1687A8]" />
                <div>
                  <p className="text-xs text-[var(--mt-text-muted)]">Horario</p>
                  <p className="text-sm font-semibold text-[var(--mt-text)]">
                    {selectedSlot
                      ? `${selectedSlot.label || selectedSlot.inicio}${
                          selectedSlot.fin ? ` – ${selectedSlot.fin}` : ''
                        }`
                      : 'Pendiente por elegir'}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface-alt)] p-3.5 text-xs text-[var(--mt-text-muted)]">
              Recuerda que puedes reprogramar o cancelar tu cita hasta 2 horas antes de la hora
              programada desde <strong className="text-[var(--mt-text)]">Mis Citas</strong>.
            </div>
          </div>
        </aside>
      </div>
    </DashboardLayout>
  );
}
