import type { ReactNode } from "react";
import { IconChevronDown } from "./icons";

export function PolicyGroup({
  title,
  children,
  defaultOpen
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details
      className="group border-b border-brand-border last:border-0 open:bg-brand-babyblue/30"
      open={defaultOpen}
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-brand-babyblue/40 [&::-webkit-details-marker]:hidden">
        <span className="text-sm font-bold uppercase tracking-wide text-brand-navy">{title}</span>
        <IconChevronDown className="h-4 w-4 shrink-0 text-brand-navy transition-transform duration-200 group-open:rotate-180" />
      </summary>
      <div className="animate-fade-in-up px-6 pb-6 text-sm leading-relaxed text-brand-navy/80">{children}</div>
    </details>
  );
}

export default function PolicyAccordion({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-brand-border bg-white shadow-[0_4px_6px_rgba(0,51,102,0.05)]">
      {children}
    </div>
  );
}
