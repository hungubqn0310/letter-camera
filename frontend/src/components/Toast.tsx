import { clsx } from "clsx";
import { createPortal } from "react-dom";
import { IconAlertCircle, IconCheckCircle, IconClose, IconInfo } from "./icons";

export type ToastType = "success" | "error" | "info";

export interface ToastItem {
  id: number;
  type: ToastType;
  message: string;
  leaving?: boolean;
}

const iconWrapClasses: Record<ToastType, string> = {
  success: "bg-emerald-100 text-emerald-600",
  error: "bg-red-100 text-red-600",
  info: "bg-brand-babyblue text-brand-navy"
};

function ToastIcon({ type }: { type: ToastType }) {
  const className = "h-4 w-4";
  if (type === "success") return <IconCheckCircle className={className} />;
  if (type === "error") return <IconAlertCircle className={className} />;
  return <IconInfo className={className} />;
}

export default function ToastViewport({
  toasts,
  onDismiss
}: {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}) {
  if (toasts.length === 0) return null;

  return createPortal(
    <div className="pointer-events-none fixed right-4 top-4 z-[100] flex w-full max-w-sm flex-col gap-3">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          aria-live="polite"
          className={clsx(
            "pointer-events-auto flex items-start gap-3 rounded-xl border border-brand-navy/10 bg-white p-4 shadow-soft",
            t.leaving ? "animate-toast-out" : "animate-toast-in"
          )}
        >
          <span
            className={clsx(
              "flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
              iconWrapClasses[t.type]
            )}
          >
            <ToastIcon type={t.type} />
          </span>
          <p className="flex-1 pt-0.5 text-sm leading-snug text-brand-navy">{t.message}</p>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            aria-label="Đóng thông báo"
            className="rounded-md p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
          >
            <IconClose className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>,
    document.body
  );
}
