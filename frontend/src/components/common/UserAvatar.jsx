import { useEffect, useState } from 'react';

const SIZE_CLASSES = {
  sm: 'h-6 w-6 text-[10px]',
  md: 'h-8 w-8 text-xs',
  lg: 'h-11 w-11 text-sm',
  xl: 'h-24 w-24 text-2xl',
};

export function UserAvatar({
  src,
  nombre = '',
  apellido = '',
  iniciales,
  size = 'md',
  className = '',
}) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  const computedInitials =
    iniciales ||
    `${nombre?.trim()?.[0] || ''}${apellido?.trim()?.[0] || ''}`.toUpperCase() ||
    'MT';

  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={`Foto de perfil de ${nombre || 'usuario'}`}
        onError={() => setImgError(true)}
        className={`${sizeClass} rounded-full object-cover border border-[#E2E8F0] dark:border-[#334155] shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={`Avatar con iniciales ${computedInitials}`}
      className={`${sizeClass} flex items-center justify-center rounded-full bg-[#0284C7] dark:bg-[#38BDF8] font-semibold text-[#FFFFFF] dark:text-[#0B1120] shrink-0 select-none ${className}`}
    >
      {computedInitials}
    </div>
  );
}
