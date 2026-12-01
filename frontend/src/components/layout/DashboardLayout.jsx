import { NavLink } from 'react-router-dom';
import {
  CalendarCheck,
  CalendarPlus,
  ClipboardList,
  LayoutDashboard,
} from 'lucide-react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { useAuth } from '../../context/AuthContext';

const ROLE_NAV_ITEMS = {
  paciente: [
    { to: '/paciente/citas', label: 'Mis Citas', icon: CalendarCheck },
    { to: '/paciente/reservar', label: 'Reservar Cita', icon: CalendarPlus },
  ],
  medico: [
    { to: '/medico/agenda', label: 'Agenda del Día', icon: ClipboardList },
  ],
  administrador: [
    { to: '/admin/dashboard', label: 'Panel Administrativo', icon: LayoutDashboard },
  ],
};

export function DashboardLayout({ title, subtitle, actions, children }) {
  const { user } = useAuth();
  const navItems = ROLE_NAV_ITEMS[user?.rol] || [];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F1F5F9] font-sans antialiased transition-colors duration-200">
      <Navbar />

      {/* Sub-barra de navegación de módulo */}
      <div className="border-b border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#1E293B] transition-colors">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 py-3">
            <nav className="flex items-center gap-2" aria-label="Navegación de panel">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-mono transition-all ${
                        isActive
                          ? 'bg-[#0284C7] text-[#FFFFFF] dark:bg-[#38BDF8] dark:text-[#0B1120]'
                          : 'text-[#0F172A] hover:bg-[#FFFFFF] dark:text-[#F1F5F9] dark:hover:bg-[#1E293B]'
                      }`
                    }
                  >
                    <Icon className="h-3.5 w-3.5 text-[#38BDF8] dark:text-current" />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>

            {actions && <div className="flex items-center gap-2">{actions}</div>}
          </div>
        </div>
      </div>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {(title || subtitle) && (
          <div className="mb-8">
            {title && (
              <h1 className="text-3xl sm:text-4xl font-heading font-extrabold tracking-[-0.025em] text-[#0F172A] dark:text-[#F1F5F9]">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="mt-1.5 text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
        )}

        {children}
      </main>

      <Footer />
    </div>
  );
}

