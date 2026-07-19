import { useEffect, useMemo, useState } from "react";
import { getApiErrorMessage, orderApi } from "../../services/api";
import type { OrderSummaryDto } from "../../types";
import { formatCurrency } from "../../utils/format";
import Spinner from "../../components/Spinner";
import EmptyState from "../../components/EmptyState";
import { IconChart } from "../../components/icons";
import { useAdminHeader } from "../../context/AdminHeaderContext";

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(key: string): string {
  const [year, month] = key.split("-");
  return `Tháng ${month}/${year}`;
}

export default function RevenuePage() {
  useAdminHeader("Báo cáo Doanh thu");

  const [orders, setOrders] = useState<OrderSummaryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    orderApi
      .list()
      .then((res) => setOrders(res.data))
      .catch((err) => setError(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const completed = useMemo(() => orders.filter((o) => o.status === "Completed"), [orders]);

  const now = new Date();
  const monthRevenue = completed
    .filter((o) => monthKey(new Date(o.createdAt)) === monthKey(now))
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const totalRevenue = completed.reduce((sum, o) => sum + o.totalAmount, 0);

  const byMonth = useMemo(() => {
    const map = new Map<string, { count: number; total: number }>();
    for (const order of completed) {
      const key = monthKey(new Date(order.createdAt));
      const entry = map.get(key) ?? { count: 0, total: 0 };
      entry.count += 1;
      entry.total += order.totalAmount;
      map.set(key, entry);
    }
    return Array.from(map.entries()).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }, [completed]);

  if (loading) return <Spinner />;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div>
      <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div className="rounded-xl border border-brand-navy/10 bg-white p-6 shadow-sm">
          <p className="mb-1 text-sm font-medium text-gray-500">Doanh thu tháng này</p>
          <p className="text-3xl font-bold text-green-600">{formatCurrency(monthRevenue)}</p>
        </div>
        <div className="rounded-xl border border-brand-navy/10 bg-white p-6 shadow-sm">
          <p className="mb-1 text-sm font-medium text-gray-500">Tổng doanh thu (đã hoàn tất)</p>
          <p className="text-3xl font-bold text-brand-navy">{formatCurrency(totalRevenue)}</p>
        </div>
        <div className="rounded-xl border border-brand-navy/10 bg-white p-6 shadow-sm">
          <p className="mb-1 text-sm font-medium text-gray-500">Số đơn đã hoàn tất</p>
          <p className="text-3xl font-bold text-brand-navy">{completed.length}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-brand-navy/10 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-6">
          <h3 className="text-lg font-bold">Doanh thu theo tháng</h3>
        </div>

        {byMonth.length === 0 ? (
          <EmptyState
            icon={<IconChart className="h-6 w-6" />}
            title="Chưa có đơn nào hoàn tất"
            description="Doanh thu được tính từ các đơn ở trạng thái completed."
          />
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-gray-100 bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-6 py-3">Tháng</th>
                <th className="px-6 py-3 text-right">Số đơn</th>
                <th className="px-6 py-3 text-right">Doanh thu</th>
              </tr>
            </thead>
            <tbody>
              {byMonth.map(([key, entry]) => (
                <tr key={key} className="border-b border-gray-100 last:border-0">
                  <td className="px-6 py-3 font-medium">{monthLabel(key)}</td>
                  <td className="px-6 py-3 text-right tabular-nums">{entry.count}</td>
                  <td className="px-6 py-3 text-right font-semibold tabular-nums text-brand-navy">
                    {formatCurrency(entry.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
