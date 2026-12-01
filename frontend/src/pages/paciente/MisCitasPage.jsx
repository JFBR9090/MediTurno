import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Calendar,
  CalendarClock,
  CalendarPlus,
  Clock,
  Eye,
  Info,
  MapPin,
  MessageCircle,
  Search,
  Stethoscope,
  XCircle,
} from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { EmptyState } from '../../components/common/EmptyState';
import { ModalCancelar } from '../../components/citas/ModalCancelar';
import { ModalReprogramar } from '../../components/citas/ModalReprogramar';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Drawer } from '../../components/ui/Drawer';
import { useAuth } from '../../context/AuthContext';
import { useMediTurno } from '../../context/MediTurnoContext';

export function MisCitasPage() {
  const { user } = useAuth();
  const {
    citas,
    notificaciones,
    cancelarCita,
    reprogramarCita,
    showToast,
  } = useMediTurno();

  const [tab, setTab] = useState('programadas');
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('all');
  const [loading, setLoading] = useState(true);
  const [citaACancelar, setCitaACancelar] = useState(null);
  const [citaAReprogramar, setCitaAReprogramar] = useState(null);
  const [citaDetalle, setCitaDetalle] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 200);
    return () => clearTimeout(t);
  }, []);

  const misCitas = useMemo(() => {
    const pid = user?.paciente_id || 1;
    return citas
      .filter((c) => c.paciente_id === pid)
      .sort(
        (a, b) =>
          new Date(a.fecha_hora_inicio).getTime() -
          new Date(b.fecha_hora_inicio).getTime()
      );
  }, [citas, user]);

  const citasProgramadas = useMemo(
    () =>
      misCitas.filter((c) => ['programada', 'confirmada'].includes(c.estado)),
    [misCitas]
  );

  const proximaCita = useMemo(() => {
    const ahora = Date.now();
    return (
      citasProgramadas.find(
        (c) => new Date(c.fecha_hora_inicio).getTime() >= ahora - 3600000
      ) || citasProgramadas[0] || null
    );
  }, [citasProgramadas]);

  const citasHistorial = useMemo(
    () =>
      misCitas
        .filter((c) =>
          ['cancelada', 'completada', 'no_asistio'].includes(c.estado)
        )
        .reverse(),
    [misCitas]
  );

  const listadoFiltrado = useMemo(() => {
    const base = tab === 'programadas' ? citasProgramadas : citasHistorial;
    const q = busqueda.trim().toLowerCase();

    return base.filter((c) => {
      if (filtroEstado !== 'all' && c.estado !== filtroEstado) return false;
      if (!q) return true;
      return (
        c.medico_nombre?.toLowerCase().includes(q) ||
        c.especialidad?.toLowerCase().includes(q) ||
        c.codigo_reserva?.toLowerCase().includes(q) ||
        c.consultorio?.toLowerCase().includes(q)
      );
    });
  }, [tab, citasProgramadas, citasHistorial, busqueda, filtroEstado]);

  const handleConfirmarCancelacion = async (citaId, motivo) => {
    await cancelarCita(citaId, motivo);
    setCitaDetalle(null);
    showToast({
      type: 'success',
      title: 'Cita cancelada y horario liberado',
      message: 'El turno quedó disponible nuevamente.',
    });
  };

  const handleConfirmarReprogramacion = async (citaId, payload) => {
    const actualizada = await reprogramarCita(citaId, payload);
    setCitaDetalle(null);
    showToast({
      type: 'success',
      title: 'Cita reprogramada con éxito',
      message: `Nuevo horario guardado para el turno ${actualizada.codigo_reserva}.`,
    });
  };

  const renderFechaHora = (iso) => {
    const d = new Date(iso);
    return {
      fecha: d.toLocaleDateString('es-CO', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      hora: d.toLocaleTimeString('es-CO', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }),
    };
  };

  return (
    <DashboardLayout
      title={`Hola, ${user?.nombre || 'Paciente'}`}
      subtitle="Consulta tu próxima cita, reserva nuevos turnos y gestiona tu historial médico."
      actions={
        <Link to="/paciente/reservar" className="btn-primary">
          <CalendarPlus className="h-4 w-4" />
          Reservar cita
        </Link>
      }
    >
      {/* Fila superior: Próxima Cita + Notificaciones / Accesos rápidos */}
      <div className="mb-8 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Tarjeta destacada de Próxima Cita */}
        <section className="lg:col-span-8 card-surface p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-3 mb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#1687A8] dark:text-[#7DD3E8]">
              Próxima cita médica
            </span>
            {proximaCita && <StatusBadge estado={proximaCita.estado} />}
          </div>

          {loading ? (
            <SkeletonLoader variant="table" count={1} />
          ) : proximaCita ? (
            (() => {
              const { fecha, hora } = renderFechaHora(proximaCita.fecha_hora_inicio);
              return (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-[#E8F3F5] dark:bg-[#163042] px-2 py-0.5 text-xs font-medium text-[#123B50] dark:text-[#7DD3E8]">
                        {proximaCita.codigo_reserva}
                      </span>
                      <span className="text-xs text-[var(--mt-text-muted)]">
                        {proximaCita.especialidad}
                      </span>
                    </div>
                    <h2 className="text-xl font-heading font-bold text-[var(--mt-text)]">
                      {proximaCita.medico_nombre}
                    </h2>
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[var(--mt-text-muted)]">
                      <span className="inline-flex items-center gap-1.5 capitalize">
                        <Calendar className="h-3.5 w-3.5 text-[#1687A8]" />
                        {fecha}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#1687A8]" />
                        {hora}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#1687A8]" />
                        {proximaCita.consultorio}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setCitaDetalle(proximaCita)}
                      className="btn-secondary text-xs px-3.5 py-2"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Ver detalles
                    </button>
                  </div>
                </div>
              );
            })()
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2">
              <div>
                <p className="text-sm font-medium text-[var(--mt-text)]">
                  No tienes citas próximas programadas
                </p>
                <p className="text-xs text-[var(--mt-text-muted)] mt-0.5">
                  Agenda una consulta con nuestros especialistas en pocos pasos.
                </p>
              </div>
              <Link to="/paciente/reservar" className="btn-primary text-xs shrink-0">
                <CalendarPlus className="h-3.5 w-3.5" />
                Agendar ahora
              </Link>
            </div>
          )}
        </section>

        {/* Accesos Rápidos y Notificaciones */}
        <aside className="lg:col-span-4 card-surface p-5 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--mt-text-muted)]">
              <Bell className="h-3.5 w-3.5 text-[#1687A8]" />
              Avisos recientes
            </span>
            <span className="text-xs text-[var(--mt-text-muted)] tabular-nums">
              {notificaciones.length}
            </span>
          </div>

          <div className="space-y-2 flex-1">
            {notificaciones.length === 0 ? (
              <p className="text-xs text-[var(--mt-text-muted)] py-3">
                Sin notificaciones pendientes por ahora.
              </p>
            ) : (
              notificaciones.slice(0, 2).map((n) => (
                <div
                  key={n.id}
                  className="rounded-xl bg-[var(--mt-surface-alt)] border border-[var(--mt-border)]/70 p-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[var(--mt-text)] truncate">
                      {n.titulo}
                    </p>
                    <span className="text-[10px] text-[var(--mt-text-muted)] shrink-0">
                      {n.fecha}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--mt-text-muted)] line-clamp-2">
                    {n.mensaje}
                  </p>
                </div>
              ))
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--mt-border)]">
            <Link to="/paciente/reservar" className="btn-secondary text-xs py-2 px-3">
              <Stethoscope className="h-3.5 w-3.5 text-[#1687A8]" />
              Especialistas
            </Link>
            <button
              type="button"
              onClick={() => setTab('historial')}
              className="btn-secondary text-xs py-2 px-3"
            >
              <Clock className="h-3.5 w-3.5 text-[#1687A8]" />
              Mi historial
            </button>
          </div>
        </aside>
      </div>

      {/* Barra de Pestañas + Filtros */}
      <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface)] p-1 self-start">
          <button
            type="button"
            onClick={() => {
              setTab('programadas');
              setFiltroEstado('all');
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
              tab === 'programadas'
                ? 'bg-[#123B50] text-white dark:bg-[#2296B8] dark:text-[#0B1620]'
                : 'text-[var(--mt-text-muted)] hover:text-[var(--mt-text)]'
            }`}
          >
            Próximas citas
            <span className="rounded-full bg-white/20 px-1.5 py-0.2 text-[11px] tabular-nums">
              {citasProgramadas.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTab('historial');
              setFiltroEstado('all');
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
              tab === 'historial'
                ? 'bg-[#123B50] text-white dark:bg-[#2296B8] dark:text-[#0B1620]'
                : 'text-[var(--mt-text-muted)] hover:text-[var(--mt-text)]'
            }`}
          >
            Historial
            <span className="rounded-full bg-white/20 px-1.5 py-0.2 text-[11px] tabular-nums">
              {citasHistorial.length}
            </span>
          </button>
        </div>

        {/* Buscador y filtro de estado */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--mt-text-muted)]" />
            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar médico, especialidad o código..."
              className="input-field pl-9 py-2 text-xs"
            />
          </div>

          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            aria-label="Filtrar por estado"
            className="input-field w-auto py-2 text-xs"
          >
            <option value="all">Todos los estados</option>
            {tab === 'programadas' ? (
              <>
                <option value="programada">Programada</option>
                <option value="confirmada">Confirmada</option>
              </>
            ) : (
              <>
                <option value="completada">Atendida</option>
                <option value="cancelada">Cancelada</option>
                <option value="no_asistio">No asistió</option>
              </>
            )}
          </select>
        </div>
      </div>

      {/* Listado compacto de citas */}
      {loading ? (
        <SkeletonLoader variant="table" count={3} />
      ) : listadoFiltrado.length === 0 ? (
        <EmptyState
          title={
            tab === 'programadas'
              ? 'No tienes citas próximas con este filtro'
              : 'No hay citas en tu historial'
          }
          description={
            tab === 'programadas'
              ? 'Agenda tu próxima consulta médica eligiendo especialidad, profesional y horario.'
              : 'Aquí aparecerán tus citas atendidas o canceladas.'
          }
          actionLabel="Reservar cita"
          actionTo="/paciente/reservar"
        />
      ) : (
        <div className="card-surface overflow-hidden divide-y divide-[var(--mt-border)]">
          {listadoFiltrado.map((cita) => {
            const { fecha, hora } = renderFechaHora(cita.fecha_hora_inicio);
            const horasRestantes =
              (new Date(cita.fecha_hora_inicio).getTime() - Date.now()) / 3600000;
            const esModificable =
              ['programada', 'confirmada'].includes(cita.estado) && horasRestantes >= 2;
            const bloqueadaPorTiempo =
              ['programada', 'confirmada'].includes(cita.estado) && horasRestantes < 2;

            return (
              <div
                key={cita.id}
                className="p-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[var(--mt-surface-alt)]/50 transition-colors"
              >
                <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
                  <div className="hidden sm:flex flex-col items-center justify-center rounded-xl bg-[var(--mt-surface-alt)] border border-[var(--mt-border)] px-3 py-2 min-w-[92px] text-center shrink-0">
                    <span className="text-xs font-semibold text-[var(--mt-text)] tabular-nums">
                      {hora}
                    </span>
                    <span className="text-[11px] text-[var(--mt-text-muted)] capitalize">
                      {fecha.split(',')[0]}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge estado={cita.estado} />
                      <span className="text-xs font-medium text-[var(--mt-text-muted)]">
                        {cita.codigo_reserva}
                      </span>
                      <span className="text-xs text-[#1687A8] dark:text-[#7DD3E8] font-medium">
                        {cita.especialidad}
                      </span>
                    </div>

                    <p className="text-sm font-semibold text-[var(--mt-text)] truncate">
                      {cita.medico_nombre}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--mt-text-muted)]">
                      <span className="capitalize">{fecha} · {hora}</span>
                      <span>{cita.consultorio}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setCitaDetalle(cita)}
                    className="btn-secondary text-xs px-3 py-1.5"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Detalles
                  </button>

                  {esModificable && (
                    <>
                      <button
                        type="button"
                        onClick={() => setCitaAReprogramar(cita)}
                        className="btn-secondary text-xs px-3 py-1.5"
                      >
                        <CalendarClock className="h-3.5 w-3.5" />
                        Reprogramar
                      </button>
                      <button
                        type="button"
                        onClick={() => setCitaACancelar(cita)}
                        className="btn-danger text-xs px-3 py-1.5"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancelar
                      </button>
                    </>
                  )}

                  {bloqueadaPorTiempo && (
                    <span
                      title="Límite superado: mínimo 2 horas de anticipación"
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--mt-border)] bg-[var(--mt-surface-alt)] px-2.5 py-1.5 text-[11px] text-[var(--mt-text-muted)]"
                    >
                      <Info className="h-3.5 w-3.5" />
                      &lt; 2h para cambios
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Drawer lateral con detalle completo de la cita */}
      <Drawer
        isOpen={Boolean(citaDetalle)}
        onClose={() => setCitaDetalle(null)}
        title="Detalle de la cita"
        subtitle={citaDetalle ? `Código ${citaDetalle.codigo_reserva}` : ''}
        footer={
          citaDetalle && ['programada', 'confirmada'].includes(citaDetalle.estado) ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <a
                href={`https://wa.me/573001234567?text=${encodeURIComponent(
                  `Hola, tengo una consulta sobre mi cita ${citaDetalle.codigo_reserva} con ${citaDetalle.medico_nombre}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp text-xs px-3.5 py-2"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>

              {(new Date(citaDetalle.fecha_hora_inicio).getTime() - Date.now()) / 3600000 >= 2 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const target = citaDetalle;
                      setCitaDetalle(null);
                      setCitaAReprogramar(target);
                    }}
                    className="btn-secondary text-xs px-3 py-2"
                  >
                    Reprogramar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const target = citaDetalle;
                      setCitaDetalle(null);
                      setCitaACancelar(target);
                    }}
                    className="btn-danger text-xs px-3 py-2"
                  >
                    Cancelar cita
                  </button>
                </div>
              )}
            </div>
          ) : null
        }
      >
        {citaDetalle && (
          <div className="space-y-5 text-sm">
            <div className="flex items-center justify-between">
              <StatusBadge estado={citaDetalle.estado} />
              <span className="text-xs font-medium text-[var(--mt-text-muted)]">
                {citaDetalle.codigo_reserva}
              </span>
            </div>

            <div className="card-surface-muted p-4 space-y-3">
              <div>
                <p className="text-xs text-[var(--mt-text-muted)]">Profesional</p>
                <p className="font-semibold text-[var(--mt-text)]">{citaDetalle.medico_nombre}</p>
                <p className="text-xs text-[#1687A8] dark:text-[#7DD3E8]">
                  {citaDetalle.especialidad}
                </p>
              </div>
              <div className="border-t border-[var(--mt-border)] pt-2.5 grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-[var(--mt-text-muted)]">Fecha</p>
                  <p className="text-xs font-medium capitalize">
                    {renderFechaHora(citaDetalle.fecha_hora_inicio).fecha}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[var(--mt-text-muted)]">Hora</p>
                  <p className="text-xs font-medium">
                    {renderFechaHora(citaDetalle.fecha_hora_inicio).hora}
                  </p>
                </div>
              </div>
              <div className="border-t border-[var(--mt-border)] pt-2.5">
                <p className="text-xs text-[var(--mt-text-muted)]">Consultorio</p>
                <p className="text-xs font-medium">{citaDetalle.consultorio}</p>
              </div>
            </div>

            {citaDetalle.motivo_consulta && (
              <div>
                <p className="text-xs font-medium text-[var(--mt-text-muted)] mb-1">
                  Motivo de consulta
                </p>
                <p className="text-xs text-[var(--mt-text)] leading-relaxed">
                  {citaDetalle.motivo_consulta}
                </p>
              </div>
            )}

            {citaDetalle.motivo_cancelacion && citaDetalle.estado === 'cancelada' && (
              <div className="rounded-xl border border-red-200 dark:border-red-800/60 bg-red-50/60 dark:bg-red-950/30 p-3">
                <p className="text-xs font-medium text-red-700 dark:text-red-300">
                  Motivo de cancelación
                </p>
                <p className="mt-0.5 text-xs text-red-600 dark:text-red-400">
                  {citaDetalle.motivo_cancelacion}
                </p>
              </div>
            )}
          </div>
        )}
      </Drawer>

      <ModalCancelar
        cita={citaACancelar}
        isOpen={Boolean(citaACancelar)}
        onClose={() => setCitaACancelar(null)}
        onConfirm={handleConfirmarCancelacion}
      />

      <ModalReprogramar
        cita={citaAReprogramar}
        isOpen={Boolean(citaAReprogramar)}
        onClose={() => setCitaAReprogramar(null)}
        onConfirm={handleConfirmarReprogramacion}
      />
    </DashboardLayout>
  );
}
