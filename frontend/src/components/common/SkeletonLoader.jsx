export function SkeletonLoader({ variant = 'cards', count = 3 }) {
  const pulse = 'animate-pulse bg-[var(--mt-border)]/70 dark:bg-[var(--mt-border)]';

  if (variant === 'slots') {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5" aria-busy="true" aria-label="Cargando horarios">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className={`h-11 rounded-xl ${pulse}`} />
        ))}
      </div>
    );
  }

  if (variant === 'table') {
    return (
      <div className="space-y-3" aria-busy="true" aria-label="Cargando registros">
        {Array.from({ length: count }).map((_, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between gap-4 rounded-xl border border-[var(--mt-border)] bg-[var(--mt-surface)] p-4"
          >
            <div className="flex items-center gap-3 flex-1">
              <div className={`h-10 w-10 rounded-full shrink-0 ${pulse}`} />
              <div className="space-y-2 flex-1 max-w-xs">
                <div className={`h-4 w-3/4 rounded-md ${pulse}`} />
                <div className={`h-3 w-1/2 rounded-md ${pulse}`} />
              </div>
            </div>
            <div className={`h-8 w-24 rounded-xl ${pulse}`} />
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'metrics') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4" aria-busy="true">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="card-surface p-5 space-y-3">
            <div className={`h-4 w-24 rounded ${pulse}`} />
            <div className={`h-8 w-16 rounded ${pulse}`} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" aria-busy="true" aria-label="Cargando contenido">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="card-surface p-5 space-y-4">
          <div className="flex items-center gap-3.5">
            <div className={`h-12 w-12 rounded-full shrink-0 ${pulse}`} />
            <div className="space-y-2 flex-1">
              <div className={`h-4 w-3/4 rounded ${pulse}`} />
              <div className={`h-3 w-1/2 rounded ${pulse}`} />
            </div>
          </div>
          <div className="space-y-2">
            <div className={`h-3 w-full rounded ${pulse}`} />
            <div className={`h-3 w-5/6 rounded ${pulse}`} />
          </div>
          <div className={`h-10 w-full rounded-xl ${pulse}`} />
        </div>
      ))}
    </div>
  );
}
