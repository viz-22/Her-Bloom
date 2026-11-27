import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface ConfirmationDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}) => {
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    cancelBtnRef.current?.focus();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#493747]/35 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hb-confirm-title"
      aria-describedby="hb-confirm-desc"
    >
      <div className="w-full max-w-md rounded-2xl bg-[#FFF9F1] border border-[#493747]/15 p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <h2
            id="hb-confirm-title"
            className="font-display text-xl font-medium text-[#493747]"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="min-h-[40px] min-w-[40px] -mr-2 -mt-2 flex items-center justify-center rounded-xl text-[#6E5B6B] hover:bg-[#F4DCE7]/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p id="hb-confirm-desc" className="mt-3 text-sm leading-relaxed text-[#6E5B6B]">
          {description}
        </p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            ref={cancelBtnRef}
            type="button"
            onClick={onCancel}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#493747]/15 bg-white text-sm font-medium text-[#493747] hover:bg-[#F9EAF0] transition-colors whitespace-nowrap"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`min-h-[44px] px-5 py-2 rounded-xl text-sm font-medium text-white transition-colors whitespace-nowrap ${
              destructive
                ? 'bg-[#9E3D52] hover:bg-[#843043]'
                : 'bg-[#7A4B6A] hover:bg-[#643B56]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
