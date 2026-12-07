import { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Loader2,
  MapPin,
  Search,
  UserX,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useMediTurno } from '../../context/MediTurnoContext';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Drawer } from '../../components/ui/Drawer';
import { UserAvatar } from '../../components/common/UserAvatar';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDateLocalISO } from '../../utils/dateUtils';

const DIAS_CORTO = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa', 'Do'];
const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

function parseISO(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function addDaysISO(iso, delta) {
  const d = parseISO(iso);
  d.setDate(d.getDate() + delta);
  return formatDateLocalISO(d);
}

function getMondayISO(iso) {
  const d = parseISO(iso);
  const diff = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - diff);
  return formatDateLocalISO(d);
}

export function AgendaMedicoPage() {
  const { user } = useAuth();
  const { citas, actualizarEstadoCitaMedico, loadingData } = useMediTurno();

  const todayISO = useMemo(() => formatDateLocalISO(new Date()), []);
  const [selectedDate, setSelectedDate] = useState(todayISO);
  const [vista, setVista] = useState('dia'); // 'dia' | 'semana' | 'mes'
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [selectedCita, setSelectedCita] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const [calendarMonth, setCalendarMonth] = useState(() => {
    const d = parseISO(todayISO);
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  // Filtrado por búsqueda y estado (para vistas y resultados globales)
  const filtroActivo = busqueda.trim() !== '' || filtroEstado !== 'todos';

  const citasFiltradasGlobal = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return citas
      .filter((c) => {
        const matchEstado = filtroEstado === 'todos' || c.estado === filtroEstado;
        const matchQuery =
          !q ||
          (c.paciente_nombre || '').toLowerCase().includes(q) ||
          (c.paciente_documento || '').toLowerCase().includes(q) ||
          (c.codigo_cita || c.codigo_reserva || '').toLowerCase().includes(q) ||
          (c.motivo_consulta || '').toLowerCase().includes(q);
        return matchEstado && matchQuery;
      })
      .sort((a, b) => {
        const fechaCmp = (a.fecha || '').localeCompare(b.fecha || '');
        if (fechaCmp !== 0) return fechaCmp;
        return (a.hora_inicio || '').localeCompare(b.hora_inicio || '');
      });
  }, [citas, busqueda, filtroEstado]);

  // Citas del día seleccionado
  const citasDelDia = useMemo(() => {
    return citasFiltradasGlobal
      .filter((c) => c.fecha === selectedDate)
      .sort((a, b) => (a.hora_inicio || '').localeCompare(b.hora_inicio || ''));
  }, [citasFiltradasGlobal, selectedDate]);

  // Días de la semana actual (Lun - Dom)
  const weekDays = useMemo(() => {
    const monday = getMondayISO(selectedDate);
    return Array.from({ length: 7 }, (_, i) => {
      const iso = addDaysISO(monday, i);
      const dateObj = parseISO(iso);
      const dayCitas = citasFiltradasGlobal
        .filter((c) => c.fecha === iso)
        .sort((a, b) => (a.hora_inicio || '').localeCompare(b.hora_inicio || ''));
      return {
        iso,
        label: dateObj.toLocaleDateString('es-ES', { weekday: 'short' }),
        dayNum: dateObj.getDate(),
        citas: dayCitas,
      };
    });
  }, [selectedDate, citasFiltradasGlobal]);

  // Celdas del mes actual (para vista Mes y mini calendario)
  const monthCells = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const first = new Date(year, month, 1);
    const offset = (first.getDay() + 6) % 7;
    const total = new Date(year, month + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < offset; i += 1) cells.push(null);
    for (let d = 1; d <= total; d += 1) {
      const iso = formatDateLocalISO(new Date(year, month, d));
      const dayCitas = citasFiltradasGlobal.filter((c) => c.fecha === iso);
      cells.push({ day: d, iso, citas: dayCitas });
    }
    return cells;
  }, [calendarMonth, citasFiltradasGlobal]);

  // Resumen del día seleccionado (sin filtrar por estado para reflejar el panorama real del día)
  const resumenDia = useMemo(() => {
    const raw = citas.filter((c) => c.fecha === selectedDate);
    return {
      total: raw.length,
      pendientes: raw.filter((c) => c.estado === 'programada' || c.estado === 'confirmada').length,
      completadas: raw.filter((c) => c.estado === 'completada').length,
      noAsistio: raw.filter((c) => c.estado === 'no_asistio').length,
    };
  }, [citas, selectedDate]);

  const handleSelectDate = (iso) => {
    setSelectedDate(iso);
    const parsed = parseISO(iso);
    setCalendarMonth(new Date(parsed.getFullYear(), parsed.getMonth(), 1));
  };

  const handleTransition = async (citaId, nuevoEstado) => {
    setUpdatingId(citaId);
    try {
      const updated = await actualizarEstadoCitaMedico(citaId, nuevoEstado);
      if (selectedCita && selectedCita.id === citaId) {
        setSelectedCita(updated || { ...selectedCita, estado: nuevoEstado });
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const fechaLegible = useMemo(() => {
    return parseISO(selectedDate).toLocaleDateString('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }, [selectedDate]);

  const canMarkAttendance = (estado) => estado === 'programada' || estado === 'confirmada';

  return (
    <DashboardLayout
      title={`Agenda Clínica · ${user?.nombre || 'Profesional'}`}
      subtitle="Organiza tus consultas por día, semana o mes y registra el estado de atención."
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleSelectDate(todayISO)}
            className="btn-secondary text-xs"
          >
            <CalendarDays className="h-3.5 w-3.5" />
            Hoy
          </button>
          <div className="inline-flex rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface)] p-1">
            {[
              { id: 'dia', label: 'Día' },
              { id: 'semana', label: 'Semana' },
              { id: 'mes', label: 'Mes' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setVista(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  vista === tab.id
                    ? 'bg-[#123B50] text-white dark:bg-[#1687A8]'
                    : 'text-[var(--mt-text-muted)] hover:text-[var(--mt-text)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      }
    >
      {/* KPIs rápidos del día */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="card-surface p-4">
          <p className="text-xs font-medium text-[var(--mt-text-muted)]">Citas del día</p>
          <p className="mt-1 font-heading text-2xl font-bold text-[var(--mt-text)]">
            {resumenDia.total}
          </p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs font-medium text-[var(--mt-text-muted)]">Por atender</p>
          <p className="mt-1 font-heading text-2xl font-bold text-amber-600 dark:text-amber-400">
            {resumenDia.pendientes}
          </p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs font-medium text-[var(--mt-text-muted)]">Completadas</p>
          <p className="mt-1 font-heading text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {resumenDia.completadas}
          </p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs font-medium text-[var(--mt-text-muted)]">Inasistencias</p>
          <p className="mt-1 font-heading text-2xl font-bold text-[var(--mt-text-muted)]">
            {resumenDia.noAsistio}
          </p>
        </div>
      </div>

      {/* Contenido principal: Mini-calendario lateral + Agenda */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Sidebar izquierda */}
        <aside className="space-y-4 lg:col-span-4 xl:col-span-3">
          <div className="card-surface p-4">
            <div className="mb-3 flex items-center justify-between">
              <button
                type="button"
                onClick={() =>
                  setCalendarMonth(
                    new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1)
                  )
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--mt-border)] text-[var(--mt-text-muted)] hover:bg-[var(--mt-surface-alt)]"
                aria-label="Mes anterior"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-heading text-sm font-bold capitalize text-[var(--mt-text)]">
                {MESES[calendarMonth.getMonth()]} {calendarMonth.getFullYear()}
              </span>
              <button
                type="button"
                onClick={() =>
                  setCalendarMonth(
                    new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1)
                  )
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--mt-border)] text-[var(--mt-text-muted)] hover:bg-[var(--mt-surface-alt)]"
                aria-label="Mes siguiente"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-1 grid grid-cols-7 gap-1 text-center">
              {DIAS_CORTO.map((d) => (
                <span key={d} className="text-[11px] font-semibold text-[var(--mt-text-muted)]">
                  {d}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {monthCells.map((cell, idx) => {
                if (!cell) return <div key={`empty-${idx}`} className="h-8" />;
                const isSelected = cell.iso === selectedDate;
                const isToday = cell.iso === todayISO;
                const hasCitas = cell.citas.length > 0;
                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => handleSelectDate(cell.iso)}
                    className={`relative flex h-8 flex-col items-center justify-center rounded-lg text-xs font-semibold transition-colors ${
                      isSelected
                        ? 'bg-[#123B50] text-white dark:bg-[#1687A8]'
                        : 'text-[var(--mt-text)] hover:bg-[#E8F3F5] dark:hover:bg-[#1687A8]/15'
                    } ${isToday && !isSelected ? 'ring-1 ring-[#1687A8]' : ''}`}
                  >
                    <span>{cell.day}</span>
                    {hasCitas && !isSelected && (
                      <span className="mt-0.5 h-1 w-1 rounded-full bg-[#1687A8]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filtros rápidos */}
          <div className="card-surface space-y-3 p-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--mt-text-muted)]">
                Buscar paciente
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--mt-text-muted)]" />
                <input
                  type="text"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Nombre, código o motivo..."
                  className="input-field pl-9 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--mt-text-muted)]">
                Estado
              </label>
              <select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
                className="input-field text-xs"
              >
                <option value="todos">Todos los estados</option>
                <option value="programada">Programada</option>
                <option value="confirmada">Confirmada</option>
                <option value="completada">Completada</option>
                <option value="no_asistio">No asistió</option>
                <option value="cancelada">Cancelada</option>
              </select>
            </div>

            {filtroActivo && (
              <button
                type="button"
                onClick={() => {
                  setBusqueda('');
                  setFiltroEstado('todos');
                }}
                className="btn-secondary w-full py-1.5 text-xs"
              >
                Limpiar filtros ({citasFiltradasGlobal.length} resultado{citasFiltradasGlobal.length === 1 ? '' : 's'})
              </button>
            )}
          </div>
        </aside>

        {/* Área principal */}
        <section className="lg:col-span-8 xl:col-span-9">
          <div className="card-surface overflow-hidden">
            {/* Barra de navegación temporal */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--mt-border)] px-5 py-4">
              <div>
                <h2 className="font-heading text-base font-bold capitalize text-[var(--mt-text)]">
                  {filtroActivo
                    ? 'Resultados en toda tu agenda'
                    : vista === 'mes'
                      ? `${MESES[calendarMonth.getMonth()]} ${calendarMonth.getFullYear()}`
                      : fechaLegible}
                </h2>
                <p className="text-xs text-[var(--mt-text-muted)]">
                  {filtroActivo
                    ? `${citasFiltradasGlobal.length} cita(s) coinciden con tu búsqueda o estado`
                    : (
                      <>
                        {vista === 'dia' && `${citasDelDia.length} citas en agenda`}
                        {vista === 'semana' && 'Vista semanal de lunes a domingo'}
                        {vista === 'mes' && 'Haz clic en un día para ver su detalle'}
                      </>
                    )}
                </p>
              </div>

              {!filtroActivo && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectDate(addDaysISO(selectedDate, vista === 'semana' ? -7 : -1))
                    }
                    className="btn-secondary px-2.5 py-1.5 text-xs"
                    aria-label="Periodo anterior"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectDate(addDaysISO(selectedDate, vista === 'semana' ? 7 : 1))
                    }
                    className="btn-secondary px-2.5 py-1.5 text-xs"
                    aria-label="Periodo siguiente"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            {/* RESULTADOS GLOBALES DE BÚSQUEDA / ESTADO */}
            {filtroActivo && (
              <div className="divide-y divide-[var(--mt-border)]">
                {loadingData ? (
                  <div className="flex items-center justify-center gap-2 py-14 text-sm text-[var(--mt-text-muted)]">
                    <Loader2 className="h-4 w-4 animate-spin text-[#1687A8]" />
                    Buscando citas...
                  </div>
                ) : citasFiltradasGlobal.length === 0 ? (
                  <div className="p-6">
                    <EmptyState
                      icon={Search}
                      title="Sin coincidencias en tu agenda"
                      description="No hay consultas que coincidan con el paciente o estado seleccionado."
                      actionLabel="Limpiar filtros"
                      onAction={() => {
                        setBusqueda('');
                        setFiltroEstado('todos');
                      }}
                    />
                  </div>
                ) : (
                  citasFiltradasGlobal.map((cita) => (
                    <div
                      key={cita.id}
                      onClick={() => setSelectedCita(cita)}
                      className="flex cursor-pointer flex-col gap-3 px-5 py-4 transition-colors hover:bg-[var(--mt-surface-alt)] sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="flex w-28 shrink-0 flex-col items-center justify-center rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface-alt)] px-2 py-2 text-center">
                          <span className="text-[11px] font-semibold text-[var(--mt-text-muted)]">
                            {cita.fecha}
                          </span>
                          <span className="text-sm font-bold text-[#123B50] dark:text-[#2296B8]">
                            {cita.hora_inicio?.slice(0, 5)}
                          </span>
                        </div>

                        <UserAvatar nombre={cita.paciente_nombre || 'Paciente'} size="md" />

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-[var(--mt-text)]">
                              {cita.paciente_nombre || 'Paciente'}
                            </p>
                            <StatusBadge estado={cita.estado} />
                          </div>
                          <p className="mt-1 line-clamp-1 text-xs text-[var(--mt-text-muted)]">
                            {cita.motivo_consulta || 'Consulta médica general'}
                          </p>
                          <p className="mt-0.5 text-[11px] font-mono text-[var(--mt-text-muted)]">
                            {cita.codigo_cita || cita.codigo_reserva || `#${cita.id}`} · {cita.paciente_documento || ''}
                          </p>
                        </div>
                      </div>

                      <div
                        className="flex flex-wrap items-center gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (cita.fecha) handleSelectDate(cita.fecha);
                            setBusqueda('');
                            setFiltroEstado('todos');
                            setVista('dia');
                          }}
                          className="btn-secondary px-3 py-1.5 text-xs"
                        >
                          Ir al día
                        </button>
                        {canMarkAttendance(cita.estado) && (
                          <>
                            <button
                              type="button"
                              disabled={updatingId === cita.id}
                              onClick={() => handleTransition(cita.id, 'completada')}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900/40 dark:bg-emerald-950/30 dark:text-emerald-300"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Completada
                            </button>
                            <button
                              type="button"
                              disabled={updatingId === cita.id}
                              onClick={() => handleTransition(cita.id, 'no_asistio')}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--mt-border)] bg-[var(--mt-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--mt-text-muted)] hover:bg-[var(--mt-surface-alt)] hover:text-[var(--mt-text)]"
                            >
                              <UserX className="h-3.5 w-3.5" />
                              No asistió
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* VISTA DÍA */}
            {!filtroActivo && vista === 'dia' && (
              <div className="divide-y divide-[var(--mt-border)]">
                {loadingData ? (
                  <div className="flex items-center justify-center gap-2 py-14 text-sm text-[var(--mt-text-muted)]">
                    <Loader2 className="h-4 w-4 animate-spin text-[#1687A8]" />
                    Cargando agenda...
                  </div>
                ) : citasDelDia.length === 0 ? (
                  <div className="p-6">
                    <EmptyState
                      icon={CalendarIcon}
                      title="Sin citas para esta fecha"
                      description="No hay consultas registradas con los filtros actuales para este día."
                    />
                  </div>
                ) : (
                  citasDelDia.map((cita) => (
                    <div
                      key={cita.id}
                      onClick={() => setSelectedCita(cita)}
                      className="flex cursor-pointer flex-col gap-3 px-5 py-4 transition-colors hover:bg-[var(--mt-surface-alt)] sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="flex w-20 shrink-0 flex-col items-center justify-center rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface-alt)] px-2 py-2 text-center">
                          <span className="text-sm font-bold text-[#123B50] dark:text-[#2296B8]">
                            {cita.hora_inicio?.slice(0, 5)}
                          </span>
                          <span className="text-[11px] text-[var(--mt-text-muted)]">
                            {cita.hora_fin?.slice(0, 5)}
                          </span>
                        </div>

                        <UserAvatar nombre={cita.paciente_nombre || 'Paciente'} size="md" />

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-[var(--mt-text)]">
                              {cita.paciente_nombre || 'Paciente'}
                            </p>
                            <StatusBadge estado={cita.estado} />
                          </div>
                          <p className="mt-1 line-clamp-1 text-xs text-[var(--mt-text-muted)]">
                            {cita.motivo_consulta || 'Consulta médica general'}
                          </p>
                          <p className="mt-0.5 text-[11px] font-mono text-[var(--mt-text-muted)]">
                            {cita.codigo_cita || `#${cita.id}`} · {cita.consultorio || 'Consultorio'}
                          </p>
                        </div>
                      </div>

                      <div
                        className="flex flex-wrap items-center gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {canMarkAttendance(cita.estado) ? (
                          <>
                            <button
                              type="button"
                              disabled={updatingId === cita.id}
                              onClick={() => handleTransition(cita.id, 'completada')}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900/40 dark:bg-emerald-950/30 dark:text-emerald-300"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Completada
                            </button>
                            <button
                              type="button"
                              disabled={updatingId === cita.id}
                              onClick={() => handleTransition(cita.id, 'no_asistio')}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--mt-border)] bg-[var(--mt-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--mt-text-muted)] hover:bg-[var(--mt-surface-alt)] hover:text-[var(--mt-text)]"
                            >
                              <UserX className="h-3.5 w-3.5" />
                              No asistió
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setSelectedCita(cita)}
                            className="btn-secondary px-3 py-1.5 text-xs"
                          >
                            Ver detalle
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* VISTA SEMANA */}
            {!filtroActivo && vista === 'semana' && (
              <div className="grid divide-y divide-[var(--mt-border)] sm:grid-cols-7 sm:divide-x sm:divide-y-0">
                {weekDays.map((day) => {
                  const isSelected = day.iso === selectedDate;
                  return (
                    <div
                      key={day.iso}
                      className={`min-h-[260px] p-3 ${
                        isSelected ? 'bg-[#E8F3F5]/35 dark:bg-[#1687A8]/10' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectDate(day.iso)}
                        className="mb-3 flex w-full items-center justify-between rounded-lg px-2 py-1 text-left hover:bg-[var(--mt-surface-alt)]"
                      >
                        <span className="text-xs font-semibold capitalize text-[var(--mt-text-muted)]">
                          {day.label}
                        </span>
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold ${
                            day.iso === todayISO
                              ? 'bg-[#1687A8] text-white'
                              : 'text-[var(--mt-text)]'
                          }`}
                        >
                          {day.dayNum}
                        </span>
                      </button>

                      <div className="space-y-1.5">
                        {day.citas.length === 0 ? (
                          <p className="px-1 text-[11px] text-[var(--mt-text-muted)] opacity-60">
                            Sin citas
                          </p>
                        ) : (
                          day.citas.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => setSelectedCita(c)}
                              className="w-full rounded-lg border border-[var(--mt-border)] bg-[var(--mt-surface)] p-2 text-left transition-colors hover:border-[#1687A8]"
                            >
                              <p className="text-[11px] font-bold text-[#123B50] dark:text-[#2296B8]">
                                {c.hora_inicio?.slice(0, 5)}
                              </p>
                              <p className="truncate text-xs font-medium text-[var(--mt-text)]">
                                {c.paciente_nombre}
                              </p>
                              <div className="mt-1">
                                <StatusBadge estado={c.estado} />
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* VISTA MES */}
            {!filtroActivo && vista === 'mes' && (
              <div className="p-4">
                <div className="mb-2 grid grid-cols-7 gap-2 text-center">
                  {DIAS_CORTO.map((d) => (
                    <span
                      key={d}
                      className="text-xs font-semibold uppercase tracking-wider text-[var(--mt-text-muted)]"
                    >
                      {d}
                    </span>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-2">
                  {monthCells.map((cell, idx) => {
                    if (!cell) return <div key={`m-empty-${idx}`} className="h-24" />;
                    const isSelected = cell.iso === selectedDate;
                    return (
                      <button
                        key={cell.iso}
                        type="button"
                        onClick={() => {
                          handleSelectDate(cell.iso);
                          setVista('dia');
                        }}
                        className={`flex h-24 flex-col justify-between rounded-xl border p-2 text-left transition-colors ${
                          isSelected
                            ? 'border-[#1687A8] bg-[#E8F3F5]/60 dark:bg-[#1687A8]/15'
                            : 'border-[var(--mt-border)] bg-[var(--mt-surface)] hover:border-[#1687A8]/60'
                        }`}
                      >
                        <span className="text-xs font-bold text-[var(--mt-text)]">{cell.day}</span>
                        {cell.citas.length > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#E8F3F5] px-1.5 py-0.5 text-[11px] font-semibold text-[#123B50] dark:bg-[#1687A8]/20 dark:text-[#F1F5F8]">
                            <Users className="h-3 w-3" />
                            {cell.citas.length}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Drawer de detalle de cita */}
      <Drawer
        isOpen={Boolean(selectedCita)}
        onClose={() => setSelectedCita(null)}
        title="Detalle de Consulta"
        subtitle={selectedCita ? `Código ${selectedCita.codigo_cita || `#${selectedCita.id}`}` : ''}
        footer={
          selectedCita && canMarkAttendance(selectedCita.estado) ? (
            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                disabled={updatingId === selectedCita.id}
                onClick={() => handleTransition(selectedCita.id, 'no_asistio')}
                className="btn-secondary"
              >
                <UserX className="h-4 w-4" />
                Marcar No Asistió
              </button>
              <button
                type="button"
                disabled={updatingId === selectedCita.id}
                onClick={() => handleTransition(selectedCita.id, 'completada')}
                className="btn-primary"
              >
                <CheckCircle2 className="h-4 w-4" />
                Marcar Completada
              </button>
            </div>
          ) : null
        }
      >
        {selectedCita && (
          <div className="space-y-5">
            <div className="flex items-center gap-3.5 rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface-alt)] p-4">
              <UserAvatar nombre={selectedCita.paciente_nombre || 'Paciente'} size="lg" />
              <div className="min-w-0 flex-1">
                <p className="font-heading text-base font-bold text-[var(--mt-text)]">
                  {selectedCita.paciente_nombre || 'Paciente'}
                </p>
                <div className="mt-1">
                  <StatusBadge estado={selectedCita.estado} />
                </div>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <CalendarDays className="h-4 w-4 shrink-0 text-[#1687A8]" />
                <span className="capitalize text-[var(--mt-text)]">
                  {parseISO(selectedCita.fecha).toLocaleDateString('es-ES', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 shrink-0 text-[#1687A8]" />
                <span className="text-[var(--mt-text)]">
                  {selectedCita.hora_inicio?.slice(0, 5)} – {selectedCita.hora_fin?.slice(0, 5)}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 shrink-0 text-[#1687A8]" />
                <span className="text-[var(--mt-text)]">
                  {selectedCita.consultorio || 'Consultorio asignado'}
                </span>
              </div>

              <div className="rounded-xl border border-[var(--mt-border)] p-4">
                <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--mt-text-muted)]">
                  <FileText className="h-3.5 w-3.5 text-[#1687A8]" />
                  Motivo de consulta
                </div>
                <p className="text-sm text-[var(--mt-text)]">
                  {selectedCita.motivo_consulta || 'Sin motivo registrado.'}
                </p>
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </DashboardLayout>
  );
}
