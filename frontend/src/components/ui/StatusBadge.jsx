import {
  AlertCircle,
  CheckCircle2,
  Clock,
  UserCheck,
  XCircle,
} from 'lucide-react';

const STATUS_CONFIG = {
  programada: {
    label: 'Programada',
    icon: Clock,
    classes:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
  },
  confirmada: {
    label: 'Confirmada',
    icon: CheckCircle2,
    classes:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60',
  },
  completada: {
    label: 'Atendida',
    icon: UserCheck,
    classes:
      'bg-[#E8F3F5] text-[#123B50] border-[#1687A8]/30 dark:bg-[#163042] dark:text-[#7DD3E8] dark:border-[#2296B8]/40',
  },
  cancelada: {
    label: 'Cancelada',
    icon: XCircle,
    classes:
      'bg-red-50 text-red-800 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800/60',
  },
  no_asistio: {
    label: 'No asistió',
    icon: AlertCircle,
    classes:
      'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700',
  },
  autoedicion_paciente: {
    label: 'Autoedición',
    icon: UserCheck,
    classes:
      'bg-[#E8F3F5] text-[#123B50] border-[#1687A8]/30 dark:bg-[#163042] dark:text-[#7DD3E8] dark:border-[#2296B8]/40',
  },
  solicitud_admin_creada: {
    label: 'Solicitud Admin',
    icon: Clock,
    classes:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
  },
  solicitud_aprobada: {
    label: 'Aprobada',
    icon: CheckCircle2,
    classes:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60',
  },
  solicitud_rechazada: {
    label: 'Rechazada',
    icon: XCircle,
    classes:
      'bg-red-50 text-red-800 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800/60',
  },
  solicitud_expirada: {
    label: 'Expirada',
    icon: AlertCircle,
    classes:
      'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700',
  },
};

export function StatusBadge({ estado, className = '' }) {
  const cfg = STATUS_CONFIG[estado] || STATUS_CONFIG.programada;
  const Icon = cfg.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${cfg.classes} ${className}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{cfg.label}</span>
    </span>
  );
}
