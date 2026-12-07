import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { apiRequest } from '../services/api';
import { useAuth } from './AuthContext';

const MediTurnoContext = createContext(null);

export function MediTurnoProvider({ children }) {
  const { user, isAuthenticated } = useAuth();

  const [especialidades, setEspecialidades] = useState([]);
  const [especialidadesAdmin, setEspecialidadesAdmin] = useState([]);
  const [medicos, setMedicos] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [citas, setCitas] = useState([]);
  const [metricasAdmin, setMetricasAdmin] = useState(null);
  const [notificaciones, setNotificaciones] = useState([]);
  const [solicitudesCambio, setSolicitudesCambio] = useState([]);
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ type = 'info', title, message, duration = 4500 }) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, title, message }]);
      if (duration > 0) {
        setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
      return id;
    },
    [dismissToast]
  );

  // Cargar catálogos públicos desde Laravel + MySQL
  const cargarCatalogos = useCallback(async () => {
    try {
      const [espRes, medRes] = await Promise.all([
        apiRequest('/especialidades'),
        apiRequest('/medicos'),
      ]);
      if (espRes?.data) setEspecialidades(espRes.data);
      if (medRes?.data) setMedicos(medRes.data);
    } catch {
      // Silencioso en caso de fallo transitorio
    }
  }, []);

  useEffect(() => {
    cargarCatalogos();
  }, [cargarCatalogos]);

  // Cargar citas, métricas y notificaciones del usuario autenticado
  const cargarDatosPrivados = useCallback(async () => {
    if (!isAuthenticated || !user) {
      setCitas([]);
      setPacientes([]);
      setEspecialidadesAdmin([]);
      setMetricasAdmin(null);
      setNotificaciones([]);
      setSolicitudesCambio([]);
      return;
    }

    try {
      const peticiones = [
        apiRequest('/citas'),
        apiRequest('/notificaciones'),
        apiRequest('/profile/solicitudes-cambio'),
      ];
      if (user.rol === 'administrador') {
        peticiones.push(apiRequest('/pacientes'));
        peticiones.push(apiRequest('/especialidades?todas=1'));
      }

      const [citasRes, notifRes, solRes, pacientesRes, espAdminRes] = await Promise.all(peticiones);
      if (citasRes?.data) setCitas(citasRes.data);
      if (citasRes?.metricas) setMetricasAdmin(citasRes.metricas);
      if (notifRes?.data) setNotificaciones(notifRes.data);
      if (solRes?.data) setSolicitudesCambio(solRes.data);
      if (pacientesRes?.data) setPacientes(pacientesRes.data);
      if (espAdminRes?.data) setEspecialidadesAdmin(espAdminRes.data);
    } catch {
      // Ignorado si sesión expiró
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    cargarDatosPrivados();
  }, [cargarDatosPrivados]);

  const marcarNotificacionesLeidas = useCallback(async () => {
    setNotificaciones((prev) => prev.map((n) => ({ ...n, leida: true })));
    try {
      await apiRequest('/notificaciones/leer', { method: 'POST' });
    } catch {
      // Ignorar
    }
  }, []);

  const crearCita = useCallback(
    async ({
      medico,
      fechaISO,
      slot,
      motivoConsulta,
      simularConflicto = false,
    }) => {
      const [year, month, day] = fechaISO.split('-').map(Number);
      const [hIni, mIni] = slot.inicio.split(':').map(Number);
      const [hFin, mFin] = slot.fin.split(':').map(Number);

      const inicioDate = new Date(year, month - 1, day, hIni, mIni, 0, 0);
      const finDate = new Date(year, month - 1, day, hFin, mFin, 0, 0);

      const res = await apiRequest('/citas', {
        method: 'POST',
        body: {
          medico_id: medico.id,
          especialidad_id: medico.especialidad_id,
          fecha_hora_inicio: slot.fecha_hora_inicio || inicioDate.toISOString(),
          fecha_hora_fin: slot.fecha_hora_fin || finDate.toISOString(),
          motivo_consulta: motivoConsulta?.trim() || 'Consulta médica general',
          simular_conflicto: simularConflicto,
        },
      });

      await cargarDatosPrivados();
      return res.data;
    },
    [cargarDatosPrivados]
  );

  const cancelarCita = useCallback(
    async (citaId, motivoCancelacion) => {
      await apiRequest(`/citas/${citaId}/cancelar`, {
        method: 'PUT',
        body: {
          motivo_cancelacion: motivoCancelacion || 'Cancelada por el paciente',
        },
      });
      await cargarDatosPrivados();
    },
    [cargarDatosPrivados]
  );

  const reprogramarCita = useCallback(
    async (citaId, { fechaISO, slot }) => {
      const [year, month, day] = fechaISO.split('-').map(Number);
      const [hIni, mIni] = slot.inicio.split(':').map(Number);
      const [hFin, mFin] = slot.fin.split(':').map(Number);

      const inicioDate = new Date(year, month - 1, day, hIni, mIni, 0, 0);
      const finDate = new Date(year, month - 1, day, hFin, mFin, 0, 0);

      const res = await apiRequest(`/citas/${citaId}/reprogramar`, {
        method: 'PUT',
        body: {
          fecha_hora_inicio: slot.fecha_hora_inicio || inicioDate.toISOString(),
          fecha_hora_fin: slot.fecha_hora_fin || finDate.toISOString(),
        },
      });
      await cargarDatosPrivados();
      return res.data;
    },
    [cargarDatosPrivados]
  );

  const actualizarEstadoCitaMedico = useCallback(
    async (citaId, nuevoEstado) => {
      await apiRequest(`/citas/${citaId}/estado`, {
        method: 'PUT',
        body: { estado: nuevoEstado },
      });
      await cargarDatosPrivados();
    },
    [cargarDatosPrivados]
  );

  const agregarMedico = useCallback(async (nuevoMedicoData) => {
    const res = await apiRequest('/medicos', {
      method: 'POST',
      body: {
        nombre: nuevoMedicoData.nombre.trim(),
        correo: nuevoMedicoData.correo.trim().toLowerCase(),
        tarjeta_profesional: nuevoMedicoData.tarjeta_profesional.trim().toUpperCase(),
        especialidad_id: Number(nuevoMedicoData.especialidad_id),
        consultorio: nuevoMedicoData.consultorio.trim(),
        duracion_cita_defecto_min: Number(nuevoMedicoData.duracion_cita_defecto_min) || 30,
      },
    });
    if (res?.data) {
      setMedicos((prev) => [...prev, res.data]);
    }
    return res.data;
  }, []);

  const editarMedico = useCallback(
    async (medicoId, medicoData) => {
      const body = {
        nombre: medicoData.nombre.trim(),
        tarjeta_profesional: medicoData.tarjeta_profesional.trim().toUpperCase(),
        especialidad_id: Number(medicoData.especialidad_id),
        consultorio: medicoData.consultorio.trim(),
        duracion_cita_defecto_min: Number(medicoData.duracion_cita_defecto_min) || 30,
      };
      if (medicoData.correo && medicoData.correo.trim()) {
        body.correo = medicoData.correo.trim().toLowerCase();
      }
      const res = await apiRequest(`/medicos/${medicoId}`, {
        method: 'PUT',
        body,
      });
      if (res?.data) {
        setMedicos((prev) =>
          prev.map((m) => (m.id === medicoId ? res.data : m))
        );
      }
      await Promise.all([cargarCatalogos(), cargarDatosPrivados()]);
      return res?.data;
    },
    [cargarCatalogos, cargarDatosPrivados]
  );

  const toggleEstadoMedico = useCallback(async (medicoId) => {
    const res = await apiRequest(`/medicos/${medicoId}/toggle`, {
      method: 'PATCH',
    });
    if (res?.data) {
      setMedicos((prev) =>
        prev.map((m) => (m.id === medicoId ? res.data : m))
      );
    }
  }, []);

  const crearPacienteAdmin = useCallback(
    async (payload) => {
      const res = await apiRequest('/pacientes', {
        method: 'POST',
        body: payload,
      });
      if (res?.data) {
        setPacientes((prev) => [res.data, ...prev]);
        await cargarDatosPrivados();
      }
      return res.data;
    },
    [cargarDatosPrivados]
  );

  const editarPacienteAdmin = useCallback(
    async (pacienteId, payload) => {
      const res = await apiRequest(`/pacientes/${pacienteId}`, {
        method: 'PUT',
        body: payload,
      });
      if (res?.data) {
        setPacientes((prev) =>
          prev.map((p) => (p.id === pacienteId ? res.data : p))
        );
      }
      await Promise.all([cargarCatalogos(), cargarDatosPrivados()]);
      return res?.data;
    },
    [cargarCatalogos, cargarDatosPrivados]
  );

  const solicitarPermisoEdicion = useCallback(
    async (entidadTipo, entidadId, motivo = '') => {
      const res = await apiRequest('/admin/permisos-edicion', {
        method: 'POST',
        body: {
          entidad_tipo: entidadTipo,
          entidad_id: Number(entidadId),
          ...(motivo?.trim() ? { motivo: motivo.trim() } : {}),
        },
      });
      if (entidadTipo === 'medico') {
        setMedicos((prev) =>
          prev.map((m) =>
            m.id === Number(entidadId) ? { ...m, permiso_edicion_estado: 'pendiente' } : m
          )
        );
      } else {
        setPacientes((prev) =>
          prev.map((p) =>
            p.id === Number(entidadId) ? { ...p, permiso_edicion_estado: 'pendiente' } : p
          )
        );
      }
      await Promise.all([cargarCatalogos(), cargarDatosPrivados()]);
      showToast({
        type: 'info',
        title: 'Permiso solicitado',
        message: res?.message || 'Se envió una notificación al usuario para autorizar la edición.',
      });
      return res?.data;
    },
    [cargarCatalogos, cargarDatosPrivados, showToast]
  );

  const crearEspecialidad = useCallback(
    async (payload) => {
      const res = await apiRequest('/especialidades', {
        method: 'POST',
        body: payload,
      });
      await Promise.all([cargarCatalogos(), cargarDatosPrivados()]);
      return res.data;
    },
    [cargarCatalogos, cargarDatosPrivados]
  );

  const actualizarEspecialidad = useCallback(
    async (id, payload) => {
      const res = await apiRequest(`/especialidades/${id}`, {
        method: 'PUT',
        body: payload,
      });
      await Promise.all([cargarCatalogos(), cargarDatosPrivados()]);
      return res.data;
    },
    [cargarCatalogos, cargarDatosPrivados]
  );

  const toggleEspecialidad = useCallback(
    async (id) => {
      const res = await apiRequest(`/especialidades/${id}/toggle`, {
        method: 'PATCH',
      });
      await Promise.all([cargarCatalogos(), cargarDatosPrivados()]);
      return res.data;
    },
    [cargarCatalogos, cargarDatosPrivados]
  );

  const unreadCount = useMemo(
    () =>
      notificaciones.filter((n) => !n.leida).length +
      solicitudesCambio.filter((s) => s.estado === 'pendiente').length,
    [notificaciones, solicitudesCambio]
  );

  const aprobarSolicitudCambio = useCallback(
    async (solicitudId) => {
      const res = await apiRequest(`/profile/solicitudes-cambio/${solicitudId}/aprobar`, {
        method: 'POST',
      });
      await cargarDatosPrivados();
      return res;
    },
    [cargarDatosPrivados]
  );

  const rechazarSolicitudCambio = useCallback(
    async (solicitudId, motivo) => {
      const res = await apiRequest(`/profile/solicitudes-cambio/${solicitudId}/rechazar`, {
        method: 'POST',
        body: motivo ? { motivo_rechazo: motivo } : undefined,
      });
      await cargarDatosPrivados();
      return res;
    },
    [cargarDatosPrivados]
  );

  const value = {
    especialidades,
    especialidadesAdmin,
    medicos,
    pacientes,
    citas,
    metricasAdmin,
    notificaciones,
    solicitudesCambio,
    unreadCount,
    toasts,
    showToast,
    dismissToast,
    marcarNotificacionesLeidas,
    aprobarSolicitudCambio,
    rechazarSolicitudCambio,
    crearCita,
    cancelarCita,
    reprogramarCita,
    actualizarEstadoCitaMedico,
    agregarMedico,
    editarMedico,
    toggleEstadoMedico,
    crearPacienteAdmin,
    editarPacienteAdmin,
    solicitarPermisoEdicion,
    crearEspecialidad,
    actualizarEspecialidad,
    toggleEspecialidad,
    recargarTodo: async () => {
      await Promise.all([cargarCatalogos(), cargarDatosPrivados()]);
    },
  };

  return (
    <MediTurnoContext.Provider value={value}>{children}</MediTurnoContext.Provider>
  );
}

export function useMediTurno() {
  const ctx = useContext(MediTurnoContext);
  if (!ctx) {
    throw new Error('useMediTurno debe utilizarse dentro de un MediTurnoProvider');
  }
  return ctx;
}
