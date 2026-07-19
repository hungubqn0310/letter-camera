import { createPortal } from "react-dom";
import Button from "./Button";
import { IconAlertCircle } from "./icons";

export interface ConfirmRequest {
  message: string;
  title?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

export default function ConfirmDialog({
  request,
  onConfirm,
  onCancel
}: {
  request: ConfirmRequest | null;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!request) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-navy/40 p-4">
      <div
        role="alertdialog"
        aria-modal="true"
        className="w-full max-w-sm animate-dialog-in rounded-2xl border border-brand-navy/10 bg-white p-5 shadow-soft"
      >
        <div className="mb-3 flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
            <IconAlertCircle className="h-5 w-5" />
          </span>
          <h2 className="text-sm font-semibold text-brand-navy">{request.title ?? "Xác nhận"}</h2>
        </div>
        <p className="mb-5 text-sm text-gray-600">{request.message}</p>
        <div className="flex justify-end gap-3">
          <Button type="button" variant="ghost" onClick={onCancel}>
            {request.cancelLabel ?? "Huỷ"}
          </Button>
          <Button type="button" variant={request.danger === false ? "primary" : "danger"} onClick={onConfirm}>
            {request.confirmLabel ?? "Xác nhận"}
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}
