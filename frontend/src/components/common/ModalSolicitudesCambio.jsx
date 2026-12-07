import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Clock, Loader2, ShieldCheck, XCircle } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { StatusBadge } from '../ui/StatusBadge';
import { apiRequest } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useMediTurno } from '../../context/MediTurnoContext';

export function ModalSolicitudesCambio({ isOpen, onClose, onResponded }) {
  const { checkSession } = useAuth();
  const { showToast, cargarNotificaciones } = useMediTurno();
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [motivos, setMotivos] = useState({});

  const cargarSolicitudes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/profile/solicitudes-cambio');
      setSolicitudes(res?.data || []);
    } catch (err) {
      showToast({ type: 'error', title: 'Error', message: err.message });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (isOpen) {
      cargarSolicitudes();
    }
  }, [isOpen, cargarSolicitudes]);

  const handleAprobar = async (id) => {
    setProcessingId(id);
    try {
      const res = await apiRequest(`/profile/solicitudes-cambio/${id}/aprobar`, {
        method: 'POST',
      });
      showToast({
        type: 'success',
        title: 'Cambios autorizados',
        message: res?.message || 'Tus datos personales fueron actualizados.',
      });
      await checkSession();
      await cargarNotificaciones();
      await cargarSolicitudes();
      onResponded?.();
    } catch (err) {
      showToast({ type: 'error', title: 'No se pudo autorizar', message: err.message });
    } finally {
      setProcessingId(null);
    }
  };

  const handleRechazar = async (id) => {
    setProcessingId(id);
    try {
      const res = await apiRequest(`/profile/solicitudes-cambio/${id}/rechazar`, {
        method: 'POST',
        body: { motivo_rechazo: motivos[id] || undefined },
      });
      showToast({
        type: 'info',
        title: 'Solicitud rechazada',
        message: res?.message || 'No se aplicaron cambios en tus datos.',
      });
      await cargarNotificaciones();
      await cargarSolicitudes();
      onResponded?.();
    } catch (err) {
      showToast({ type: 'error', title: 'Error al rechazar', message: err.message });
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Solicitudes de Cambio de Datos"
      subtitle="Autoriza o rechaza las modificaciones propuestas por un administrador."
      maxWidth="max-w-2xl"
    >
      {loading ? (
        <div className="flex items-center justify-center py-10 text-sm text-[var(--mt-text-muted)]">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Cargando solicitudes...
        </div>
      ) : solicitudes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--mt-border)] p-8 text-center">
          <ShieldCheck className="mx-auto h-8 w-8 text-[#1687A8]" />
          <p className="mt-2 text-sm font-medium text-[var(--mt-text)]">
            No tienes solicitudes de cambio registradas
          </p>
          <p className="mt-1 text-xs text-[var(--mt-text-muted)]">
            Cuando un administrador proponga modificar tus datos personales, aparecerá aquí para tu autorización.
          </p>
        </div>
      ) : (
        <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
          {solicitudes.map((sol) => {
            const isPending = sol.estado === 'pendiente';
            const isBusy = processingId === sol.id;

            return (
              <div
                key={sol.id}
                className="rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface-alt)] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[var(--mt-text)]">
                      Solicitud #{sol.id} · Solicitada por {sol.admin_nombre}
                    </p>
                    <p className="text-[11px] text-[var(--mt-text-muted)] flex items-center gap-1 mt-0.5">
                      <Clock className="h-3 w-3" />
                      {sol.created_at ? new Date(sol.created_at).toLocaleString('es-CO') : ''}
                      {isPending && sol.expira_en
                        ? ` · Expira: ${new Date(sol.expira_en).toLocaleString('es-CO')}`
                        : ''}
                    </p>
                  </div>
                  <StatusBadge status={sol.estado} />
                </div>

                <div className="rounded-lg border border-[var(--mt-border)] bg-[var(--mt-surface)] divide-y divide-[var(--mt-border)]">
                  {(sol.cambios || []).map((c, idx) => (
                    <div key={`${sol.id}-${c.campo}-${idx}`} className="px-3 py-2 text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                      <span className="font-semibold text-[var(--mt-text)]">{c.etiqueta}</span>
                      <div className="flex items-center gap-2 font-mono text-[11px]">
                        <span className="line-through text-[var(--mt-text-muted)]">{c.anterior || '—'}</span>
                        <span className="text-[var(--mt-text-muted)]">→</span>
                        <span className="font-semibold text-[#1687A8] dark:text-[#38BDF8]">
                          {c.propuesto || '—'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {sol.motivo_rechazo && (
                  <p className="text-[11px] text-red-600 dark:text-red-400">
                    Motivo de rechazo: {sol.motivo_rechazo}
                  </p>
                )}

                {isPending && (
                  <div className="space-y-2.5 pt-1">
                    <input
                      type="text"
                      value={motivos[sol.id] || ''}
                      onChange={(e) => setMotivos((prev) => ({ ...prev, [sol.id]: e.target.value }))}
                      placeholder="Motivo opcional si deseas rechazar..."
                      className="input-field text-xs py-1.5"
                    />
                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleRechazar(sol.id)}
                        className="btn-secondary text-xs text-red-600 dark:text-red-400 border-red-300 dark:border-red-800"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Rechazar
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleAprobar(sol.id)}
                        className="btn-primary text-xs"
                      >
                        {isBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                        Aceptar cambios
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Modal>
  );
}
