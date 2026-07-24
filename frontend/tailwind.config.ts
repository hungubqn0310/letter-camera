import type { Config } from "tailwindcss";

// Bảng màu lấy từ claude.md mục 3 — không hardcode hex trong component, luôn dùng qua class Tailwind.
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#3B82F6",
          light: "#60A5FA",
          soft: "#DBEAFE"
        },
        surface: {
          DEFAULT: "#FFFFFF",
          alt: "#F8FAFC",
          soft: "#F0F7FF"
        },
        ink: {
          DEFAULT: "#1E293B",
          muted: "#64748B"
        },
        border: {
          DEFAULT: "#E2E8F0"
        },
        success: "#86EFAC",
        warning: "#FCD34D",
        danger: "#FCA5A5",
        // Nhận diện riêng cho storefront (trang khách xem) — theo mẫu thiết kế trang chủ.
        brand: {
          navy: "#003366",
          navyHover: "#002244",
          babyblue: "#e3eff8",
          accent: "#668cff",
          border: "rgba(0, 51, 102, 0.15)"
        }
      },
      fontFamily: {
        sans: [
          "Be Vietnam Pro",
          "Inter",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "sans-serif"
        ],
        storefront: ["Montserrat", "system-ui", "-apple-system", "sans-serif"],
        script: ["Caveat", "cursive"]
      },
      boxShadow: {
        soft: "0 1px 2px rgba(30, 58, 95, 0.04), 0 8px 24px -12px rgba(30, 58, 95, 0.15)",
        glow: "0 0 0 4px rgba(59, 130, 246, 0.12)"
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.25rem"
      },
      keyframes: {
        "toast-in": {
          "0%": { opacity: "0", transform: "translateY(-8px) scale(0.97)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" }
        },
        "toast-out": {
          "0%": { opacity: "1", transform: "translateY(0) scale(1)" },
          "100%": { opacity: "0", transform: "translateY(-8px) scale(0.97)" }
        },
        "dialog-in": {
          "0%": { opacity: "0", transform: "translateY(6px) scale(0.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" }
        },
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        },
        "pop-in": {
          "0%": { opacity: "0", transform: "scale(0.6)" },
          "70%": { opacity: "1", transform: "scale(1.08)" },
          "100%": { opacity: "1", transform: "scale(1)" }
        }
      },
      animation: {
        "toast-in": "toast-in 0.18s ease-out",
        "toast-out": "toast-out 0.15s ease-in forwards",
        "dialog-in": "dialog-in 0.15s ease-out",
        "fade-in-up": "fade-in-up 0.5s ease-out both",
        "pop-in": "pop-in 0.4s cubic-bezier(0.34,1.56,0.64,1) both"
      }
    }
  },
  plugins: []
} satisfies Config;
