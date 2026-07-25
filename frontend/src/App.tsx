import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { ConfirmProvider } from "./context/ConfirmContext";
import ProtectedRoute from "./components/ProtectedRoute";
import StorefrontLayout from "./components/StorefrontLayout";
import AdminLayout from "./components/AdminLayout";
import EquipmentListPage from "./pages/storefront/EquipmentListPage";
import EquipmentDetailPage from "./pages/storefront/EquipmentDetailPage";
import LoginPage from "./pages/admin/LoginPage";
import OrdersPage from "./pages/admin/OrdersPage";
import OrderDetailPage from "./pages/admin/OrderDetailPage";
import EquipmentAdminPage from "./pages/admin/EquipmentAdminPage";
import CustomersPage from "./pages/admin/CustomersPage";
import BlacklistPage from "./pages/admin/BlacklistPage";
import RevenuePage from "./pages/admin/RevenuePage";

export default function App() {
  return (
    <ToastProvider>
      <ConfirmProvider>
        <AuthProvider>
          <Routes>
            <Route element={<StorefrontLayout />}>
              <Route index element={<EquipmentListPage />} />
              <Route path="equipment/:id" element={<EquipmentDetailPage />} />
            </Route>

            <Route path="admin/login" element={<LoginPage />} />

            <Route path="admin" element={<ProtectedRoute />}>
              <Route element={<AdminLayout />}>
                <Route index element={<Navigate to="orders" replace />} />
                <Route path="orders" element={<OrdersPage />} />
                <Route path="orders/:id" element={<OrderDetailPage />} />
                <Route path="equipment" element={<EquipmentAdminPage />} />
                <Route path="customers" element={<CustomersPage />} />
                <Route path="blacklist" element={<BlacklistPage />} />
                <Route path="revenue" element={<RevenuePage />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ConfirmProvider>
    </ToastProvider>
  );
}
