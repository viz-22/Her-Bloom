import React from 'react';
import { Check, Info, AlertCircle, X } from 'lucide-react';
import type { ToastItem } from '../../types/wellness';

interface ToastNotificationProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export const ToastNotification: React.FC<ToastNotificationProps> = ({
  toasts,
  onDismiss,
}) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-16 md:top-5 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)] sm:w-auto pointer-events-none"
    >
      {toasts.map((toast) => {
        const bgClass =
          toast.tone === 'error'
            ? 'bg-[#FCEBEF] border-[#9E3D52]/30 text-[#6F2234]'
            : toast.tone === 'info'
            ? 'bg-[#EDE8FA] border-[#493747]/15 text-[#493747]'
            : 'bg-[#E8F2EB] border-[#493747]/15 text-[#2F4F3B]';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 rounded-xl border px-4 py-3 shadow-md text-sm ${bgClass}`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {toast.tone === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : toast.tone === 'info' ? (
                <Info className="w-4 h-4 shrink-0" />
              ) : (
                <Check className="w-4 h-4 shrink-0" />
              )}
              <span className="leading-snug">{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 rounded-lg hover:bg-black/5 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
