import { NavLink, Outlet } from "react-router-dom";
import { clsx } from "clsx";
import { useAuth } from "../context/AuthContext";
import { AdminHeaderProvider, useAdminHeaderState } from "../context/AdminHeaderContext";
import { IconCamera, IconChart, IconOrders, IconUsers } from "./icons";

const navItems = [
  { to: "/admin/orders", label: "Quản lý Đơn hàng", icon: IconOrders },
  { to: "/admin/equipment", label: "Kho Thiết bị", icon: IconCamera },
  { to: "/admin/customers", label: "Khách hàng", icon: IconUsers },
  { to: "/admin/revenue", label: "Báo cáo Doanh thu", icon: IconChart }
];

function AdminShell() {
  const { logout } = useAuth();
  const header = useAdminHeaderState();

  return (
    <div className="flex h-screen overflow-hidden bg-brand-babyblue font-storefront text-brand-navy antialiased">
      <aside className="z-20 flex w-64 flex-col bg-brand-navy text-white shadow-xl">
        <div className="flex h-16 items-center justify-center border-b border-white/20">
          <span className="font-script text-3xl uppercase tracking-widest">Letter-Camera</span>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                clsx(
                  "flex items-center gap-3 rounded-lg border-l-4 px-4 py-3 font-medium transition-colors",
                  isActive
                    ? "border-brand-babyblue bg-white/10 font-semibold text-white"
                    : "border-transparent text-white/70 hover:border-white/50 hover:bg-white/5 hover:text-white"
                )
              }
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/20 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-babyblue font-bold text-brand-navy">
              A
            </div>
            <div>
              <p className="text-sm font-semibold">Admin</p>
              <button onClick={logout} className="text-xs text-white/60 hover:text-white">
                Đăng xuất
              </button>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex h-screen flex-1 flex-col overflow-hidden">
        <header className="z-10 flex h-16 shrink-0 items-center justify-between bg-white px-8 shadow-sm">
          <h2 className="text-xl font-bold uppercase tracking-wide">{header.title}</h2>
          {header.extra}
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default function AdminLayout() {
  return (
    <AdminHeaderProvider>
      <AdminShell />
    </AdminHeaderProvider>
  );
}
