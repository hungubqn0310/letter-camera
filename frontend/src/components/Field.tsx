import type { ReactNode } from "react";

export default function Field({
  label,
  htmlFor,
  children,
  error,
  required
}: {
  label: string;
  htmlFor?: string;
  children: ReactNode;
  error?: string;
  required?: boolean;
}) {
  return (
    <label htmlFor={htmlFor} className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-brand-navy">
        {label}
        {required && <span className="ml-0.5 text-red-600">*</span>}
      </span>
      {children}
      {error && <span className="text-xs font-medium text-red-600">{error}</span>}
    </label>
  );
}

export const inputClass =
  "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-brand-navy outline-none focus:border-brand-navy";
