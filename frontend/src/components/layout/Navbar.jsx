import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  CalendarCheck,
  CalendarPlus,
  Camera,
  ChevronDown,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Shield,
  Stethoscope,
  User,
  X,
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { ThemeToggle } from '../common/ThemeToggle';
import { UserAvatar } from '../common/UserAvatar';
import { ModalPerfilAvatar } from '../common/ModalPerfilAvatar';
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
  profesional: 'Profesional de salud',
  medico: 'Profesional de salud',
  administrador: 'Administrador',
};

const ROLE_NAV_LINKS = {
  paciente: [
    { to: '/paciente/citas', label: 'Panel y Mis Citas', icon: CalendarCheck },
    { to: '/paciente/reservar', label: 'Reservar Cita', icon: CalendarPlus },
  ],
  profesional: [
    { to: '/medico/agenda', label: 'Agenda Médica', icon: ClipboardList },
  ],
  medico: [
    { to: '/medico/agenda', label: 'Agenda Médica', icon: ClipboardList },
  ],
  administrador: [
    { to: '/admin/dashboard', label: 'Panel Administrativo', icon: LayoutDashboard },
  ],
};

export function Navbar() {
  const { user, isAuthenticated, loginDemo, logout } = useAuth();
  const { notificaciones, unreadCount, marcarNotificacionesLeidas, showToast } = useMediTurno();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);

  const notifRef = useRef(null);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleDemoSelect = async (roleKey) => {
    try {
      const demoUser = await loginDemo(roleKey);
      if (!demoUser) return;
      setMobileOpen(false);
      setUserMenuOpen(false);
      showToast({
        type: 'info',
        title: `Sesión: ${ROLE_LABELS[demoUser.rol] || demoUser.rol}`,
        message: `Ingresaste como ${demoUser.nombre} ${demoUser.apellido}.`,
      });
      navigate(ROLE_DEFAULT_ROUTES[demoUser.rol] || '/');
    } catch (err) {
      showToast({
        type: 'error',
        title: 'No se pudo cambiar de perfil',
        message: err.message,
      });
    }
  };

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    setNotifOpen(false);
    setUserMenuOpen(false);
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
    setUserMenuOpen(false);
    if (next && unreadCount > 0) {
      marcarNotificacionesLeidas();
    }
  };

  const userRol = user?.rol || 'paciente';
  const roleLabel = ROLE_LABELS[userRol] || userRol;
  const navLinks = ROLE_NAV_LINKS[userRol] || [];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--mt-border)] bg-[var(--mt-surface)]/95 backdrop-blur-md transition-colors">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Izquierda: Logotipo compacto + Navegación por rol */}
        <div className="flex items-center gap-8 min-w-0">
          <Link
            to={isAuthenticated ? (ROLE_DEFAULT_ROUTES[userRol] || '/') : '/login'}
            className="shrink-0 focus:outline-none focus:ring-2 focus:ring-[#1687A8] rounded-lg"
          >
            <Logo size="sm" showSlogan={false} variant={isDark ? 'dark' : 'light'} />
          </Link>

          {isAuthenticated && (
            <nav className="hidden md:flex items-center gap-1" aria-label="Navegación principal">
              {navLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#E8F3F5] text-[#123B50] dark:bg-[#163042] dark:text-[#7DD3E8]'
                          : 'text-[var(--mt-text-muted)] hover:bg-[var(--mt-surface-alt)] hover:text-[var(--mt-text)]'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          )}
        </div>

        {/* Derecha: Tema, Notificaciones, Menú de Usuario */}
        <div className="hidden md:flex items-center gap-2.5">
          <ThemeToggle />

          {isAuthenticated ? (
            <>
              {/* Centro de Notificaciones */}
              <div ref={notifRef} className="relative">
                <button
                  type="button"
                  onClick={handleToggleNotif}
                  className="relative rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface)] p-2 text-[var(--mt-text-muted)] hover:bg-[var(--mt-surface-alt)] hover:text-[var(--mt-text)] transition-colors"
                  aria-label="Centro de notificaciones"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#1687A8] px-1 text-[10px] font-semibold text-white tabular-nums">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-[var(--mt-border)] bg-[var(--mt-surface)] p-3 shadow-elevated z-50 animate-fade-in-up">
                    <div className="flex items-center justify-between border-b border-[var(--mt-border)] pb-2.5 mb-2">
                      <span className="text-xs font-semibold text-[var(--mt-text)]">
                        Notificaciones
                      </span>
                      <span className="text-[11px] text-[var(--mt-text-muted)]">
                        {notificaciones.length} recientes
                      </span>
                    </div>
                    <div className="max-h-72 overflow-y-auto space-y-2">
                      {notificaciones.length === 0 ? (
                        <p className="py-6 text-center text-xs text-[var(--mt-text-muted)]">
                          No tienes notificaciones recientes.
                        </p>
                      ) : (
                        notificaciones.slice(0, 6).map((n) => (
                          <div
                            key={n.id}
                            className="rounded-xl bg-[var(--mt-surface-alt)] p-2.5 text-left border border-[var(--mt-border)]/60"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold text-[var(--mt-text)]">{n.titulo}</p>
                              <span className="text-[10px] text-[var(--mt-text-muted)] shrink-0">{n.fecha}</span>
                            </div>
                            <p className="mt-0.5 text-xs text-[var(--mt-text-muted)] leading-snug">
                              {n.mensaje}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Menú de Usuario */}
              <div ref={userMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen((p) => !p);
                    setNotifOpen(false);
                  }}
                  className="flex items-center gap-2.5 rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface)] px-2.5 py-1.5 hover:bg-[var(--mt-surface-alt)] transition-colors"
                  aria-expanded={userMenuOpen}
                >
                  <UserAvatar
                    src={user.avatar_url}
                    nombre={user.nombre}
                    apellido={user.apellido}
                    size="sm"
                  />
                  <div className="text-left leading-tight">
                    <p className="text-xs font-semibold text-[var(--mt-text)] max-w-[140px] truncate">
                      {user.nombre} {user.apellido}
                    </p>
                    <p className="text-[10px] text-[var(--mt-text-muted)]">{roleLabel}</p>
                  </div>
                  <ChevronDown className="h-3.5 w-3.5 text-[var(--mt-text-muted)]" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-[var(--mt-border)] bg-[var(--mt-surface)] p-2 shadow-elevated z-50 animate-fade-in-up">
                    <div className="px-3 py-2 border-b border-[var(--mt-border)] mb-1">
                      <p className="text-xs font-semibold text-[var(--mt-text)] truncate">
                        {user.nombre} {user.apellido}
                      </p>
                      <p className="text-[11px] text-[var(--mt-text-muted)] truncate">{user.correo}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        setAvatarModalOpen(true);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--mt-text)] hover:bg-[var(--mt-surface-alt)] transition-colors"
                    >
                      <Camera className="h-4 w-4 text-[#1687A8]" />
                      Cambiar foto de perfil
                    </button>

                    <div className="my-1.5 border-t border-[var(--mt-border)] pt-1.5">
                      <p className="px-3 py-1 text-[10px] font-medium uppercase tracking-wider text-[var(--mt-text-muted)]">
                        Cambiar perfil demo
                      </p>
                      <button
                        type="button"
                        onClick={() => handleDemoSelect('paciente')}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-xs text-[var(--mt-text)] hover:bg-[var(--mt-surface-alt)]"
                      >
                        <User className="h-3.5 w-3.5 text-[#1687A8]" />
                        Paciente
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDemoSelect('profesional')}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-xs text-[var(--mt-text)] hover:bg-[var(--mt-surface-alt)]"
                      >
                        <Stethoscope className="h-3.5 w-3.5 text-[#1687A8]" />
                        Profesional de salud
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDemoSelect('admin')}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-xs text-[var(--mt-text)] hover:bg-[var(--mt-surface-alt)]"
                      >
                        <Shield className="h-3.5 w-3.5 text-[#1687A8]" />
                        Administrador
                      </button>
                    </div>

                    <div className="border-t border-[var(--mt-border)] pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                      >
                        <LogOut className="h-4 w-4" />
                        Cerrar sesión
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <Link to="/login" className="btn-primary text-xs px-4 py-2">
              Iniciar sesión
            </Link>
          )}
        </div>

        {/* Móvil: Tema + Menú */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-xl border border-[var(--mt-border)] p-2 text-[var(--mt-text)] hover:bg-[var(--mt-surface-alt)]"
            aria-label="Abrir menú"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Drawer móvil */}
      {mobileOpen && (
        <div className="border-t border-[var(--mt-border)] bg-[var(--mt-surface)] px-4 py-4 md:hidden space-y-4">
          {isAuthenticated ? (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setAvatarModalOpen(true);
                }}
                className="flex w-full items-center gap-3 pb-3 border-b border-[var(--mt-border)] text-left"
              >
                <UserAvatar
                  src={user.avatar_url}
                  nombre={user.nombre}
                  apellido={user.apellido}
                  size="md"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[var(--mt-text)] truncate">
                    {user.nombre} {user.apellido}
                  </p>
                  <p className="text-xs text-[var(--mt-text-muted)]">
                    {roleLabel} · Toca para cambiar foto
                  </p>
                </div>
              </button>

              <nav className="space-y-1">
                {navLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium ${
                          isActive
                            ? 'bg-[#E8F3F5] text-[#123B50] dark:bg-[#163042] dark:text-[#7DD3E8]'
                            : 'text-[var(--mt-text)] hover:bg-[var(--mt-surface-alt)]'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </NavLink>
                  );
                })}
              </nav>

              <div className="pt-2 border-t border-[var(--mt-border)]">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn-danger w-full text-xs"
                >
                  <LogOut className="h-4 w-4" />
                  Cerrar sesión
                </button>
              </div>
            </div>
          ) : (
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="btn-primary w-full text-xs"
            >
              Iniciar sesión
            </Link>
          )}
        </div>
      )}

      <ModalPerfilAvatar
        isOpen={avatarModalOpen}
        onClose={() => setAvatarModalOpen(false)}
      />
    </header>
  );
}
