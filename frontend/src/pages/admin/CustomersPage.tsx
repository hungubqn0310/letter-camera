import { useEffect, useState } from "react";
import { customerApi, getApiErrorMessage } from "../../services/api";
import type { Customer, CustomerSource } from "../../types";
import { customerSourceLabels } from "../../utils/labels";
import { formatDate } from "../../utils/format";
import Card from "../../components/Card";
import Spinner from "../../components/Spinner";
import EmptyState from "../../components/EmptyState";
import AdminSearchInput from "../../components/AdminSearchInput";
import { IconAlertCircle, IconUsers } from "../../components/icons";
import { inputClass } from "../../components/Field";
import { useAdminHeader } from "../../context/AdminHeaderContext";
import { useToast } from "../../context/ToastContext";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const toast = useToast();

  useAdminHeader(
    "Khách Hàng",
    <AdminSearchInput value={search} onChange={setSearch} placeholder="Tìm tên, SĐT..." />
  );

  useEffect(() => {
    customerApi
      .list()
      .then((res) => setCustomers(res.data))
      .catch((err) => setError(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  async function handleSourceChange(customer: Customer, source: CustomerSource) {
    setSavingId(customer.id);
    try {
      const { data } = await customerApi.updateSource(customer.id, source);
      setCustomers((prev) => prev.map((c) => (c.id === data.id ? data : c)));
      toast.success("Đã cập nhật nguồn khách.");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSavingId(null);
    }
  }

  const filtered = customers.filter((c) => {
    if (!search) return true;
    const term = search.trim().toLowerCase();
    return `${c.name} ${c.phone}`.toLowerCase().includes(term);
  });

  return (
    <div>
      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      {loading && <Spinner />}

      {!loading && filtered.length === 0 && (
        <Card>
          <EmptyState
            icon={<IconUsers className="h-6 w-6" />}
            title="Chưa có khách hàng nào"
            description="Khách hàng sẽ xuất hiện ở đây sau khi có đơn đặt lịch đầu tiên."
          />
        </Card>
      )}

      {!loading && filtered.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="border-b border-gray-100 bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Tên</th>
                <th className="px-4 py-3">SĐT</th>
                <th className="px-4 py-3">Ghi chú</th>
                <th className="px-4 py-3">Nguồn khách</th>
                <th className="px-4 py-3">Ngày tạo</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr
                  key={c.id}
                  className={
                    c.isBlacklisted
                      ? "border-b border-gray-100 bg-red-50/50 last:border-0 hover:bg-red-50"
                      : "border-b border-gray-100 last:border-0 hover:bg-gray-50"
                  }
                >
                  <td className="px-4 py-3 font-medium text-brand-navy">
                    <span className="flex items-center gap-1.5">
                      {c.isBlacklisted && (
                        <IconAlertCircle
                          className="h-3.5 w-3.5 shrink-0 text-red-500"
                          aria-label="Trong danh sách cảnh báo"
                        />
                      )}
                      {c.name}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{c.phone}</td>
                  <td className="px-4 py-3 text-gray-500">{c.note ?? "—"}</td>
                  <td className="px-4 py-3">
                    <select
                      className={inputClass}
                      value={c.source ?? ""}
                      disabled={savingId === c.id}
                      onChange={(e) => handleSourceChange(c, e.target.value as CustomerSource)}
                    >
                      <option value="" disabled>
                        Chưa gán
                      </option>
                      {Object.entries(customerSourceLabels).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(c.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
