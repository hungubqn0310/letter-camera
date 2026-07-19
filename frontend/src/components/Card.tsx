import { clsx } from "clsx";
import type { HTMLAttributes } from "react";

export default function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={clsx(
        "rounded-2xl border border-brand-navy/10 bg-white p-5 shadow-sm",
        className
      )}
      {...props}
    />
  );
}
