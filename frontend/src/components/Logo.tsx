import type { SVGProps } from "react";

// Màu cố định theo bộ nhận diện brand-navy (#003366) / brand-babyblue (#e3eff8) — đây là asset logo, không phải UI theo theme.
export default function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150" {...props}>
      <rect x="25" y="40" width="150" height="90" rx="12" fill="#e3eff8" stroke="#003366" strokeWidth="8" />
      <path
        d="M65 40 L75 20 L125 20 L135 40 Z"
        fill="#e3eff8"
        stroke="#003366"
        strokeWidth="8"
        strokeLinejoin="round"
      />
      <circle cx="100" cy="30" r="4" fill="#003366" />
      <path d="M25 40 L70 70" stroke="#003366" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M175 40 L130 70" stroke="#003366" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="100" cy="85" r="32" fill="#ffffff" stroke="#003366" strokeWidth="8" />
      <circle cx="100" cy="85" r="14" fill="#003366" />
      <circle cx="105" cy="80" r="4" fill="#ffffff" />
      <circle cx="45" cy="65" r="5" fill="#003366" />
    </svg>
  );
}
