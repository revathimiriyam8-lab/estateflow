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
