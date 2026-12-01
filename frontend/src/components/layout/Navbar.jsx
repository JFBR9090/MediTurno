import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  CalendarCheck,
  LogOut,
  Menu,
  Shield,
  ShieldCheck,
  Stethoscope,
  User,
  X,
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { ThemeToggle } from '../common/ThemeToggle';
import { useAuth } from '../../context/AuthContext';
import { useMediTurno } from '../../context/MediTurnoContext';
import { useTheme } from '../../context/ThemeContext';

const ROLE_DEFAULT_ROUTES = {
  paciente: '/paciente/citas',
  profesional: '/medico/agenda',
  medico: '/medico/agenda',
  administrador: '/admin/dashboard',
};

const ROLE_LABELS = {
  paciente: 'Paciente',
  profesional: 'Profesional Médico',
  medico: 'Profesional Médico',
  administrador: 'Administrador',
};

const ROLE_BADGE_COLORS = {
  paciente: 'bg-[#FFFFFF] text-[#1A241E] border-[#E5E7E2]/80 dark:bg-[#1C2420] dark:text-[#6EE7B7] dark:border-[#2B3731]',
  profesional: 'bg-[#6EE7B7] text-[#1A241E] border-[#6EE7B7] dark:bg-[#6EE7B7] dark:text-[#121714]',
  medico: 'bg-[#6EE7B7] text-[#1A241E] border-[#6EE7B7] dark:bg-[#6EE7B7] dark:text-[#121714]',
  administrador: 'bg-[#3B6E52] text-[#FFFFFF] border-[#3B6E52] dark:bg-[#2B3731] dark:text-[#ECF2EE] dark:border-[#3a5e30]',
};

export function Navbar() {
  const { user, isAuthenticated, loginDemo, logout } = useAuth();
  const { notificaciones, unreadCount, marcarNotificacionesLeidas, showToast } = useMediTurno();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const handleDemoSelect = async (roleKey) => {
    try {
      const demoUser = await loginDemo(roleKey);
      if (!demoUser) return;
      setMobileOpen(false);
      showToast({
        type: 'info',
        title: `Sesión: ${ROLE_LABELS[demoUser.rol] || demoUser.rol}`,
        message: `Ingresaste como ${demoUser.nombre} ${demoUser.apellido}.`,
      });
      navigate(ROLE_DEFAULT_ROUTES[demoUser.rol] || '/');
    } catch (err) {
      showToast({
        type: 'error',
        title: 'No se pudo iniciar la sesión demo',
        message: err.message,
      });
    }
  };

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    setNotifOpen(false);
    showToast({
      type: 'info',
      title: 'Sesión cerrada',
      message: 'Has salido de forma segura de MediTurno.',
    });
    navigate('/login');
  };

  const handleToggleNotif = () => {
    const next = !notifOpen;
    setNotifOpen(next);
    if (next && unreadCount > 0) {
      marcarNotificacionesLeidas();
    }
  };

  const userRol = user?.rol || 'paciente';
  const roleLabel = ROLE_LABELS[userRol] || userRol;
  const badgeColor = ROLE_BADGE_COLORS[userRol] || 'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E7E2] dark:border-[#2B3731] bg-[#FAF9F6]/95 dark:bg-[#121714]/95 backdrop-blur-md transition-colors">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Marca */}
        <Link
          to={isAuthenticated ? (ROLE_DEFAULT_ROUTES[userRol] || '/') : '/login'}
          className="shrink-0 focus:outline-none"
        >
          <Logo size="md" variant={isDark ? 'dark' : 'light'} />
        </Link>

        {/* Auditoría Rápida entre los 3 Perfiles (Visible solo si autenticado) */}
        {isAuthenticated && (
          <div className="hidden lg:flex items-center gap-1 rounded-full border border-[#E5E7E2] dark:border-[#2B3731] bg-[#FFFFFF] dark:bg-[#1C2420] p-1">
            <span className="px-2.5 text-[10px] font-mono uppercase tracking-wider text-[#526358] dark:text-[#9EB0A4]">
              Perfiles:
            </span>
            <button
              type="button"
              onClick={() => handleDemoSelect('paciente')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-mono transition-all ${
                userRol === 'paciente'
                  ? 'bg-[#3B6E52] text-[#FFFFFF] dark:bg-[#6EE7B7] dark:text-[#121714]'
                  : 'text-[#1A241E] hover:bg-[#FAF9F6] dark:text-[#ECF2EE] dark:hover:bg-[#25302A]'
              }`}
            >
              <User className="h-3 w-3" />
              Pacientes
            </button>
            <button
              type="button"
              onClick={() => handleDemoSelect('profesional')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-mono transition-all ${
                userRol === 'profesional' || userRol === 'medico'
                  ? 'bg-[#3B6E52] text-[#FFFFFF] dark:bg-[#6EE7B7] dark:text-[#121714]'
                  : 'text-[#1A241E] hover:bg-[#FAF9F6] dark:text-[#ECF2EE] dark:hover:bg-[#25302A]'
              }`}
            >
              <Stethoscope className="h-3 w-3" />
              Profesionales
            </button>
            <button
              type="button"
              onClick={() => handleDemoSelect('admin')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-mono transition-all ${
                userRol === 'administrador'
                  ? 'bg-[#3B6E52] text-[#FFFFFF] dark:bg-[#6EE7B7] dark:text-[#121714]'
                  : 'text-[#1A241E] hover:bg-[#FAF9F6] dark:text-[#ECF2EE] dark:hover:bg-[#25302A]'
              }`}
            >
              <Shield className="h-3 w-3" />
              Admin
            </button>
          </div>
        )}

        {/* Acciones Derecha (Desktop) */}
        <div className="hidden md:flex items-center gap-3">
          {/* Interruptor de Modo Oscuro (Siempre visible) */}
          <ThemeToggle />

          {isAuthenticated ? (
            <>
              {/* Enlaces según perfil autorizado */}
              {userRol === 'paciente' && (
                <div className="flex items-center gap-2">
                  <Link
                    to="/paciente/citas"
                    className="text-xs font-normal text-[#1A241E] dark:text-[#ECF2EE] hover:text-[#284f1c] dark:hover:text-[#6EE7B7] px-3 py-1.5 rounded-full hover:bg-[#FFFFFF] dark:hover:bg-[#1C2420] transition-colors"
                  >
                    Mis Citas
                  </Link>
                  <Link
                    to="/paciente/reservar"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#3B6E52] dark:bg-[#6EE7B7] px-4 py-1.5 text-xs font-normal text-[#FFFFFF] dark:text-[#121714] hover:bg-[#315D45] dark:hover:bg-[#5AD6A6] transition-colors"
                  >
                    <CalendarCheck className="h-3.5 w-3.5 text-[#6EE7B7] dark:text-[#121714]" />
                    Reservar Cita
                  </Link>
                </div>
              )}

              {(userRol === 'profesional' || userRol === 'medico') && (
                <Link
                  to="/medico/agenda"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#3B6E52] dark:bg-[#6EE7B7] px-4 py-1.5 text-xs font-normal text-[#FFFFFF] dark:text-[#121714] hover:bg-[#315D45] dark:hover:bg-[#5AD6A6] transition-colors"
                >
                  <Stethoscope className="h-3.5 w-3.5 text-[#6EE7B7] dark:text-[#121714]" />
                  Mi Agenda Clínica
                </Link>
              )}

              {userRol === 'administrador' && (
                <Link
                  to="/admin/dashboard"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#3B6E52] dark:bg-[#6EE7B7] px-4 py-1.5 text-xs font-normal text-[#FFFFFF] dark:text-[#121714] hover:bg-[#315D45] dark:hover:bg-[#5AD6A6] transition-colors"
                >
                  <Shield className="h-3.5 w-3.5 text-[#6EE7B7] dark:text-[#121714]" />
                  Dashboard Admin
                </Link>
              )}

              {/* Notificaciones */}
              <div className="relative">
                <button
                  type="button"
                  onClick={handleToggleNotif}
                  className="relative rounded-full border border-[#E5E7E2] dark:border-[#2B3731] p-2 text-[#1A241E] dark:text-[#ECF2EE] hover:bg-[#FFFFFF] dark:hover:bg-[#1C2420] transition-colors"
                  aria-label="Notificaciones"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#6EE7B7] px-1 text-[10px] font-mono font-bold text-[#1A241E]">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#E5E7E2] dark:border-[#2B3731] bg-[#FAF9F6] dark:bg-[#1C2420] p-3 shadow-xl z-50">
                    <div className="flex items-center justify-between border-b border-[#E5E7E2] dark:border-[#2B3731] pb-2 mb-2">
                      <span className="text-xs font-mono uppercase tracking-wider text-[#526358] dark:text-[#9EB0A4]">
                        Notificaciones
                      </span>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-xs font-mono text-[#1A241E] dark:text-[#6EE7B7] hover:underline"
                      >
                        Cerrar
                      </button>
                    </div>
                    <div className="max-h-64 overflow-y-auto space-y-2">
                      {notificaciones.slice(0, 5).map((n) => (
                        <div
                          key={n.id}
                          className="rounded-xl bg-[#FFFFFF] dark:bg-[#1C2420] p-2.5 text-left"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-medium text-[#1A241E] dark:text-[#ECF2EE]">{n.titulo}</p>
                            <span className="text-[10px] font-mono text-[#526358] dark:text-[#9EB0A4]">{n.fecha}</span>
                          </div>
                          <p className="mt-0.5 text-xs text-[#526358] dark:text-[#9EB0A4]">{n.mensaje}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Badge de Usuario y Perfil */}
              <div className="flex items-center gap-2 rounded-full border border-[#E5E7E2] dark:border-[#2B3731] bg-[#FFFFFF] dark:bg-[#1C2420] px-3 py-1">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#3B6E52] dark:bg-[#6EE7B7] text-xs font-medium text-[#FFFFFF] dark:text-[#121714]">
                  {user.nombre?.[0]}
                  {user.apellido?.[0]}
                </div>
                <div className="text-left leading-tight pr-1">
                  <p className="text-xs font-normal text-[#1A241E] dark:text-[#ECF2EE]">
                    {user.nombre} {user.apellido}
                  </p>
                  <span className={`inline-block rounded-full border px-2 py-0.2 text-[9px] font-mono ${badgeColor}`}>
                    {roleLabel}
                  </span>
                </div>
              </div>

              {/* Botón Salir Seguro */}
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full border border-[#E5E7E2] dark:border-[#2B3731] p-2 text-[#526358] dark:text-[#9EB0A4] hover:bg-[#FFFFFF] dark:hover:bg-[#1C2420] hover:text-[#1A241E] dark:hover:text-[#FFFFFF] transition-colors"
                title="Cerrar sesión segura"
                aria-label="Cerrar sesión"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-mono text-[#526358] dark:text-[#9EB0A4]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#1A241E] dark:text-[#6EE7B7]" />
                Acceso Restringido
              </span>
              <Link to="/login" className="btn-primary text-xs py-1.5 px-4">
                Iniciar Sesión
              </Link>
            </div>
          )}
        </div>

        {/* Botón menú móvil y toggle rápido */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-full border border-[#E5E7E2] dark:border-[#2B3731] p-2 text-[#1A241E] dark:text-[#ECF2EE] hover:bg-[#FFFFFF] dark:hover:bg-[#1C2420]"
            aria-label="Abrir menú"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Drawer móvil */}
      {mobileOpen && (
        <div className="border-t border-[#E5E7E2] dark:border-[#2B3731] bg-[#FAF9F6] dark:bg-[#1C2420] px-4 py-4 md:hidden space-y-4">
          {isAuthenticated ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#E5E7E2] dark:border-[#2B3731]">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#3B6E52] dark:bg-[#6EE7B7] text-xs font-bold text-[#FFFFFF] dark:text-[#121714]">
                    {user.nombre?.[0]}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#1A241E] dark:text-[#ECF2EE]">{user.nombre} {user.apellido}</p>
                    <p className="text-[11px] text-[#526358] dark:text-[#6EE7B7]">{roleLabel}</p>
                  </div>
                </div>
                <ThemeToggle showLabel />
              </div>

              <div className="space-y-1">
                {userRol === 'paciente' && (
                  <>
                    <Link
                      to="/paciente/citas"
                      onClick={() => setMobileOpen(false)}
                      className="block px-3 py-2 text-xs font-medium text-[#1A241E] dark:text-[#ECF2EE] hover:bg-[#FFFFFF] dark:hover:bg-[#1C2420] rounded-lg"
                    >
                      Mis Citas
                    </Link>
                    <Link
                      to="/paciente/reservar"
                      onClick={() => setMobileOpen(false)}
                      className="block px-3 py-2 text-xs font-medium text-[#1A241E] dark:text-[#6EE7B7] hover:bg-[#FFFFFF] dark:hover:bg-[#1C2420] rounded-lg"
                    >
                      Reservar Cita
                    </Link>
                  </>
                )}
                {(userRol === 'profesional' || userRol === 'medico') && (
                  <Link
                    to="/medico/agenda"
                    onClick={() => setMobileOpen(false)}
                    className="block px-3 py-2 text-xs font-medium text-[#1A241E] dark:text-[#6EE7B7] hover:bg-[#FFFFFF] dark:hover:bg-[#1C2420] rounded-lg"
                  >
                    Mi Agenda Clínica
                  </Link>
                )}
                {userRol === 'administrador' && (
                  <Link
                    to="/admin/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="block px-3 py-2 text-xs font-medium text-[#1A241E] dark:text-[#6EE7B7] hover:bg-[#FFFFFF] dark:hover:bg-[#1C2420] rounded-lg"
                  >
                    Dashboard Admin
                  </Link>
                )}
              </div>

              <div className="pt-2 border-t border-[#E5E7E2] dark:border-[#2B3731]">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-red-500/10 dark:bg-red-950/40 py-2 text-xs font-bold text-red-600 dark:text-red-400"
                >
                  <LogOut className="h-4 w-4" />
                  Cerrar Sesión
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-center">
              <div className="flex justify-center pb-2">
                <ThemeToggle showLabel />
              </div>
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="btn-primary w-full py-2 text-xs"
              >
                Iniciar Sesión
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
