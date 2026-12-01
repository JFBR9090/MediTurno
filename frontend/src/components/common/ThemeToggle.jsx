import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export function ThemeToggle({ showLabel = false, className = '' }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`relative inline-flex items-center gap-2 rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface)] text-[var(--mt-text)] hover:bg-[var(--mt-mist)] dark:hover:bg-[var(--mt-surface-alt)] p-2 text-xs transition-colors duration-150 select-none focus:outline-none focus:ring-2 focus:ring-[#1687A8] ${className}`}
      title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      aria-label={isDark ? 'Activar modo claro' : 'Activar modo oscuro'}
    >
      <div className="relative flex h-4 w-4 items-center justify-center">
        {isDark ? (
          <Sun className="h-4 w-4 text-[#2296B8]" />
        ) : (
          <Moon className="h-4 w-4 text-[#123B50]" />
        )}
      </div>

      {showLabel && (
        <span className="pr-1 text-xs font-medium">
          {isDark ? 'Modo claro' : 'Modo oscuro'}
        </span>
      )}
    </button>
  );
}
