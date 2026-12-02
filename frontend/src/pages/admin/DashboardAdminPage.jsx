import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowUpDown,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock,
  Download,
  FileSpreadsheet,
  Filter,
  Loader2,
  Plus,
  Power,
  Search,
  Stethoscope,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import { useMediTurno } from '../../context/MediTurnoContext';
import { apiRequest } from '../../services/api';
import { formatDateLocalISO } from '../../utils/dateUtils';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { Pagination } from '../../components/ui/Pagination';
import { UserAvatar } from '../../components/common/UserAvatar';
import { EmptyState } from '../../components/common/EmptyState';
import { ModalHorariosMedico } from '../../components/admin/ModalHorariosMedico';
import ModalEspecialidadAdmin from '../../components/admin/ModalEspecialidadAdmin';
import ModalPacienteAdmin from '../../components/admin/ModalPacienteAdmin';

const PAGE_SIZE = 8;

export function DashboardAdminPage() {
  const {
    especialidades,
    especialidadesAdmin,
    medicos,
    pacientes,
    citas,
    metricasAdmin,
    agregarMedico,
    toggleEstadoMedico,
    crearPacienteAdmin,
    crearEspecialidad,
    actualizarEspecialidad,
    toggleEspecialidad,
    showToast,
  } = useMediTurno();

  const [activeTab, setActiveTab] = useState('profesionales');
  const [busqueda, setBusqueda] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);

  // Modales
  const [modalMedicoOpen, setModalMedicoOpen] = useState(false);
  const [savingMedico, setSavingMedico] = useState(false);
  const [nuevoMedico, setNuevoMedico] = useState({
    nombre: '',
    correo: '',
    tarjeta_profesional: '',
    especialidad_id: '',
    consultorio: '',
    duracion_cita_defecto_min: 30,
  });

  const [medicoHorarios, setMedicoHorarios] = useState(null);
  const [modalEspOpen, setModalEspOpen] = useState(false);
  const [espEditando, setEspEditando] = useState(null);
  const [modalPacienteOpen, setModalPacienteOpen] = useState(false);

  // Reportes
  const [filtroReporte, setFiltroReporte] = useState({
    fecha_inicio: '',
    fecha_fin: '',
    medico_id: '',
    estado: '',
  });
  const [reporteData, setReporteData] = useState(null);
  const [loadingReporte, setLoadingReporte] = useState(false);

  useEffect(() => {
    setPage(1);
    setBusqueda('');
  }, [activeTab]);

  const cargarReportes = useCallback(async () => {
    setLoadingReporte(true);
    try {
      const params = new URLSearchParams();
      if (filtroReporte.fecha_inicio) params.set('fecha_inicio', filtroReporte.fecha_inicio);
      if (filtroReporte.fecha_fin) params.set('fecha_fin', filtroReporte.fecha_fin);
      if (filtroReporte.medico_id) params.set('medico_id', filtroReporte.medico_id);
      if (filtroReporte.estado) params.set('estado', filtroReporte.estado);
      const qs = params.toString();
      const res = await apiRequest(`/reportes/citas${qs ? `?${qs}` : ''}`);
      setReporteData(res);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Error en reportes',
        message: err.message || 'Error al consultar reportes',
      });
    } finally {
      setLoadingReporte(false);
    }
  }, [filtroReporte, showToast]);

  useEffect(() => {
    if (activeTab === 'reportes' && !reporteData) {
      cargarReportes();
    }
  }, [activeTab, reporteData, cargarReportes]);

  const todayISO = useMemo(() => formatDateLocalISO(new Date()), []);

  // KPIs reales
  const kpis = useMemo(() => {
    const citasHoy = metricasAdmin?.citas_hoy ?? citas.filter((c) => c.fecha === todayISO).length;
    const activos = medicos.filter((m) => m.activo).length;
    const pendientes = citas.filter(
      (c) => c.estado === 'programada' || c.estado === 'confirmada'
    ).length;
    const canceladas = citas.filter((c) => c.estado === 'cancelada').length;
    return {
      totalPacientes: pacientes.length,
      citasHoy,
      medicosActivos: activos,
      totalMedicos: medicos.length,
      pendientes,
      canceladas,
    };
  }, [metricasAdmin, citas, todayISO, medicos, pacientes]);

  // Analítica real calculada desde `citas`
  const analytics = useMemo(() => {
    const diasSemana = [
      { key: 1, label: 'Lun', count: 0 },
      { key: 2, label: 'Mar', count: 0 },
      { key: 3, label: 'Mié', count: 0 },
      { key: 4, label: 'Jue', count: 0 },
      { key: 5, label: 'Vie', count: 0 },
      { key: 6, label: 'Sáb', count: 0 },
      { key: 0, label: 'Dom', count: 0 },
    ];

    const espCounts = {};
    const hourCounts = {};

    citas.forEach((c) => {
      if (c.fecha) {
        const [y, m, d] = c.fecha.split('-').map(Number);
        const dayIdx = new Date(y, m - 1, d).getDay();
        const found = diasSemana.find((item) => item.key === dayIdx);
        if (found) found.count += 1;
      }

      const espName = c.especialidad_nombre || 'General';
      espCounts[espName] = (espCounts[espName] || 0) + 1;

      if (c.hora_inicio) {
        const hour = `${c.hora_inicio.slice(0, 2)}:00`;
        hourCounts[hour] = (hourCounts[hour] || 0) + 1;
      }
    });

    const maxDayCount = Math.max(1, ...diasSemana.map((d) => d.count));
    const totalCitas = Math.max(1, citas.length);

    const especialidadesTop = Object.entries(espCounts)
      .map(([nombre, count]) => ({
        nombre,
        count,
        pct: Math.round((count / totalCitas) * 100),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const horasPico = Object.entries(hourCounts)
      .map(([hora, count]) => ({ hora, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const maxHourCount = Math.max(1, ...horasPico.map((h) => h.count));

    return {
      diasSemana,
      maxDayCount,
      especialidadesTop,
      horasPico,
      maxHourCount,
    };
  }, [citas]);

  // Datos filtrados por tab
  const filteredRows = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    let list = [];

    if (activeTab === 'profesionales') {
      list = medicos.filter(
        (m) =>
          !q ||
          m.nombre.toLowerCase().includes(q) ||
          (m.correo || '').toLowerCase().includes(q) ||
          (m.especialidad || m.especialidad_nombre || '').toLowerCase().includes(q) ||
          (m.consultorio || '').toLowerCase().includes(q)
      );
      list = [...list].sort((a, b) =>
        sortAsc ? a.nombre.localeCompare(b.nombre) : b.nombre.localeCompare(a.nombre)
      );
    } else if (activeTab === 'especialidades') {
      const source = especialidadesAdmin.length > 0 ? especialidadesAdmin : especialidades;
      list = source.filter(
        (e) =>
          !q ||
          e.nombre.toLowerCase().includes(q) ||
          (e.descripcion || '').toLowerCase().includes(q)
      );
      list = [...list].sort((a, b) =>
        sortAsc ? a.nombre.localeCompare(b.nombre) : b.nombre.localeCompare(a.nombre)
      );
    } else if (activeTab === 'pacientes') {
      list = pacientes.filter(
        (p) =>
          !q ||
          `${p.nombre || ''} ${p.apellido || ''}`.toLowerCase().includes(q) ||
          (p.correo || '').toLowerCase().includes(q) ||
          (p.numero_documento || '').toLowerCase().includes(q)
      );
      list = [...list].sort((a, b) =>
        sortAsc
          ? (a.nombre || '').localeCompare(b.nombre || '')
          : (b.nombre || '').localeCompare(a.nombre || '')
      );
    } else if (activeTab === 'reportes') {
      const source = reporteData?.data || citas;
      list = source.filter(
        (c) =>
          !q ||
          (c.codigo_cita || '').toLowerCase().includes(q) ||
          (c.paciente_nombre || '').toLowerCase().includes(q) ||
          (c.medico_nombre || '').toLowerCase().includes(q) ||
          (c.especialidad_nombre || '').toLowerCase().includes(q)
      );
    }

    return list;
  }, [activeTab, busqueda, sortAsc, medicos, especialidadesAdmin, especialidades, pacientes, reporteData, citas]);

  const paginatedRows = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredRows.slice(start, start + PAGE_SIZE);
  }, [filteredRows, page]);

  const handleCrearMedico = async (e) => {
    e.preventDefault();
    setSavingMedico(true);
    try {
      await agregarMedico({
        ...nuevoMedico,
        especialidad_id: Number(nuevoMedico.especialidad_id),
        duracion_cita_defecto_min: Number(nuevoMedico.duracion_cita_defecto_min) || 30,
      });
      setModalMedicoOpen(false);
      setNuevoMedico({
        nombre: '',
        correo: '',
        tarjeta_profesional: '',
        especialidad_id: '',
        consultorio: '',
        duracion_cita_defecto_min: 30,
      });
    } catch {
      // handled in context toast
    } finally {
      setSavingMedico(false);
    }
  };

  const handleExportarCSV = () => {
    const rows = reporteData?.data || filteredRows;
    if (!rows || rows.length === 0) {
      showToast({ type: 'warning', title: 'Sin datos', message: 'No hay datos para exportar.' });
      return;
    }

    const headers = [
      'Codigo',
      'Fecha',
      'Hora Inicio',
      'Hora Fin',
      'Paciente',
      'Medico',
      'Especialidad',
      'Estado',
      'Consultorio',
    ];
    const csvLines = [
      headers.join(','),
      ...rows.map((r) =>
        [
          r.codigo_cita || `#${r.id}`,
          r.fecha || '',
          r.hora_inicio || '',
          r.hora_fin || '',
          `"${(r.paciente_nombre || '').replace(/"/g, '""')}"`,
          `"${(r.medico_nombre || '').replace(/"/g, '""')}"`,
          `"${(r.especialidad_nombre || '').replace(/"/g, '""')}"`,
          r.estado || '',
          `"${(r.consultorio || '').replace(/"/g, '""')}"`,
        ].join(',')
      ),
    ];

    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mediturno_reporte_citas_${todayISO}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast({
      type: 'success',
      title: 'Exportación lista',
      message: 'Reporte exportado en CSV correctamente.',
    });
  };

  return (
    <DashboardLayout
      title="Panel Administrativo"
      subtitle="Supervisión operativa, analítica de demanda y gestión de talento médico."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setModalPacienteOpen(true)}
            className="btn-secondary text-xs"
          >
            <UserPlus className="h-4 w-4" />
            Nuevo Paciente
          </button>
          <button
            type="button"
            onClick={() => setModalMedicoOpen(true)}
            className="btn-primary text-xs"
          >
            <Plus className="h-4 w-4" />
            Agregar Profesional
          </button>
        </div>
      }
    >
      {/* SECCIÓN 1: KPIs */}
      <section className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="card-surface p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--mt-text-muted)]">Total Pacientes</span>
            <Users className="h-4 w-4 text-[#1687A8]" />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-[var(--mt-text)]">
            {kpis.totalPacientes}
          </p>
        </div>

        <div className="card-surface p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--mt-text-muted)]">Citas del Día</span>
            <CalendarDays className="h-4 w-4 text-[#1687A8]" />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-[#123B50] dark:text-[#2296B8]">
            {kpis.citasHoy}
          </p>
        </div>

        <div className="card-surface p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--mt-text-muted)]">Profesionales Activos</span>
            <Stethoscope className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-[var(--mt-text)]">
            {kpis.medicosActivos}
            <span className="ml-1 text-xs font-normal text-[var(--mt-text-muted)]">
              / {kpis.totalMedicos}
            </span>
          </p>
        </div>

        <div className="card-surface p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--mt-text-muted)]">Citas Pendientes</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-amber-600 dark:text-amber-400">
            {kpis.pendientes}
          </p>
        </div>

        <div className="card-surface col-span-2 p-4 lg:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--mt-text-muted)]">Canceladas</span>
            <XCircle className="h-4 w-4 text-red-500" />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-red-600 dark:text-red-400">
            {kpis.canceladas}
          </p>
        </div>
      </section>

      {/* SECCIÓN 2: Analítica real */}
      <section className="mb-6 grid gap-4 lg:grid-cols-3">
        {/* Citas por día de la semana */}
        <div className="card-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-heading text-sm font-bold text-[var(--mt-text)]">
                Citas por día de la semana
              </h2>
              <p className="text-xs text-[var(--mt-text-muted)]">
                Distribución real sobre {citas.length} citas
              </p>
            </div>
            <BarChart3 className="h-4 w-4 text-[#1687A8]" />
          </div>
          <div className="flex h-36 items-end justify-between gap-2 pt-2">
            {analytics.diasSemana.map((d) => {
              const heightPct = Math.max(8, Math.round((d.count / analytics.maxDayCount) * 100));
              return (
                <div key={d.label} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-[var(--mt-text)]">
                    {d.count}
                  </span>
                  <div className="flex h-24 w-full items-end rounded-md bg-[var(--mt-surface-alt)] p-0.5">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full rounded-sm bg-[#1687A8] transition-all"
                    />
                  </div>
                  <span className="text-[11px] font-medium text-[var(--mt-text-muted)]">
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Distribución por especialidad */}
        <div className="card-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-heading text-sm font-bold text-[var(--mt-text)]">
                Demanda por especialidad
              </h2>
              <p className="text-xs text-[var(--mt-text-muted)]">Áreas con mayor volumen</p>
            </div>
            <Activity className="h-4 w-4 text-[#1687A8]" />
          </div>
          {analytics.especialidadesTop.length === 0 ? (
            <p className="py-8 text-center text-xs text-[var(--mt-text-muted)]">
              Sin citas registradas todavía.
            </p>
          ) : (
            <div className="space-y-3">
              {analytics.especialidadesTop.map((item) => (
                <div key={item.nombre}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="truncate font-medium text-[var(--mt-text)]">
                      {item.nombre}
                    </span>
                    <span className="font-semibold text-[var(--mt-text-muted)]">
                      {item.count} ({item.pct}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[var(--mt-surface-alt)]">
                    <div
                      style={{ width: `${Math.max(6, item.pct)}%` }}
                      className="h-full rounded-full bg-[#123B50] dark:bg-[#2296B8]"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Horas pico */}
        <div className="card-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-heading text-sm font-bold text-[var(--mt-text)]">
                Franjas horarias pico
              </h2>
              <p className="text-xs text-[var(--mt-text-muted)]">Horas con más reservas</p>
            </div>
            <Clock className="h-4 w-4 text-[#1687A8]" />
          </div>
          {analytics.horasPico.length === 0 ? (
            <p className="py-8 text-center text-xs text-[var(--mt-text-muted)]">
              Sin franjas horarias registradas.
            </p>
          ) : (
            <div className="space-y-3">
              {analytics.horasPico.map((slot) => {
                const widthPct = Math.round((slot.count / analytics.maxHourCount) * 100);
                return (
                  <div key={slot.hora} className="flex items-center gap-3 text-xs">
                    <span className="w-12 shrink-0 font-mono font-semibold text-[var(--mt-text)]">
                      {slot.hora}
                    </span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--mt-surface-alt)]">
                      <div
                        style={{ width: `${Math.max(8, widthPct)}%` }}
                        className="h-full rounded-full bg-[#1687A8]"
                      />
                    </div>
                    <span className="w-8 text-right font-semibold text-[var(--mt-text-muted)]">
                      {slot.count}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* SECCIÓN 3: Gestión y Tablas */}
      <section className="card-surface overflow-hidden">
        {/* Tabs + Buscador */}
        <div className="flex flex-col gap-3 border-b border-[var(--mt-border)] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'profesionales', label: `Profesionales (${medicos.length})` },
              {
                id: 'especialidades',
                label: `Especialidades (${(especialidadesAdmin.length > 0 ? especialidadesAdmin : especialidades).length})`,
              },
              { id: 'pacientes', label: `Pacientes (${pacientes.length})` },
              { id: 'reportes', label: 'Reportes y Citas' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#123B50] text-white dark:bg-[#1687A8]'
                    : 'bg-[var(--mt-surface-alt)] text-[var(--mt-text-muted)] hover:text-[var(--mt-text)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-64 sm:flex-none">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--mt-text-muted)]" />
              <input
                type="text"
                value={busqueda}
                onChange={(e) => {
                  setBusqueda(e.target.value);
                  setPage(1);
                }}
                placeholder="Buscar en la tabla..."
                className="input-field pl-9 text-xs"
              />
            </div>

            {activeTab !== 'reportes' && (
              <button
                type="button"
                onClick={() => setSortAsc((s) => !s)}
                className="btn-secondary px-3 py-2 text-xs"
                title="Cambiar orden alfabético"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                {sortAsc ? 'A–Z' : 'Z–A'}
              </button>
            )}

            {activeTab === 'especialidades' && (
              <button
                type="button"
                onClick={() => {
                  setEspEditando(null);
                  setModalEspOpen(true);
                }}
                className="btn-primary px-3 py-2 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                Nueva Especialidad
              </button>
            )}
          </div>
        </div>

        {/* Filtros de reportes */}
        {activeTab === 'reportes' && (
          <div className="border-b border-[var(--mt-border)] bg-[var(--mt-surface-alt)] px-5 py-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <input
                type="date"
                value={filtroReporte.fecha_inicio}
                onChange={(e) =>
                  setFiltroReporte((prev) => ({ ...prev, fecha_inicio: e.target.value }))
                }
                className="input-field text-xs"
                aria-label="Fecha inicio"
              />
              <input
                type="date"
                value={filtroReporte.fecha_fin}
                onChange={(e) =>
                  setFiltroReporte((prev) => ({ ...prev, fecha_fin: e.target.value }))
                }
                className="input-field text-xs"
                aria-label="Fecha fin"
              />
              <select
                value={filtroReporte.medico_id}
                onChange={(e) =>
                  setFiltroReporte((prev) => ({ ...prev, medico_id: e.target.value }))
                }
                className="input-field text-xs"
              >
                <option value="">Todos los profesionales</option>
                {medicos.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nombre}
                  </option>
                ))}
              </select>
              <select
                value={filtroReporte.estado}
                onChange={(e) =>
                  setFiltroReporte((prev) => ({ ...prev, estado: e.target.value }))
                }
                className="input-field text-xs"
              >
                <option value="">Todos los estados</option>
                <option value="programada">Programada</option>
                <option value="confirmada">Confirmada</option>
                <option value="completada">Completada</option>
                <option value="cancelada">Cancelada</option>
                <option value="no_asistio">No asistió</option>
              </select>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={cargarReportes}
                  disabled={loadingReporte}
                  className="btn-primary flex-1 px-3 py-2 text-xs"
                >
                  {loadingReporte ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Filter className="h-3.5 w-3.5" />
                  )}
                  Filtrar
                </button>
                <button
                  type="button"
                  onClick={handleExportarCSV}
                  className="btn-secondary px-3 py-2 text-xs"
                  title="Exportar CSV"
                >
                  <Download className="h-3.5 w-3.5" />
                  CSV
                </button>
              </div>
            </div>

            {reporteData?.resumen && (
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <span className="rounded-lg border border-[var(--mt-border)] bg-[var(--mt-surface)] px-2.5 py-1 font-medium text-[var(--mt-text)]">
                  Total: <strong>{reporteData.resumen.total}</strong>
                </span>
                <span className="rounded-lg border border-[var(--mt-border)] bg-[var(--mt-surface)] px-2.5 py-1 font-medium text-amber-600 dark:text-amber-400">
                  Programadas: <strong>{reporteData.resumen.programadas}</strong>
                </span>
                <span className="rounded-lg border border-[var(--mt-border)] bg-[var(--mt-surface)] px-2.5 py-1 font-medium text-emerald-600 dark:text-emerald-400">
                  Completadas: <strong>{reporteData.resumen.completadas}</strong>
                </span>
                <span className="rounded-lg border border-[var(--mt-border)] bg-[var(--mt-surface)] px-2.5 py-1 font-medium text-red-600 dark:text-red-400">
                  Canceladas: <strong>{reporteData.resumen.canceladas}</strong>
                </span>
              </div>
            )}
          </div>
        )}

        {/* TABLA PROFESIONALES */}
        {activeTab === 'profesionales' && (
          <div className="overflow-x-auto">
            {paginatedRows.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={Stethoscope}
                  title="Sin profesionales"
                  description="No se encontraron profesionales con ese criterio."
                />
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--mt-border)] bg-[var(--mt-surface-alt)] text-xs font-semibold uppercase tracking-wider text-[var(--mt-text-muted)]">
                  <tr>
                    <th className="px-5 py-3">Profesional</th>
                    <th className="px-5 py-3">Especialidad</th>
                    <th className="px-5 py-3">Consultorio</th>
                    <th className="px-5 py-3">Duración</th>
                    <th className="px-5 py-3">Estado</th>
                    <th className="px-5 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--mt-border)]">
                  {paginatedRows.map((medico) => (
                    <tr
                      key={medico.id}
                      className="transition-colors hover:bg-[var(--mt-surface-alt)]/70"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <UserAvatar nombre={medico.nombre} size="sm" />
                          <div>
                            <p className="font-semibold text-[var(--mt-text)]">{medico.nombre}</p>
                            <p className="text-xs text-[var(--mt-text-muted)]">{medico.correo}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-[var(--mt-text)]">
                        {medico.especialidad || medico.especialidad_nombre || 'General'}
                      </td>
                      <td className="px-5 py-3.5 text-[var(--mt-text-muted)]">
                        {medico.consultorio || 'Por asignar'}
                      </td>
                      <td className="px-5 py-3.5 text-[var(--mt-text-muted)]">
                        {medico.duracion_cita_defecto_min || 30} min
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            medico.activo
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              medico.activo ? 'bg-emerald-500' : 'bg-slate-400'
                            }`}
                          />
                          {medico.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setMedicoHorarios(medico)}
                            className="btn-secondary px-2.5 py-1.5 text-xs"
                          >
                            <Clock className="h-3.5 w-3.5" />
                            Horarios
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleEstadoMedico(medico.id)}
                            className="btn-secondary px-2.5 py-1.5 text-xs"
                            title={medico.activo ? 'Desactivar' : 'Activar'}
                          >
                            <Power className="h-3.5 w-3.5" />
                            {medico.activo ? 'Desactivar' : 'Activar'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* TABLA ESPECIALIDADES */}
        {activeTab === 'especialidades' && (
          <div className="overflow-x-auto">
            {paginatedRows.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={Stethoscope}
                  title="Sin especialidades"
                  description="No hay especialidades registradas con ese criterio."
                />
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--mt-border)] bg-[var(--mt-surface-alt)] text-xs font-semibold uppercase tracking-wider text-[var(--mt-text-muted)]">
                  <tr>
                    <th className="px-5 py-3">Especialidad</th>
                    <th className="px-5 py-3">Descripción</th>
                    <th className="px-5 py-3">Estado</th>
                    <th className="px-5 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--mt-border)]">
                  {paginatedRows.map((esp) => {
                    const activa = esp.activa !== undefined ? esp.activa : esp.activo !== false;
                    return (
                      <tr
                        key={esp.id}
                        className="transition-colors hover:bg-[var(--mt-surface-alt)]/70"
                      >
                        <td className="px-5 py-3.5 font-semibold text-[var(--mt-text)]">
                          {esp.nombre}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-[var(--mt-text-muted)]">
                          {esp.descripcion || 'Área médica institucional'}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              activa
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                            }`}
                          >
                            {activa ? 'Activa' : 'Inactiva'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEspEditando(esp);
                                setModalEspOpen(true);
                              }}
                              className="btn-secondary px-2.5 py-1.5 text-xs"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleEspecialidad(esp.id)}
                              className="btn-secondary px-2.5 py-1.5 text-xs"
                            >
                              {activa ? 'Desactivar' : 'Activar'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* TABLA PACIENTES */}
        {activeTab === 'pacientes' && (
          <div className="overflow-x-auto">
            {paginatedRows.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={Users}
                  title="Sin pacientes"
                  description="No se encontraron pacientes con ese filtro."
                />
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--mt-border)] bg-[var(--mt-surface-alt)] text-xs font-semibold uppercase tracking-wider text-[var(--mt-text-muted)]">
                  <tr>
                    <th className="px-5 py-3">Paciente</th>
                    <th className="px-5 py-3">Documento</th>
                    <th className="px-5 py-3">Teléfono</th>
                    <th className="px-5 py-3">Correo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--mt-border)]">
                  {paginatedRows.map((p) => (
                    <tr
                      key={p.id}
                      className="transition-colors hover:bg-[var(--mt-surface-alt)]/70"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <UserAvatar nombre={p.nombre} apellido={p.apellido} size="sm" />
                          <span className="font-semibold text-[var(--mt-text)]">
                            {p.nombre} {p.apellido}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-[var(--mt-text-muted)]">
                        {p.tipo_documento || 'CC'} {p.numero_documento || '—'}
                      </td>
                      <td className="px-5 py-3.5 text-[var(--mt-text-muted)]">
                        {p.telefono || '—'}
                      </td>
                      <td className="px-5 py-3.5 text-[var(--mt-text-muted)]">
                        {p.correo || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* TABLA REPORTES */}
        {activeTab === 'reportes' && (
          <div className="overflow-x-auto">
            {paginatedRows.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={FileSpreadsheet}
                  title="Sin registros en el reporte"
                  description="Ajusta los filtros de fecha, médico o estado para consultar citas."
                />
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--mt-border)] bg-[var(--mt-surface-alt)] text-xs font-semibold uppercase tracking-wider text-[var(--mt-text-muted)]">
                  <tr>
                    <th className="px-5 py-3">Código</th>
                    <th className="px-5 py-3">Fecha y hora</th>
                    <th className="px-5 py-3">Paciente</th>
                    <th className="px-5 py-3">Profesional</th>
                    <th className="px-5 py-3">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--mt-border)]">
                  {paginatedRows.map((c) => (
                    <tr
                      key={c.id}
                      className="transition-colors hover:bg-[var(--mt-surface-alt)]/70"
                    >
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#123B50] dark:text-[#2296B8]">
                        {c.codigo_cita || `#${c.id}`}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[var(--mt-text)]">
                        <span className="font-semibold">{c.fecha}</span> ·{' '}
                        {c.hora_inicio?.slice(0, 5)}
                      </td>
                      <td className="px-5 py-3.5 text-[var(--mt-text)]">{c.paciente_nombre}</td>
                      <td className="px-5 py-3.5">
                        <p className="text-[var(--mt-text)]">{c.medico_nombre}</p>
                        <p className="text-xs text-[var(--mt-text-muted)]">
                          {c.especialidad_nombre}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge estado={c.estado} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        <Pagination
          currentPage={page}
          totalItems={filteredRows.length}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />
      </section>

      {/* Modal Agregar Profesional */}
      <Modal
        isOpen={modalMedicoOpen}
        onClose={() => setModalMedicoOpen(false)}
        title="Agregar Profesional de Salud"
        subtitle="Registra un nuevo médico y asigna su especialidad y consultorio."
      >
        <form onSubmit={handleCrearMedico} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--mt-text)]">
              Nombre completo
            </label>
            <input
              type="text"
              required
              value={nuevoMedico.nombre}
              onChange={(e) => setNuevoMedico((p) => ({ ...p, nombre: e.target.value }))}
              placeholder="Ej. Dra. Laura Gómez"
              className="input-field"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--mt-text)]">
                Correo institucional
              </label>
              <input
                type="email"
                required
                value={nuevoMedico.correo}
                onChange={(e) => setNuevoMedico((p) => ({ ...p, correo: e.target.value }))}
                placeholder="laura.gomez@mediturno.com"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--mt-text)]">
                Tarjeta profesional
              </label>
              <input
                type="text"
                required
                value={nuevoMedico.tarjeta_profesional}
                onChange={(e) =>
                  setNuevoMedico((p) => ({ ...p, tarjeta_profesional: e.target.value }))
                }
                placeholder="TP-90482"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--mt-text)]">
                Especialidad
              </label>
              <select
                required
                value={nuevoMedico.especialidad_id}
                onChange={(e) =>
                  setNuevoMedico((p) => ({ ...p, especialidad_id: e.target.value }))
                }
                className="input-field"
              >
                <option value="">Selecciona una...</option>
                {especialidades.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--mt-text)]">
                Consultorio
              </label>
              <input
                type="text"
                required
                value={nuevoMedico.consultorio}
                onChange={(e) => setNuevoMedico((p) => ({ ...p, consultorio: e.target.value }))}
                placeholder="Consultorio 204"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--mt-text)]">
              Duración estándar de cita (minutos)
            </label>
            <input
              type="number"
              min={15}
              max={90}
              step={5}
              value={nuevoMedico.duracion_cita_defecto_min}
              onChange={(e) =>
                setNuevoMedico((p) => ({ ...p, duracion_cita_defecto_min: e.target.value }))
              }
              className="input-field"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-[var(--mt-border)] pt-4">
            <button
              type="button"
              onClick={() => setModalMedicoOpen(false)}
              className="btn-secondary"
            >
              Cancelar
            </button>
            <button type="submit" disabled={savingMedico} className="btn-primary">
              {savingMedico ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              Guardar Profesional
            </button>
          </div>
        </form>
      </Modal>

      {/* Modales existentes */}
      {medicoHorarios && (
        <ModalHorariosMedico
          medico={medicoHorarios}
          isOpen={Boolean(medicoHorarios)}
          onClose={() => setMedicoHorarios(null)}
        />
      )}

      {modalEspOpen && (
        <ModalEspecialidadAdmin
          especialidad={espEditando}
          onClose={() => {
            setModalEspOpen(false);
            setEspEditando(null);
          }}
          onSave={async (payload) => {
            if (espEditando) {
              await actualizarEspecialidad(espEditando.id, payload);
            } else {
              await crearEspecialidad(payload);
            }
            setModalEspOpen(false);
            setEspEditando(null);
          }}
        />
      )}

      {modalPacienteOpen && (
        <ModalPacienteAdmin
          onClose={() => setModalPacienteOpen(false)}
          onSave={async (payload) => {
            await crearPacienteAdmin(payload);
            setModalPacienteOpen(false);
          }}
        />
      )}
    </DashboardLayout>
  );
}
