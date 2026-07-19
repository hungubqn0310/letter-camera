import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

interface AdminHeaderState {
  title: string;
  extra?: ReactNode;
}

interface AdminHeaderContextValue {
  header: AdminHeaderState;
  setHeader: (header: AdminHeaderState) => void;
}

const AdminHeaderContext = createContext<AdminHeaderContextValue | undefined>(undefined);

export function AdminHeaderProvider({ children }: { children: ReactNode }) {
  const [header, setHeader] = useState<AdminHeaderState>({ title: "" });
  const value = useMemo(() => ({ header, setHeader }), [header]);
  return <AdminHeaderContext.Provider value={value}>{children}</AdminHeaderContext.Provider>;
}

function useAdminHeaderContext(): AdminHeaderContextValue {
  const ctx = useContext(AdminHeaderContext);
  if (!ctx) throw new Error("useAdminHeader phải được dùng bên trong <AdminHeaderProvider>");
  return ctx;
}

/** Mỗi trang admin gọi hook này để đặt tiêu đề + (tuỳ chọn) ô tìm kiếm cho header cố định phía trên. */
export function useAdminHeader(title: string, extra?: ReactNode) {
  const { setHeader } = useAdminHeaderContext();
  useEffect(() => {
    setHeader({ title, extra });
  }, [title, extra, setHeader]);
}

export function useAdminHeaderState() {
  return useAdminHeaderContext().header;
}
