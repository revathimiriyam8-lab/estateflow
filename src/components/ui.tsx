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
