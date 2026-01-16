import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

type ToastVariant = "success" | "error" | "info";

type Toast = {
  id: string;
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
};

type ToastContextValue = {
  showToast: (toast: Omit<Toast, "id">) => { dismiss: () => void };
};

const ToastContext = createContext<ToastContextValue | null>(null);

const DEFAULT_DURATION = 3500;

function useStableId() {
  const fallbackId = useRef(0);
  return useCallback(() => {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    fallbackId.current += 1;
    return `toast-${fallbackId.current}`;
  }, []);
}

function ToastCard({
  toast,
  onDismiss,
}: {
  toast: Toast;
  onDismiss: () => void;
}) {
  const { title, description, variant = "info" } = toast;

  const palette = {
    success: {
      icon: <CheckCircle2 className="h-5 w-5 text-emerald-600" />,
      border: "border-emerald-200",
      bg: "bg-white",
      accent: "shadow-[0_12px_30px_rgba(16,185,129,0.12)]",
    },
    error: {
      icon: <AlertCircle className="h-5 w-5 text-rose-600" />,
      border: "border-rose-200",
      bg: "bg-white",
      accent: "shadow-[0_12px_30px_rgba(225,29,72,0.12)]",
    },
    info: {
      icon: <Info className="h-5 w-5 text-blue-600" />,
      border: "border-blue-200",
      bg: "bg-white",
      accent: "shadow-[0_12px_30px_rgba(0,82,255,0.12)]",
    },
  }[variant];

  return (
    <div
      role="status"
      dir="rtl"
      className={`pointer-events-auto w-full max-w-md rounded-2xl border ${palette.border} ${palette.bg} px-4 py-3 flex items-start gap-3 ${palette.accent} transition-transform duration-200 ease-out active:scale-[0.99]`}
      style={{ animation: "toast-slide-in 200ms ease-out" }}
    >
      <div className="shrink-0 mt-0.5">{palette.icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-900">{title}</p>
        {description ? (
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
            {description}
          </p>
        ) : null}
      </div>
      <button
        aria-label="סגור הודעה"
        className="shrink-0 h-11 w-11 -mr-2 flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 active:bg-slate-200 transition"
        onClick={onDismiss}
      >
        <X className="h-5 w-5" />
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const genId = useStableId();

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: Omit<Toast, "id">) => {
      const id = genId();
      const duration = toast.duration ?? DEFAULT_DURATION;
      setToasts((prev) => [...prev, { ...toast, id }]);

      const timeout = window.setTimeout(() => removeToast(id), duration);
      return {
        dismiss: () => {
          window.clearTimeout(timeout);
          removeToast(id);
        },
      };
    },
    [genId, removeToast],
  );

  const contextValue = useMemo<ToastContextValue>(
    () => ({ showToast }),
    [showToast],
  );

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      {createPortal(
        <>
          <style>{`@keyframes toast-slide-in { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }`}</style>
          <div className="pointer-events-none fixed inset-x-0 bottom-3 z-[120] flex flex-col items-center gap-3 px-3">
            {toasts.map((toast) => (
              <ToastCard
                key={toast.id}
                toast={toast}
                onDismiss={() => removeToast(toast.id)}
              />
            ))}
          </div>
        </>,
        document.body,
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx.showToast;
}
