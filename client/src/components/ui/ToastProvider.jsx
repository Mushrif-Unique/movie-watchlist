import { useCallback, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { ToastContext } from '../../hooks/useToast.js';

const VARIANT_STYLES = {
  success: {
    container: 'border-status-watched/50 bg-surface text-text',
    icon: CheckCircle2,
    iconClass: 'text-status-watched',
  },
  error: {
    container: 'border-danger/60 bg-surface text-text',
    icon: AlertCircle,
    iconClass: 'text-danger',
  },
  info: {
    container: 'border-status-watching/50 bg-surface text-text',
    icon: Info,
    iconClass: 'text-status-watching',
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message, variant = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev, { id, message, variant }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4000);
    },
    [dismissToast]
  );

  const value = useMemo(() => ({ showToast, dismissToast }), [showToast, dismissToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="fixed bottom-20 right-4 z-50 flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm md:bottom-6 pointer-events-none"
      >
        {toasts.map((toast) => {
          const style = VARIANT_STYLES[toast.variant] || VARIANT_STYLES.info;
          const Icon = style.icon;
          return (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto flex items-start gap-3 rounded-lg border px-4 py-3 shadow-xl ${style.container}`}
            >
              <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${style.iconClass}`} aria-hidden="true" />
              <p className="text-sm font-medium flex-1">{toast.message}</p>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="text-text/60 hover:text-text transition-colors p-0.5 rounded"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
