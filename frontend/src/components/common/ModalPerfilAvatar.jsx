import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Camera, Loader2, Trash2, Upload, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useMediTurno } from '../../context/MediTurnoContext';
import { UserAvatar } from './UserAvatar';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

export function ModalPerfilAvatar({ isOpen, onClose }) {
  const { user, uploadAvatar, removeAvatar } = useAuth();
  const { showToast, recargarTodo } = useMediTurno();
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setSelectedFile(null);
      setPreviewUrl(null);
      setErrorMsg('');
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  if (!isOpen || !user) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setErrorMsg('');
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrorMsg('Formato no válido. Usa JPG, JPEG, PNG o WEBP.');
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setErrorMsg('La imagen supera el límite máximo permitido de 2 MB.');
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setErrorMsg('Selecciona una imagen primero.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      await uploadAvatar(selectedFile);
      await recargarTodo();
      showToast({
        type: 'success',
        title: 'Foto de perfil actualizada',
        message: 'Tu imagen de perfil se guardó correctamente.',
      });
      onClose();
    } catch (err) {
      setErrorMsg(err.message || 'No fue posible subir la imagen.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemove = async () => {
    setSubmitting(true);
    setErrorMsg('');
    try {
      await removeAvatar();
      await recargarTodo();
      setSelectedFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      showToast({
        type: 'info',
        title: 'Foto eliminada',
        message: 'Se restauró tu avatar de respaldo con iniciales.',
      });
      onClose();
    } catch (err) {
      setErrorMsg(err.message || 'No fue posible eliminar la foto.');
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-avatar-titulo"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9] p-6 shadow-2xl animate-fade-in-up">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] dark:border-[#334155] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0284C7]/10 text-[#0284C7] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]">
              <Camera className="h-4 w-4" />
            </div>
            <div>
              <h3 id="modal-avatar-titulo" className="text-base font-semibold">
                Foto de Perfil
              </h3>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                {user.nombre} {user.apellido} · {user.rol}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-full p-1 text-[#475569] dark:text-[#94A3B8] hover:bg-[#E2E8F0]/60 dark:hover:bg-[#334155]"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 flex flex-col items-center space-y-4">
          <UserAvatar
            src={previewUrl || user.avatar_url}
            nombre={user.nombre}
            apellido={user.apellido}
            size="xl"
            className="ring-4 ring-[#0284C7]/20 dark:ring-[#38BDF8]/25"
          />

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="text-center space-y-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={submitting}
              className="btn-secondary text-xs px-4 py-2"
            >
              <Upload className="h-3.5 w-3.5" />
              {selectedFile ? 'Elegir otra imagen' : 'Seleccionar imagen'}
            </button>
            <p className="text-[11px] font-mono text-[#475569] dark:text-[#94A3B8]">
              Formatos: JPG, PNG o WEBP · Máximo 2 MB
            </p>
          </div>

          {errorMsg && (
            <p className="w-full rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-3 py-2 text-xs text-red-700 dark:text-red-300 text-center">
              {errorMsg}
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] dark:border-[#334155] pt-4">
          {user.avatar_url ? (
            <button
              type="button"
              onClick={handleRemove}
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-300 dark:border-red-800 px-3.5 py-2 text-xs font-mono text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Restaurar respaldo
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="btn-secondary text-xs px-4 py-2"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleUpload}
              disabled={submitting || !selectedFile}
              className="btn-primary text-xs px-4 py-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Guardando...
                </>
              ) : (
                'Guardar Foto'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
