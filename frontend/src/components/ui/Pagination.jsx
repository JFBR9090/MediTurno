import { ChevronLeft, ChevronRight } from 'lucide-react';

export function Pagination({
  currentPage,
  totalItems,
  pageSize = 8,
  onPageChange,
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems <= pageSize) return null;

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(totalItems, currentPage * pageSize);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[var(--mt-border)] px-6 py-3.5 text-xs text-[var(--mt-text-muted)]">
      <span className="tabular-nums">
        Mostrando <strong className="text-[var(--mt-text)]">{start}–{end}</strong> de{' '}
        <strong className="text-[var(--mt-text)]">{totalItems}</strong> registros
      </span>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="inline-flex items-center gap-1 rounded-lg border border-[var(--mt-border)] bg-[var(--mt-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--mt-text)] hover:bg-[var(--mt-surface-alt)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Anterior
        </button>

        <span className="px-2.5 font-medium text-[var(--mt-text)] tabular-nums">
          {currentPage} / {totalPages}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="inline-flex items-center gap-1 rounded-lg border border-[var(--mt-border)] bg-[var(--mt-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--mt-text)] hover:bg-[var(--mt-surface-alt)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Siguiente
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
