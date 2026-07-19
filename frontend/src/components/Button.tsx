import { clsx } from "clsx";
import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "danger" | "ghost";
type Size = "sm" | "md";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variantClasses: Record<Variant, string> = {
  primary: "bg-brand-navy text-white shadow-sm hover:bg-brand-navyHover disabled:opacity-50 disabled:shadow-none",
  secondary: "bg-brand-babyblue text-brand-navy hover:bg-blue-100 disabled:opacity-50",
  danger: "bg-white border border-red-300 text-red-600 hover:bg-red-50 disabled:opacity-50",
  ghost: "bg-transparent text-gray-500 hover:bg-brand-babyblue/60 hover:text-brand-navy disabled:opacity-50"
};

const sizeClasses: Record<Size, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm"
};

export default function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(
        "inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-all active:scale-[0.97] disabled:cursor-not-allowed disabled:active:scale-100",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    />
  );
}
