import { useEffect, useRef, useState } from 'react';
import { Camera, Loader2, Trash2, Upload } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useMediTurno } from '../../context/MediTurnoContext';
import { Modal } from '../ui/Modal';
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

  if (!user) return null;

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

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Foto de Perfil"
      subtitle="Personaliza tu avatar institucional (JPG, PNG o WEBP · Máx. 2 MB)"
      maxWidth="max-w-md"
    >
      <div className="flex flex-col items-center gap-4 py-2">
        <div className="relative">
          <UserAvatar
            src={previewUrl || user.avatar_url}
            nombre={user.nombre}
            apellido={user.apellido}
            iniciales={user.iniciales}
            size="xl"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[var(--mt-surface)] bg-[#1687A8] text-white shadow-sm hover:bg-[#123B50] transition-colors"
            aria-label="Cambiar imagen"
          >
            <Camera className="h-4 w-4" />
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="btn-secondary text-xs"
        >
          <Upload className="h-3.5 w-3.5" />
          {selectedFile ? selectedFile.name : 'Seleccionar imagen desde tu equipo'}
        </button>

        {errorMsg && (
          <div className="w-full rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-center text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
            {errorMsg}
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--mt-border)] pt-4">
        {user.avatar_url ? (
          <button
            type="button"
            disabled={submitting}
            onClick={handleRemove}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 dark:border-red-900/40 dark:text-red-400 dark:hover:bg-red-950/30"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Restaurar respaldo
          </button>
        ) : (
          <span />
        )}

        <div className="flex items-center gap-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancelar
          </button>
          <button
            type="button"
            disabled={submitting || !selectedFile}
            onClick={handleUpload}
            className="btn-primary"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Guardar Foto
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default ModalPerfilAvatar;
