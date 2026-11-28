import React, { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from './Button';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed top-5 left-5 z-50 flex flex-col gap-2.5 w-[min(92vw,360px)] pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const iconMap = {
          success: <CheckCircle2 size={18} className="text-[#176B50] shrink-0 mt-0.5" />,
          error: <XCircle size={18} className="text-[#A83E4C] shrink-0 mt-0.5" />,
          warning: <AlertTriangle size={18} className="text-[#8A6818] shrink-0 mt-0.5" />,
          info: <Info size={18} className="text-[#176B50] shrink-0 mt-0.5" />,
        };

        return (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto glass-panel rounded-2xl p-3.5 shadow-[0_18px_38px_-10px_rgba(24,30,52,0.22)] flex items-start gap-3 animate-page-enter"
          >
            {iconMap[toast.type]}
            <div className="flex-1 min-w-0 space-y-0.5">
              <p className="text-sm font-semibold text-[#181E34] leading-snug">{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-[#4A516B] leading-relaxed">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="بستن اعلان"
              className="p-1 rounded-lg text-[#4A516B] hover:text-[#181E34] hover:bg-white/50 transition-colors shrink-0 cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
};

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  variant?: 'primary' | 'danger';
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'انصراف',
  variant = 'primary',
  isLoading = false,
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071F18]/28 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md glass-shell rounded-3xl p-6 space-y-5 shadow-[0_28px_60px_-14px_rgba(24,30,52,0.3)] animate-page-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-2">
          <h3 id="confirm-dialog-title" className="text-lg font-bold text-[#181E34]">
            {title}
          </h3>
          <p className="text-sm text-[#4A516B] leading-relaxed">{description}</p>
        </div>

        <div className="flex items-center justify-end gap-3 pt-1">
          <Button variant="secondary" size="md" onClick={onCancel} disabled={isLoading}>
            {cancelLabel}
          </Button>
          <Button
            variant={variant === 'danger' ? 'danger' : 'primary'}
            size="md"
            isLoading={isLoading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
};
