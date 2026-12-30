import React, { useEffect, useState } from 'react';
import { Buildings, CheckCircle, WarningCircle, X } from '@phosphor-icons/react';

/* Reusable EstateFlow Brand Wordmark */
export function EstateFlowMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0">
      <svg
        width={compact ? 22 : 24}
        height={compact ? 22 : 24}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="8" fill="#465344" />
        <path
          d="M8 22.5V12.8L16 8l8 4.8v9.7H8zm3.5-3.2h9v-2h-9v2zm0-4h5.5v-2h-5.5v2z"
          fill="#EDE5D8"
        />
      </svg>
      <span className="title-2 font-semibold tracking-tight text-[var(--text-primary)]">
        EstateFlow
      </span>
    </span>
  );
}

/* Resilient Image with styled architectural fallback */
export function PropertyImage({
  src,
  alt,
  className = '',
}: {
  src?: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[var(--surface-secondary)] text-[var(--text-tertiary)] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Buildings size={28} weight="regular" className="mb-2 opacity-60" />
        <span className="caption-4 text-center px-4">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

/* Primary / Secondary / Danger Button following Spacing B2 & motion B7 */
export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'tertiary' | 'danger' | 'copper';
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizeClass =
    size === 'sm'
      ? 'px-3 py-2 button-sm'
      : size === 'lg'
      ? 'px-4 py-3 button-lg'
      : 'px-3 py-2 button-md';

  const variantClass =
    variant === 'primary'
      ? 'bg-[var(--action-primary)] text-[var(--action-primary-text)] hover:bg-[var(--action-primary-hover)] active:scale-[0.98]'
      : variant === 'copper'
      ? 'bg-[var(--action-copper)] text-[#fdfcfa] hover:bg-[var(--action-copper-hover)] active:scale-[0.98]'
      : variant === 'secondary'
      ? 'bg-[var(--action-secondary)] text-[var(--action-secondary-text)] border border-[var(--border-primary)] hover:bg-[var(--action-secondary-hover)] active:scale-[0.98]'
      : variant === 'danger'
      ? 'bg-[var(--surface-error-subtle)] text-[var(--text-error)] border border-[var(--border-primary)] hover:opacity-90 active:scale-[0.98]'
      : 'bg-transparent text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] active:scale-[0.98]';

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-[var(--radius-8)] whitespace-nowrap shrink-0 transition-[background-color,transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${sizeClass} ${variantClass} ${className}`}
      {...props}
    />
  );
}

/* Status Text (zero-pill discipline: unboxed colored text with dotless typographic label) */
export function StatusLabel({ value }: { value: string }) {
  let colorClass = 'text-[var(--text-secondary)]';
  const v = value.toLowerCase();
  if (['active', 'occupied', 'paid', 'completed', 'excellent', 'preferred'].includes(v)) {
    colorClass = 'text-[var(--text-success)]';
  } else if (['pending renewal', 'reserved', 'partial', 'in progress', 'awaiting parts', 'follow up required', 'high', 'fair', 'under renovation'].includes(v)) {
    colorClass = 'text-[var(--text-warning)]';
  } else if (['overdue', 'urgent', 'expired', 'terminated', 'needs attention', 'maintenance'].includes(v)) {
    colorClass = 'text-[var(--text-error)]';
  }
  return <span className={`caption-3 whitespace-nowrap ${colorClass}`}>{value}</span>;
}

/* Modal Sheet with accessible Escape close & backdrop click */
export function Modal({
  open,
  title,
  description,
  onClose,
  children,
  maxWidth = 'max-w-xl',
}: {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-6 text-[var(--text-primary)]`}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--border-primary)]">
          <div>
            <h2 className="heading-6 text-[var(--text-primary)]">{title}</h2>
            {description && (
              <p className="caption-2 text-[var(--text-secondary)] mt-1">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-[var(--radius-8)] text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)] transition-colors duration-200 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>
        <div className="pt-4">{children}</div>
      </div>
    </div>
  );
}

/* Consistent Form Field Styles */
export const inputClass =
  'w-full rounded-[var(--radius-8)] border border-[var(--border-primary)] bg-[var(--surface-canvas)] px-3 py-2 body-6 text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--border-focus)] focus:outline-none transition-colors duration-200';

export const labelClass = 'block caption-3 text-[var(--text-secondary)] mb-1';

/* Calm inline notification banner */
export function ToastBanner({
  toast,
  onDismiss,
}: {
  toast: { type: 'success' | 'error'; message: string } | null;
  onDismiss: () => void;
}) {
  if (!toast) return null;
  const isError = toast.type === 'error';
  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-[var(--radius-12)] border px-4 py-3 max-w-md ${
        isError
          ? 'bg-[var(--surface-error-subtle)] text-[var(--text-error)] border-[var(--border-primary)]'
          : 'bg-[var(--surface-success-subtle)] text-[var(--text-success)] border-[var(--border-primary)]'
      }`}
    >
      {isError ? <WarningCircle size={18} className="shrink-0" /> : <CheckCircle size={18} className="shrink-0" />}
      <span className="body-5">{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss message"
        className="ml-2 p-1 rounded-[var(--radius-6)] hover:bg-black/5 cursor-pointer"
      >
        <X size={14} />
      </button>
    </div>
  );
}

/* Composed empty state */
export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-8 text-center">
      <h3 className="title-2 text-[var(--text-primary)]">{title}</h3>
      <p className="body-6 text-[var(--text-secondary)] mt-2 max-w-md mx-auto">{description}</p>
      {actionLabel && onAction && (
        <div className="mt-4">
          <Button variant="primary" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}

/* Skeleton Loader shaped like table/cards */
export function WorkspaceSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-label="Loading workspace data">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-24 rounded-[var(--radius-12)] border border-[var(--border-primary)] bg-[var(--surface-primary-subtle)]" />
        ))}
      </div>
      <div className="h-72 rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary-subtle)]" />
    </div>
  );
}

/* Scroll Reveal wrapper using IntersectionObserver (B7) */
export function ScrollReveal({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.14 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal-item ${visible ? 'is-visible' : ''} ${className}`}>
      {children}
    </div>
  );
}
