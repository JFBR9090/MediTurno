import { Lock, ShieldCheck } from 'lucide-react';
import { Logo } from '../common/Logo';

export function Footer() {
  return (
    <footer className="border-t border-[var(--mt-border)] bg-[#123B50] dark:bg-[#081018] text-white mt-auto transition-colors duration-200">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <Logo size="sm" variant="dark" />
            <p className="text-xs text-slate-300 leading-relaxed max-w-xs">
              Plataforma clínica para agendamiento médico sin solapamientos,
              control de horarios en tiempo real y gestión integral de citas.
            </p>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs font-heading font-semibold uppercase tracking-wider text-[#7DD3E8]">
              Privacidad y Seguridad
            </h4>
            <div className="flex items-start gap-2 text-xs text-slate-300 leading-relaxed">
              <ShieldCheck className="h-4 w-4 text-[#7DD3E8] shrink-0 mt-0.5" />
              <p>
                Cumplimiento de la <strong className="text-white">Ley 1581 de 2012 de Colombia</strong>{' '}
                (Protección de Datos Personales).
              </p>
            </div>
            <div className="flex items-start gap-2 text-xs text-slate-300 leading-relaxed">
              <Lock className="h-4 w-4 text-[#7DD3E8] shrink-0 mt-0.5" />
              <p>
                Sesiones protegidas mediante cookies <code className="text-[#7DD3E8]">HttpOnly</code> y control de acceso por roles.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-heading font-semibold uppercase tracking-wider text-[#7DD3E8]">
              Atención Institucional
            </h4>
            <p className="text-xs text-slate-300">
              Centro Médico MediTurno — Sede Principal
            </p>
            <p className="text-xs text-slate-300">
              Lunes a Viernes: 08:00 AM - 04:00 PM | Sábados: 08:00 AM - 12:00 PM
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} MediTurno. Todos los derechos reservados.</p>
          <p>Plataforma de Gestión Clínica</p>
        </div>
      </div>
    </footer>
  );
}
