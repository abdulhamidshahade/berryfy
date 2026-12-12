'use client';

import React, { useEffect, useState, useCallback, createContext, useContext } from 'react';

const ModalCloseContext = createContext<(() => void) | null>(null);

export function openModal(id: string) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('berryfy:modal:open', { detail: { id } }));
  }
}

export function closeModal(id?: string) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('berryfy:modal:close', { detail: { id } }));
  }
}

interface ModalProps {
  id?: string;
  isOpen?: boolean;
  onClose?: () => void;
  title?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  headerClassName?: string;
  children: React.ReactNode;
}

const sizeClasses: Record<NonNullable<ModalProps['size']>, string> = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

export function Modal({
  id,
  isOpen: controlledOpen,
  onClose,
  title,
  size = 'md',
  headerClassName = '',
  children,
}: ModalProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  const handleClose = useCallback(() => {
    if (!isControlled) {
      setInternalOpen(false);
    }
    onClose?.();
  }, [isControlled, onClose]);

  useEffect(() => {
    if (!id) return;

    const onOpenEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ id?: string }>).detail;
      if (detail?.id === id) {
        setInternalOpen(true);
      }
    };

    const onCloseEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ id?: string }>).detail;
      if (!detail?.id || detail.id === id) {
        handleClose();
      }
    };

    window.addEventListener('berryfy:modal:open', onOpenEvent);
    window.addEventListener('berryfy:modal:close', onCloseEvent);
    return () => {
      window.removeEventListener('berryfy:modal:open', onOpenEvent);
      window.removeEventListener('berryfy:modal:close', onCloseEvent);
    };
  }, [id, handleClose]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, handleClose]);

  if (!open) return null;

  return (
    <ModalCloseContext.Provider value={handleClose}>
      <div
        id={id}
        role="dialog"
        aria-modal="true"
        className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            handleClose();
          }
        }}
      >
        <div
          className={`relative w-full ${sizeClasses[size]} rounded-xl bg-white shadow-2xl ring-1 ring-slate-900/10`}
        >
          {title !== undefined && (
            <div
              className={`flex items-center justify-between border-b border-slate-200 px-6 py-4 ${headerClassName}`}
            >
              <h5 className="text-lg font-semibold text-slate-900">{title}</h5>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <i className="bi bi-x-lg text-sm"></i>
              </button>
            </div>
          )}
          {children}
        </div>
      </div>
    </ModalCloseContext.Provider>
  );
}

interface ModalTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  targetId: string;
  children: React.ReactNode;
}

export function ModalTrigger({ targetId, onClick, children, ...props }: ModalTriggerProps) {
  return (
    <button
      type="button"
      {...props}
      onClick={(e) => {
        onClick?.(e);
        openModal(targetId);
      }}
    >
      {children}
    </button>
  );
}

interface ModalCloseButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export function ModalCloseButton({ onClick, children, ...props }: ModalCloseButtonProps) {
  const close = useContext(ModalCloseContext);
  return (
    <button
      type="button"
      {...props}
      onClick={(e) => {
        onClick?.(e);
        if (close) {
          close();
        } else {
          closeModal();
        }
      }}
    >
      {children}
    </button>
  );
}
