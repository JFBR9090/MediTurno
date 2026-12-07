import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowUpDown,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  Loader2,
  Lock,
  MapPin,
  Pencil,
  Plus,
  Power,
  RefreshCw,
  Search,
  ShieldCheck,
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
import { Drawer } from '../../components/ui/Drawer';
import { Pagination } from '../../components/ui/Pagination';
import { UserAvatar } from '../../components/common/UserAvatar';
import { EmptyState } from '../../components/common/EmptyState';
import { ModalHorariosMedico } from '../../components/admin/ModalHorariosMedico';
import ModalEspecialidadAdmin from '../../components/admin/ModalEspecialidadAdmin';
import ModalPacienteAdmin from '../../components/admin/ModalPacienteAdmin';

const PAGE_SIZE = 8;
const DIAS_CAL = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa', 'Do'];
const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

function parseISO(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function DashboardAdminPage() {
  const {
    especialidades,
    especialidadesAdmin,
    medicos,
    pacientes,
    citas,
    metricasAdmin,
    agregarMedico,
    editarMedico,
    toggleEstadoMedico,
    crearPacienteAdmin,
    editarPacienteAdmin,
    solicitarPermisoEdicion,
    crearEspecialidad,
    actualizarEspecialidad,
    toggleEspecialidad,
    recargarTodo,
    showToast,
  } = useMediTurno();

  const [activeTab, setActiveTab] = useState('profesionales');
  const [busqueda, setBusqueda] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);

  // Modal Profesional (Crear / Editar)
  const [modalMedicoOpen, setModalMedicoOpen] = useState(false);
  const [medicoEditando, setMedicoEditando] = useState(null);
  const [savingMedico, setSavingMedico] = useState(false);
  const [medicoFormError, setMedicoFormError] = useState('');
  const [formMedico, setFormMedico] = useState({
    nombre: '',
    correo: '',
    tarjeta_profesional: '',
    especialidad_id: '',
    consultorio: '',
    duracion_cita_defecto_min: 30,
  });

  // Otros Modales
  const [medicoHorarios, setMedicoHorarios] = useState(null);
  const [modalEspOpen, setModalEspOpen] = useState(false);
  const [espEditando, setEspEditando] = useState(null);
  const [modalPacienteOpen, setModalPacienteOpen] = useState(false);
  const [pacienteEditando, setPacienteEditando] = useState(null);
  const [permisoTarget, setPermisoTarget] = useState(null);
  const [permisoMotivo, setPermisoMotivo] = useState('');
  const [solicitandoPermiso, setSolicitandoPermiso] = useState(false);
  const [verificandoPermiso, setVerificandoPermiso] = useState(false);

  // Calendario Global de Citas
  const todayISO = useMemo(() => formatDateLocalISO(new Date()), []);
  const [calSelectedDate, setCalSelectedDate] = useState(todayISO);
  const [calMonth, setCalMonth] = useState(() => {
    const d = parseISO(todayISO);
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [calMedicoFilter, setCalMedicoFilter] = useState('todos');
  const [citaDrawer, setCitaDrawer] = useState(null);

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

  const abrirNuevoMedico = () => {
    setMedicoEditando(null);
    setMedicoFormError('');
    setFormMedico({
      nombre: '',
      correo: '',
      tarjeta_profesional: '',
      especialidad_id: '',
      consultorio: '',
      duracion_cita_defecto_min: 30,
    });
    setModalMedicoOpen(true);
  };

  const abrirEditarMedico = useCallback((medico) => {
    setMedicoEditando(medico);
    setMedicoFormError('');
    setFormMedico({
      nombre: medico.nombre || '',
      correo: '',
      tarjeta_profesional: medico.tarjeta_profesional || '',
      especialidad_id: String(medico.especialidad_id || ''),
      consultorio: medico.consultorio || '',
      duracion_cita_defecto_min: medico.duracion_cita_defecto_min || 30,
    });
    setModalMedicoOpen(true);
  }, []);

  const permisoTargetItem = useMemo(() => {
    if (!permisoTarget) return null;
    const lista = permisoTarget.tipo === 'medico' ? medicos : pacientes;
    return lista.find((entry) => entry.id === permisoTarget.id) || permisoTarget.fallback || null;
  }, [permisoTarget, medicos, pacientes]);

  const abrirFormularioEdicion = useCallback(
    (tipo, item) => {
      if (tipo === 'medico') {
        abrirEditarMedico(item);
      } else {
        setPacienteEditando(item);
        setModalPacienteOpen(true);
      }
    },
    [abrirEditarMedico]
  );

  const intentarEditarUsuario = (tipo, item) => {
    if (item?.permiso_edicion_estado === 'aprobada') {
      abrirFormularioEdicion(tipo, item);
      return;
    }
    setPermisoMotivo('');
    setPermisoTarget({ tipo, id: item.id, fallback: item });
  };

  useEffect(() => {
    if (permisoTarget && permisoTargetItem?.permiso_edicion_estado === 'aprobada') {
      const { tipo } = permisoTarget;
      setPermisoTarget(null);
      showToast({
        type: 'success',
        title: 'Permiso concedido',
        message: `${permisoTargetItem.nombre} autorizó la edición de su perfil.`,
      });
      abrirFormularioEdicion(tipo, permisoTargetItem);
    }
  }, [permisoTarget, permisoTargetItem, abrirFormularioEdicion, showToast]);

  useEffect(() => {
    if (!permisoTarget || permisoTargetItem?.permiso_edicion_estado !== 'pendiente') {
      return undefined;
    }
    const timer = setInterval(() => {
      recargarTodo();
    }, 5000);
    return () => clearInterval(timer);
  }, [permisoTarget, permisoTargetItem?.permiso_edicion_estado, recargarTodo]);

  const handleSolicitarPermiso = async (e) => {
    e.preventDefault();
    if (!permisoTarget) return;
    setSolicitandoPermiso(true);
    try {
      await solicitarPermisoEdicion(permisoTarget.tipo, permisoTarget.id, permisoMotivo);
      setPermisoMotivo('');
    } catch (err) {
      showToast({
        type: 'error',
        title: 'No se pudo solicitar permiso',
        message: err.message || 'Inténtalo de nuevo.',
      });
    } finally {
      setSolicitandoPermiso(false);
    }
  };

  const handleVerificarPermiso = async () => {
    setVerificandoPermiso(true);
    try {
      await recargarTodo();
    } finally {
      setVerificandoPermiso(false);
    }
  };

  const renderBotonEditarUsuario = (tipo, item) => {
    const estado = item?.permiso_edicion_estado || 'ninguno';
    const aprobada = estado === 'aprobada';
    const pendiente = estado === 'pendiente';
    return (
      <button
        type="button"
        onClick={() => intentarEditarUsuario(tipo, item)}
        className={`btn-secondary px-2.5 py-1.5 text-xs ${
          aprobada
            ? 'border-emerald-500/40 text-emerald-600 dark:text-emerald-400'
            : pendiente
              ? 'border-amber-500/40 text-amber-600 dark:text-amber-400'
              : ''
        }`}
        title={
          aprobada
            ? 'Permiso concedido para editar este perfil'
            : pendiente
              ? 'Solicitud enviada, esperando respuesta del usuario'
              : 'Solicitar permiso al usuario para editar'
        }
      >
        {aprobada ? (
          <ShieldCheck className="h-3.5 w-3.5" />
        ) : pendiente ? (
          <Clock className="h-3.5 w-3.5" />
        ) : (
          <Pencil className="h-3.5 w-3.5" />
        )}
        {aprobada ? 'Editar (Autorizado)' : pendiente ? 'Pendiente' : 'Editar'}
      </button>
    );
  };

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

      const espName = c.especialidad || c.especialidad_nombre || 'General';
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

  // Celdas y citas para la pestaña Calendario
  const citasCalendarioFiltradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return citas.filter((c) => {
      const matchMedico =
        calMedicoFilter === 'todos' || Number(c.medico_id) === Number(calMedicoFilter);
      const matchQ =
        !q ||
        (c.paciente_nombre || '').toLowerCase().includes(q) ||
        (c.medico_nombre || '').toLowerCase().includes(q) ||
        (c.especialidad || c.especialidad_nombre || '').toLowerCase().includes(q) ||
        (c.codigo_cita || '').toLowerCase().includes(q);
      return matchMedico && matchQ;
    });
  }, [citas, calMedicoFilter, busqueda]);

  const calMonthCells = useMemo(() => {
    const year = calMonth.getFullYear();
    const month = calMonth.getMonth();
    const first = new Date(year, month, 1);
    const offset = (first.getDay() + 6) % 7;
    const total = new Date(year, month + 1, 0).getDate();

    const countsByDate = {};
    citasCalendarioFiltradas.forEach((c) => {
      if (c.fecha) countsByDate[c.fecha] = (countsByDate[c.fecha] || 0) + 1;
    });

    const cells = [];
    for (let i = 0; i < offset; i += 1) cells.push(null);
    for (let d = 1; d <= total; d += 1) {
      const iso = formatDateLocalISO(new Date(year, month, d));
      cells.push({
        day: d,
        iso,
        count: countsByDate[iso] || 0,
      });
    }
    return cells;
  }, [calMonth, citasCalendarioFiltradas]);

  // Doctores con citas en la fecha seleccionada del calendario
  const doctoresDelDia = useMemo(() => {
    const citasDia = citasCalendarioFiltradas
      .filter((c) => c.fecha === calSelectedDate)
      .sort((a, b) => (a.hora_inicio || '').localeCompare(b.hora_inicio || ''));

    const gruposMap = new Map();
    citasDia.forEach((cita) => {
      const key = cita.medico_id || cita.medico_nombre || 'sin-medico';
      if (!gruposMap.has(key)) {
        const medicoObj = medicos.find((m) => Number(m.id) === Number(cita.medico_id));
        gruposMap.set(key, {
          medicoId: cita.medico_id,
          medicoNombre: cita.medico_nombre || medicoObj?.nombre || 'Profesional',
          especialidad:
            cita.especialidad ||
            cita.especialidad_nombre ||
            medicoObj?.especialidad ||
            'Medicina',
          consultorio: cita.consultorio || medicoObj?.consultorio || 'Consultorio asignado',
          citas: [],
        });
      }
      gruposMap.get(key).citas.push(cita);
    });

    return Array.from(gruposMap.values()).sort((a, b) =>
      a.medicoNombre.localeCompare(b.medicoNombre)
    );
  }, [citasCalendarioFiltradas, calSelectedDate, medicos]);

  const totalCitasCalDia = useMemo(
    () => doctoresDelDia.reduce((acc, g) => acc + g.citas.length, 0),
    [doctoresDelDia]
  );

  // Datos filtrados por tab de tabla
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
          (c.especialidad || c.especialidad_nombre || '').toLowerCase().includes(q)
      );
    }

    return list;
  }, [activeTab, busqueda, sortAsc, medicos, especialidadesAdmin, especialidades, pacientes, reporteData, citas]);

  const paginatedRows = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredRows.slice(start, start + PAGE_SIZE);
  }, [filteredRows, page]);

  const handleGuardarMedico = async (e) => {
    e.preventDefault();
    setSavingMedico(true);
    setMedicoFormError('');
    try {
      const payload = {
        ...formMedico,
        especialidad_id: Number(formMedico.especialidad_id),
        duracion_cita_defecto_min: Number(formMedico.duracion_cita_defecto_min) || 30,
      };
      if (medicoEditando) {
        await editarMedico(medicoEditando.id, payload);
        showToast({
          type: 'success',
          title: 'Profesional actualizado',
          message: `Se guardaron los cambios de ${formMedico.nombre}.`,
        });
      } else {
        await agregarMedico(payload);
        showToast({
          type: 'success',
          title: 'Profesional creado',
          message: `${formMedico.nombre} quedó habilitado con horario estándar.`,
        });
      }
      setModalMedicoOpen(false);
      setMedicoEditando(null);
    } catch (err) {
      if (err.status === 403 && medicoEditando) {
        const target = medicoEditando;
        setModalMedicoOpen(false);
        setMedicoEditando(null);
        await recargarTodo();
        setPermisoTarget({ tipo: 'medico', id: target.id, fallback: target });
        showToast({
          type: 'warning',
          title: 'Autorización requerida',
          message: err.message || 'Debes solicitar permiso al usuario antes de guardar cambios.',
        });
        return;
      }
      setMedicoFormError(err.message || 'No fue posible guardar la información del profesional.');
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
          `"${(r.especialidad || r.especialidad_nombre || '').replace(/"/g, '""')}"`,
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
      subtitle="Supervisión operativa, calendario global de citas, analítica y gestión de usuarios."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setPacienteEditando(null);
              setModalPacienteOpen(true);
            }}
            className="btn-secondary text-xs"
          >
            <UserPlus className="h-4 w-4" />
            Nuevo Paciente
          </button>
          <button
            type="button"
            onClick={abrirNuevoMedico}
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

      {/* SECCIÓN 3: Gestión, Calendario y Tablas */}
      <section className="card-surface overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-[var(--mt-border)] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'profesionales', label: `Profesionales (${medicos.length})` },
              {
                id: 'especialidades',
                label: `Especialidades (${(especialidadesAdmin.length > 0 ? especialidadesAdmin : especialidades).length})`,
              },
              { id: 'pacientes', label: `Pacientes (${pacientes.length})` },
              { id: 'calendario', label: 'Calendario de Citas', icon: CalendarDays },
              { id: 'reportes', label: 'Reportes y Citas' },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    activeTab === tab.id
                      ? 'bg-[#123B50] text-white dark:bg-[#1687A8]'
                      : 'bg-[var(--mt-surface-alt)] text-[var(--mt-text-muted)] hover:text-[var(--mt-text)]'
                  }`}
                >
                  {Icon && <Icon className="h-3.5 w-3.5" />}
                  {tab.label}
                </button>
              );
            })}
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
                placeholder={
                  activeTab === 'calendario'
                    ? 'Buscar médico o paciente...'
                    : 'Buscar en la tabla...'
                }
                className="input-field pl-9 text-xs"
              />
            </div>

            {activeTab !== 'reportes' && activeTab !== 'calendario' && (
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

        {/* VISTA CALENDARIO GLOBAL DE CITAS POR MÉDICO */}
        {activeTab === 'calendario' && (
          <div className="grid gap-6 p-5 lg:grid-cols-12">
            {/* Minicalendario mensual + filtro por médico */}
            <aside className="space-y-4 lg:col-span-4 xl:col-span-4">
              <div className="rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface-alt)]/60 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1))
                    }
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--mt-border)] bg-[var(--mt-surface)] text-[var(--mt-text-muted)] hover:text-[var(--mt-text)]"
                    aria-label="Mes anterior"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="font-heading text-sm font-bold capitalize text-[var(--mt-text)]">
                    {MESES[calMonth.getMonth()]} {calMonth.getFullYear()}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1))
                    }
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--mt-border)] bg-[var(--mt-surface)] text-[var(--mt-text-muted)] hover:text-[var(--mt-text)]"
                    aria-label="Mes siguiente"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="mb-1.5 grid grid-cols-7 gap-1 text-center">
                  {DIAS_CAL.map((d) => (
                    <span
                      key={d}
                      className="text-[11px] font-semibold text-[var(--mt-text-muted)]"
                    >
                      {d}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {calMonthCells.map((cell, idx) => {
                    if (!cell) return <div key={`cal-empty-${idx}`} className="h-10" />;
                    const isSelected = cell.iso === calSelectedDate;
                    const isToday = cell.iso === todayISO;
                    return (
                      <button
                        key={cell.iso}
                        type="button"
                        onClick={() => setCalSelectedDate(cell.iso)}
                        className={`relative flex h-10 flex-col items-center justify-center rounded-lg text-xs font-semibold transition-colors ${
                          isSelected
                            ? 'bg-[#123B50] text-white dark:bg-[#1687A8]'
                            : 'bg-[var(--mt-surface)] text-[var(--mt-text)] hover:bg-[#E8F3F5] dark:hover:bg-[#1687A8]/15'
                        } ${isToday && !isSelected ? 'ring-1 ring-[#1687A8]' : ''}`}
                      >
                        <span>{cell.day}</span>
                        {cell.count > 0 && (
                          <span
                            className={`mt-0.5 rounded-full px-1 text-[9px] font-bold leading-tight ${
                              isSelected
                                ? 'bg-white/25 text-white'
                                : 'bg-[#E8F3F5] text-[#123B50] dark:bg-[#1687A8]/25 dark:text-[#2296B8]'
                            }`}
                          >
                            {cell.count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-[var(--mt-border)] pt-3">
                  <span className="text-[11px] text-[var(--mt-text-muted)]">
                    El número indica citas del día
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setCalSelectedDate(todayISO);
                      const d = parseISO(todayISO);
                      setCalMonth(new Date(d.getFullYear(), d.getMonth(), 1));
                    }}
                    className="text-xs font-semibold text-[#1687A8] hover:underline"
                  >
                    Ir a hoy
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface-alt)]/60 p-4">
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--mt-text-muted)]">
                  Filtrar por profesional
                </label>
                <select
                  value={calMedicoFilter}
                  onChange={(e) => setCalMedicoFilter(e.target.value)}
                  className="input-field text-xs"
                >
                  <option value="todos">Todos los profesionales</option>
                  {medicos.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nombre} — {m.especialidad || m.especialidad_nombre || 'General'}
                    </option>
                  ))}
                </select>
              </div>
            </aside>

            {/* Listado de doctores con citas en el día seleccionado */}
            <div className="space-y-4 lg:col-span-8 xl:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface-alt)] px-4 py-3">
                <div>
                  <h3 className="font-heading text-base font-bold capitalize text-[var(--mt-text)]">
                    {parseISO(calSelectedDate).toLocaleDateString('es-ES', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </h3>
                  <p className="text-xs text-[var(--mt-text-muted)]">
                    {doctoresDelDia.length}{' '}
                    {doctoresDelDia.length === 1 ? 'profesional con citas' : 'profesionales con citas'} ·{' '}
                    <strong className="text-[var(--mt-text)]">{totalCitasCalDia}</strong>{' '}
                    {totalCitasCalDia === 1 ? 'cita en total' : 'citas en total'}
                  </p>
                </div>
              </div>

              {doctoresDelDia.length === 0 ? (
                <EmptyState
                  icon={CalendarDays}
                  title="Sin citas médicas para esta fecha"
                  description="No hay doctores con citas programadas en este día con los filtros seleccionados."
                />
              ) : (
                <div className="space-y-4">
                  {doctoresDelDia.map((grupo) => (
                    <div
                      key={grupo.medicoId || grupo.medicoNombre}
                      className="overflow-hidden rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface)]"
                    >
                      {/* Cabecera del Doctor */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--mt-border)] bg-[var(--mt-surface-alt)]/70 px-4 py-3">
                        <div className="flex items-center gap-3">
                          <UserAvatar nombre={grupo.medicoNombre} size="md" />
                          <div>
                            <p className="font-heading text-sm font-bold text-[var(--mt-text)]">
                              {grupo.medicoNombre}
                            </p>
                            <p className="text-xs text-[var(--mt-text-muted)]">
                              <span className="font-medium text-[#1687A8]">
                                {grupo.especialidad}
                              </span>{' '}
                              · {grupo.consultorio}
                            </p>
                          </div>
                        </div>

                        <span className="rounded-full bg-[#E8F3F5] px-2.5 py-1 text-xs font-semibold text-[#123B50] dark:bg-[#1687A8]/20 dark:text-[#2296B8]">
                          {grupo.citas.length} {grupo.citas.length === 1 ? 'cita' : 'citas'}
                        </span>
                      </div>

                      {/* Citas de este doctor ese día */}
                      <div className="divide-y divide-[var(--mt-border)]">
                        {grupo.citas.map((cita) => (
                          <button
                            key={cita.id}
                            type="button"
                            onClick={() => setCitaDrawer(cita)}
                            className="flex w-full flex-col gap-2 px-4 py-3 text-left transition-colors hover:bg-[var(--mt-surface-alt)]/60 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="flex items-center gap-3">
                              <div className="flex w-24 shrink-0 items-center justify-center gap-1 rounded-lg border border-[var(--mt-border)] bg-[var(--mt-surface-alt)] px-2 py-1.5 text-xs font-bold text-[#123B50] dark:text-[#2296B8]">
                                <Clock className="h-3.5 w-3.5 shrink-0" />
                                <span>{cita.hora_inicio?.slice(0, 5)}</span>
                                <span className="font-normal text-[var(--mt-text-muted)]">
                                  – {cita.hora_fin?.slice(0, 5)}
                                </span>
                              </div>

                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-[var(--mt-text)]">
                                  {cita.paciente_nombre || 'Paciente'}
                                </p>
                                <p className="truncate text-xs text-[var(--mt-text-muted)]">
                                  {cita.codigo_cita || `#${cita.id}`}
                                  {cita.paciente_documento ? ` · ${cita.paciente_documento}` : ''}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <StatusBadge estado={cita.estado} />
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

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
                          {renderBotonEditarUsuario('medico', medico)}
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
                              <Pencil className="h-3.5 w-3.5" />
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
                    <th className="px-5 py-3 text-right">Acciones</th>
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
                          <div>
                            <span className="font-semibold text-[var(--mt-text)]">
                              {p.nombre} {p.apellido}
                            </span>
                            {typeof p.citas_count === 'number' && (
                              <p className="text-xs text-[var(--mt-text-muted)]">
                                {p.citas_count} {p.citas_count === 1 ? 'cita' : 'citas'}
                              </p>
                            )}
                          </div>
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
                      <td className="px-5 py-3.5 text-right">
                        {renderBotonEditarUsuario('paciente', p)}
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
                          {c.especialidad || c.especialidad_nombre || 'General'}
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

        {activeTab !== 'calendario' && (
          <Pagination
            currentPage={page}
            totalItems={filteredRows.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        )}
      </section>

      {/* Drawer de detalle de cita desde el Calendario Admin */}
      <Drawer
        isOpen={Boolean(citaDrawer)}
        onClose={() => setCitaDrawer(null)}
        title="Detalle de Cita Médica"
        subtitle={citaDrawer ? `Comprobante ${citaDrawer.codigo_cita || `#${citaDrawer.id}`}` : ''}
      >
        {citaDrawer && (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface-alt)] p-4">
              <div>
                <p className="text-xs text-[var(--mt-text-muted)]">Paciente</p>
                <p className="font-heading text-base font-bold text-[var(--mt-text)]">
                  {citaDrawer.paciente_nombre || 'Paciente'}
                </p>
                {citaDrawer.paciente_documento && (
                  <p className="text-xs text-[var(--mt-text-muted)]">
                    {citaDrawer.paciente_documento}
                  </p>
                )}
              </div>
              <StatusBadge estado={citaDrawer.estado} />
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <Stethoscope className="h-4 w-4 shrink-0 text-[#1687A8]" />
                <div>
                  <p className="font-semibold text-[var(--mt-text)]">
                    {citaDrawer.medico_nombre}
                  </p>
                  <p className="text-xs text-[var(--mt-text-muted)]">
                    {citaDrawer.especialidad || citaDrawer.especialidad_nombre || 'Medicina'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <CalendarDays className="h-4 w-4 shrink-0 text-[#1687A8]" />
                <span className="capitalize text-[var(--mt-text)]">
                  {citaDrawer.fecha
                    ? parseISO(citaDrawer.fecha).toLocaleDateString('es-ES', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })
                    : ''}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 shrink-0 text-[#1687A8]" />
                <span className="text-[var(--mt-text)]">
                  {citaDrawer.hora_inicio?.slice(0, 5)} – {citaDrawer.hora_fin?.slice(0, 5)}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 shrink-0 text-[#1687A8]" />
                <span className="text-[var(--mt-text)]">
                  {citaDrawer.consultorio || 'Consultorio asignado'}
                </span>
              </div>

              <div className="rounded-xl border border-[var(--mt-border)] p-4">
                <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--mt-text-muted)]">
                  <FileText className="h-3.5 w-3.5 text-[#1687A8]" />
                  Motivo de consulta
                </div>
                <p className="text-sm text-[var(--mt-text)]">
                  {citaDrawer.motivo_consulta || 'Sin motivo registrado.'}
                </p>
              </div>
            </div>
          </div>
        )}
      </Drawer>

      {/* Modal Agregar / Editar Profesional */}
      <Modal
        isOpen={modalMedicoOpen}
        onClose={() => {
          setModalMedicoOpen(false);
          setMedicoEditando(null);
        }}
        title={medicoEditando ? 'Editar Profesional de Salud' : 'Agregar Profesional de Salud'}
        subtitle={
          medicoEditando
            ? 'Actualiza la especialidad, consultorio y datos de contacto del médico.'
            : 'Registra un nuevo médico y asigna su especialidad y consultorio.'
        }
      >
        <form onSubmit={handleGuardarMedico} className="space-y-4">
          {medicoFormError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
              {medicoFormError}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--mt-text)]">
              Nombre completo
            </label>
            <input
              type="text"
              required
              minLength={4}
              value={formMedico.nombre}
              onChange={(e) => setFormMedico((p) => ({ ...p, nombre: e.target.value }))}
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
                required={!medicoEditando}
                value={formMedico.correo}
                onChange={(e) => setFormMedico((p) => ({ ...p, correo: e.target.value }))}
                placeholder={medicoEditando ? `Actual: ${medicoEditando.correo || ''} (opcional)` : 'laura.gomez@mediturno.com'}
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
                minLength={4}
                value={formMedico.tarjeta_profesional}
                onChange={(e) =>
                  setFormMedico((p) => ({ ...p, tarjeta_profesional: e.target.value }))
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
                value={formMedico.especialidad_id}
                onChange={(e) =>
                  setFormMedico((p) => ({ ...p, especialidad_id: e.target.value }))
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
                minLength={3}
                value={formMedico.consultorio}
                onChange={(e) => setFormMedico((p) => ({ ...p, consultorio: e.target.value }))}
                placeholder="Consultorio 204"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--mt-text)]">
              Duración estándar de cita (minutos)
            </label>
            <select
              value={formMedico.duracion_cita_defecto_min}
              onChange={(e) =>
                setFormMedico((p) => ({ ...p, duracion_cita_defecto_min: Number(e.target.value) }))
              }
              className="input-field"
            >
              {[15, 20, 30, 45, 60].map((min) => (
                <option key={min} value={min}>
                  {min} minutos
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 border-t border-[var(--mt-border)] pt-4">
            <button
              type="button"
              onClick={() => {
                setModalMedicoOpen(false);
                setMedicoEditando(null);
              }}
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
              {medicoEditando ? 'Guardar Cambios' : 'Guardar Profesional'}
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
          paciente={pacienteEditando}
          onClose={() => {
            setModalPacienteOpen(false);
            setPacienteEditando(null);
          }}
          onSave={async (payload) => {
            if (pacienteEditando) {
              try {
                await editarPacienteAdmin(pacienteEditando.id, payload);
                showToast({
                  type: 'success',
                  title: 'Paciente actualizado',
                  message: 'Los datos del paciente se actualizaron correctamente.',
                });
              } catch (err) {
                if (err.status === 403) {
                  const target = pacienteEditando;
                  setModalPacienteOpen(false);
                  setPacienteEditando(null);
                  await recargarTodo();
                  setPermisoTarget({ tipo: 'paciente', id: target.id, fallback: target });
                  showToast({
                    type: 'warning',
                    title: 'Autorización requerida',
                    message: err.message || 'Debes solicitar permiso al usuario antes de guardar cambios.',
                  });
                  return;
                }
                throw err;
              }
            } else {
              await crearPacienteAdmin(payload);
              showToast({
                type: 'success',
                title: 'Paciente registrado',
                message: 'El paciente fue creado correctamente.',
              });
            }
            setModalPacienteOpen(false);
            setPacienteEditando(null);
          }}
        />
      )}

      {/* Modal Solicitud Previa de Permiso para Editar */}
      <Modal
        isOpen={!!permisoTarget}
        onClose={() => {
          setPermisoTarget(null);
          setPermisoMotivo('');
        }}
        title="Autorización previa para editar perfil"
        subtitle={
          permisoTargetItem
            ? `${permisoTarget?.tipo === 'medico' ? 'Profesional' : 'Paciente'}: ${permisoTargetItem.nombre}`
            : ''
        }
        size="md"
      >
        {permisoTargetItem && (
          <div className="space-y-4">
            {permisoTargetItem.permiso_edicion_estado === 'pendiente' ? (
              <>
                <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
                  <div className="flex items-start gap-2.5">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0" />
                    <div className="space-y-1">
                      <p className="font-semibold">Solicitud pendiente de respuesta</p>
                      <p>
                        Ya enviaste una notificación a{' '}
                        <span className="font-semibold">{permisoTargetItem.nombre}</span>. Apenas
                        acepte desde la campanita de su cuenta, se habilitará automáticamente el
                        formulario de edición.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setPermisoTarget(null)}
                    className="btn-secondary"
                  >
                    Cerrar
                  </button>
                  <button
                    type="button"
                    onClick={handleVerificarPermiso}
                    disabled={verificandoPermiso}
                    className="btn-primary"
                  >
                    {verificandoPermiso ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <RefreshCw className="h-4 w-4" />
                    )}
                    Verificar respuesta
                  </button>
                </div>
              </>
            ) : (
              <form onSubmit={handleSolicitarPermiso} className="space-y-4">
                {permisoTargetItem.permiso_edicion_estado === 'rechazada' ? (
                  <div className="rounded-xl border border-red-200 bg-red-50/80 p-4 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
                    <div className="flex items-start gap-2.5">
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <div className="space-y-1">
                        <p className="font-semibold">Solicitud rechazada por el usuario</p>
                        <p>
                          El usuario rechazó la solicitud anterior. Por seguridad, debes solicitar
                          permiso nuevamente para poder editar su información.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : permisoTargetItem.permiso_edicion_estado === 'expirada' ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
                    <div className="flex items-start gap-2.5">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0" />
                      <div className="space-y-1">
                        <p className="font-semibold">La autorización anterior expiró</p>
                        <p>Envía una nueva solicitud de permiso al usuario para continuar.</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-sky-200 bg-sky-50/80 p-4 text-xs text-sky-800 dark:border-sky-900/50 dark:bg-sky-950/30 dark:text-sky-300">
                    <div className="flex items-start gap-2.5">
                      <Lock className="mt-0.5 h-4 w-4 shrink-0" />
                      <div className="space-y-1">
                        <p className="font-semibold">Protección de datos personales</p>
                        <p>
                          Para editar los datos de este usuario, primero debes solicitar su
                          autorización. Le llegará una notificación para aceptar o rechazar.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[var(--mt-text)]">
                    Motivo de la modificación (opcional)
                  </label>
                  <input
                    type="text"
                    maxLength={255}
                    value={permisoMotivo}
                    onChange={(e) => setPermisoMotivo(e.target.value)}
                    placeholder="Ej. Actualización de correo institucional o consultorio"
                    className="input-field"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setPermisoTarget(null);
                      setPermisoMotivo('');
                    }}
                    className="btn-secondary"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={solicitandoPermiso}
                    className="btn-primary"
                  >
                    {solicitandoPermiso && <Loader2 className="h-4 w-4 animate-spin" />}
                    {permisoTargetItem.permiso_edicion_estado === 'rechazada'
                      ? 'Solicitar permiso nuevamente'
                      : 'Solicitar permiso al usuario'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
