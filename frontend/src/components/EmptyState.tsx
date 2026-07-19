import type { ReactNode } from "react";

export default function EmptyState({ icon, title, description }: { icon?: ReactNode; title: string; description?: string }) {
  return (
    <div className="flex flex-col items-center gap-2 py-14 text-center">
      {icon && (
        <div className="mb-1 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-babyblue text-brand-navy">
          {icon}
        </div>
      )}
      <p className="font-medium text-brand-navy">{title}</p>
      {description && <p className="max-w-xs text-sm text-gray-500">{description}</p>}
    </div>
  );
}
