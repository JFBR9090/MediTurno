import { Navbar } from './Navbar';
import { Footer } from './Footer';

export function DashboardLayout({ title, subtitle, actions, children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--mt-bg)] text-[var(--mt-text)] font-sans antialiased transition-colors duration-200">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {(title || subtitle || actions) && (
          <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[var(--mt-border)]">
            <div>
              {title && (
                <h1 className="text-2xl sm:text-3xl font-heading font-bold tracking-[-0.02em] text-[var(--mt-text)]">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="mt-1 text-sm text-[var(--mt-text-muted)] leading-relaxed">
                  {subtitle}
                </p>
              )}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
          </div>
        )}

        {children}
      </main>

      <Footer />
    </div>
  );
}
