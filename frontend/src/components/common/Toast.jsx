import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useMediTurno } from '../../context/MediTurnoContext';

const TOAST_STYLES = {
  success: {
    container: 'border-emerald-200 bg-[var(--mt-surface)] text-[var(--mt-text)] dark:border-emerald-800/60',
    accent: 'bg-emerald-600',
    iconBg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
    Icon: CheckCircle2,
  },
  warning: {
    container: 'border-amber-200 bg-[var(--mt-surface)] text-[var(--mt-text)] dark:border-amber-800/60',
    accent: 'bg-amber-500',
    iconBg: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
    Icon: AlertTriangle,
  },
  error: {
    container: 'border-red-200 bg-[var(--mt-surface)] text-[var(--mt-text)] dark:border-red-800/60',
    accent: 'bg-red-600',
    iconBg: 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300',
    Icon: XCircle,
  },
  info: {
    container: 'border-[var(--mt-border)] bg-[var(--mt-surface)] text-[var(--mt-text)]',
    accent: 'bg-[#1687A8]',
    iconBg: 'bg-[#E8F3F5] text-[#123B50] dark:bg-[#163042] dark:text-[#7DD3E8]',
    Icon: Info,
  },
};

export function ToastContainer() {
  const { toasts, dismissToast } = useMediTurno();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed top-5 right-5 z-[110] flex w-full max-w-sm flex-col gap-3 pointer-events-none px-4 sm:px-0"
      aria-live="polite"
      role="region"
      aria-label="Notificaciones del sistema"
    >
      {toasts.map((toast) => {
        const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
        const Icon = style.Icon;

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto relative overflow-hidden rounded-2xl border p-4 shadow-elevated animate-fade-in-up ${style.container}`}
          >
            <div className={`absolute inset-y-0 left-0 w-1 ${style.accent}`} />
            <div className="flex items-start gap-3 pl-1.5">
              <div className={`mt-0.5 rounded-xl p-1.5 shrink-0 ${style.iconBg}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                {toast.title && (
                  <p className="text-sm font-semibold text-[var(--mt-text)]">{toast.title}</p>
                )}
                {toast.message && (
                  <p className="mt-0.5 text-xs text-[var(--mt-text-muted)] leading-snug">
                    {toast.message}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="rounded-lg p-1 text-[var(--mt-text-muted)] hover:bg-[var(--mt-surface-alt)] hover:text-[var(--mt-text)] transition-colors"
                aria-label="Cerrar notificación"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
