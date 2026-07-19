import { IconSpinner } from "./icons";

export default function Spinner({ label = "Đang tải..." }: { label?: string }) {
  return (
    <div className="flex items-center gap-2.5 py-6 text-sm text-gray-500">
      <IconSpinner className="h-4 w-4 animate-spin text-brand-navy" />
      {label}
    </div>
  );
}
