'use client';

import React, { useState } from 'react';

type AlertVariant = 'success' | 'danger' | 'warning' | 'info';

interface DismissibleAlertProps {
  variant?: AlertVariant;
  className?: string;
  children: React.ReactNode;
}

const variantClasses: Record<AlertVariant, string> = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  danger: 'border-red-200 bg-red-50 text-red-800',
  warning: 'border-amber-200 bg-amber-50 text-amber-900',
  info: 'border-sky-200 bg-sky-50 text-sky-800',
};

export function DismissibleAlert({
  variant = 'info',
  className = '',
  children,
}: DismissibleAlertProps) {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <div
      role="alert"
      className={`flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${variantClasses[variant]} ${className}`}
    >
      <div className="flex-1">{children}</div>
      <button
        type="button"
        onClick={() => setVisible(false)}
        aria-label="Dismiss"
        className="shrink-0 rounded p-0.5 opacity-60 transition hover:opacity-100"
      >
        <i className="bi bi-x-lg text-xs"></i>
      </button>
    </div>
  );
}
