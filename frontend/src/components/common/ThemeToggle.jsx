import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export function ThemeToggle({ showLabel = false, className = '' }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`relative inline-flex items-center gap-2 rounded-full border transition-all duration-200 select-none ${
        isDark
          ? 'border-[#2B3731] bg-[#1C2420] text-[#6EE7B7] hover:bg-[#25302A] hover:border-[#3a5e30]'
          : 'border-[#E5E7E2] bg-[#FFFFFF] text-[#1A241E] hover:bg-[#F3F2EE] hover:border-[#E5E7E2]'
      } p-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#6EE7B7] ${className}`}
      title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      aria-label={isDark ? 'Activar modo claro' : 'Activar modo oscuro'}
    >
      <div className="relative flex h-4 w-4 items-center justify-center">
        {isDark ? (
          <Sun className="h-4 w-4 text-[#6EE7B7] transition-transform duration-300 rotate-0 scale-100" />
        ) : (
          <Moon className="h-4 w-4 text-[#1A241E] transition-transform duration-300 rotate-0 scale-100" />
        )}
      </div>

      {showLabel && (
        <span className="pr-1 text-xs font-medium">
          {isDark ? 'Modo Claro' : 'Modo Oscuro'}
        </span>
      )}
    </button>
  );
}
