import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { clsx } from "clsx";
import FloatingContact from "./FloatingContact";
import Logo from "./Logo";
import { IconClose, IconInstagram, IconMapPin, IconMenu, IconPhone, IconTiktok } from "./icons";

const navLinks = [
  { to: "/", label: "Trang Chủ", end: true },
  { to: "/#thiet-bi", label: "Thiết Bị", end: false },
  { to: "/#huong-dan", label: "Hướng Dẫn Thuê", end: false },
  { to: "/#chinh-sach", label: "Chính Sách", end: false }
];

export default function StorefrontLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-brand-babyblue font-storefront text-brand-navy">
      <nav className="sticky top-0 z-20 bg-white shadow-[0_2px_10px_rgba(0,0,0,0.05)]">
        <div className="mx-auto flex h-[70px] w-[90%] max-w-6xl items-center justify-between">
          <NavLink to="/" className="group flex items-center gap-2" onClick={() => setMobileOpen(false)}>
            <Logo className="h-10 w-auto transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3" />
            <span className="font-script text-2xl tracking-wide text-brand-navy">Letter-Camera</span>
          </NavLink>
          <ul className="hidden items-center gap-8 md:flex">
            {navLinks.map((link) => (
              <li key={link.label}>
                <NavLink
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    clsx(
                      "relative text-xs font-semibold uppercase tracking-wider text-brand-navy transition-colors after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-0 after:bg-brand-accent after:transition-all after:duration-300 hover:text-brand-accent hover:after:w-full",
                      isActive && link.end && "text-brand-accent"
                    )
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <NavLink
            to="/admin"
            className="hidden rounded border border-brand-navy px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors hover:bg-brand-navy hover:text-white md:inline-flex"
          >
            Admin Login
          </NavLink>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-brand-navy transition-colors hover:bg-brand-babyblue md:hidden"
          >
            {mobileOpen ? <IconClose className="h-5 w-5" /> : <IconMenu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-brand-border bg-white md:hidden">
            <ul className="flex flex-col gap-1 px-[5%] py-3">
              {[...navLinks, { to: "/admin", label: "Admin Login", end: false }].map((link) => (
                <li key={link.label}>
                  <NavLink
                    to={link.to}
                    end={link.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      clsx(
                        "block rounded-lg px-3 py-2.5 text-sm font-semibold uppercase tracking-wide text-brand-navy transition-colors hover:bg-brand-babyblue",
                        isActive && link.end && "text-brand-accent"
                      )
                    }
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        )}
      </nav>

      <main className="flex-grow">
        <Outlet />
      </main>

      <footer className="mt-auto border-t border-brand-border bg-white py-14">
        <div className="mx-auto w-[90%] max-w-6xl">
          <div className="grid grid-cols-1 gap-10 text-center sm:grid-cols-3 sm:text-left">
            <div>
              <div className="flex items-center justify-center gap-2 sm:justify-start">
                <Logo className="h-9 w-auto" />
                <span className="font-script text-2xl tracking-wide text-brand-navy">Letter-Camera</span>
              </div>
              <p className="mt-4 text-sm font-medium text-brand-navy/70">
                Cho thuê máy ảnh, ống kính uy tín tại Hà Nội.
              </p>
              <div className="mt-4 flex justify-center gap-3 sm:justify-start">
                <a
                  href="tel:0355874856"
                  aria-label="Gọi điện"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-border text-brand-navy transition-colors hover:border-brand-navy hover:bg-brand-babyblue"
                >
                  <IconPhone className="h-4 w-4" />
                </a>
                <a
                  href="https://www.instagram.com/letter_camera/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-border text-brand-navy transition-colors hover:border-brand-navy hover:bg-brand-babyblue"
                >
                  <IconInstagram className="h-4 w-4" />
                </a>
                <a
                  href="https://www.tiktok.com/@letter_camera"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="TikTok"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-border text-brand-navy transition-colors hover:border-brand-navy hover:bg-brand-babyblue"
                >
                  <IconTiktok className="h-4 w-4" />
                </a>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=1096+%C4%90%C6%B0%E1%BB%9Dng+L%C3%A1ng%2C+H%C3%A0+N%E1%BB%99i"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Xem trên Google Maps"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-border text-brand-navy transition-colors hover:border-brand-navy hover:bg-brand-babyblue"
                >
                  <IconMapPin className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div>
              <h3 className="mb-4 text-xs font-bold uppercase tracking-wide text-brand-navy">Điều Hướng</h3>
              <ul className="flex flex-col gap-2.5">
                {navLinks.map((link) => (
                  <li key={link.label}>
                    <NavLink
                      to={link.to}
                      end={link.end}
                      className="text-sm font-semibold text-brand-navy/70 transition-colors hover:text-brand-accent"
                    >
                      {link.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-4 text-xs font-bold uppercase tracking-wide text-brand-navy">Liên Hệ</h3>
              <ul className="flex flex-col gap-2.5 text-sm font-semibold text-brand-navy/70">
                <li>
                  <a href="tel:0355874856" className="transition-colors hover:text-brand-accent">
                    0355.874.856
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.instagram.com/letter_camera/"
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors hover:text-brand-accent"
                  >
                    Instagram: Letter_Camera
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.tiktok.com/@letter_camera"
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors hover:text-brand-accent"
                  >
                    TikTok: Letter_Camera
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=1096+%C4%90%C6%B0%E1%BB%9Dng+L%C3%A1ng%2C+H%C3%A0+N%E1%BB%99i"
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors hover:text-brand-accent"
                  >
                    1096 Đường Láng, Hà Nội
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-brand-border pt-6 text-center text-xs font-semibold text-brand-navy/60">
            © {new Date().getFullYear()} Letter Camera. All rights reserved.
          </div>
        </div>
      </footer>

      <FloatingContact />
    </div>
  );
}
