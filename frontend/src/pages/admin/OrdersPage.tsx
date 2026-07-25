import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { clsx } from "clsx";
import { getApiErrorMessage, orderApi, orderItemApi } from "../../services/api";
import type {
  CustomerSource,
  DepositStatus,
  OrderDto,
  OrderStatus,
  OrderSummaryDto
} from "../../types";
import {
  customerSourceLabels,
  depositStatusLabels,
  orderStatusBadgeClass,
  orderStatusLabels,
  paymentMethodLabels,
  paymentStatusLabels,
  returnDepositOptions
} from "../../utils/labels";
import { formatCurrency, formatDate } from "../../utils/format";
import Spinner from "../../components/Spinner";
import EmptyState from "../../components/EmptyState";
import AdminSearchInput from "../../components/AdminSearchInput";
import { IconAlertCircle, IconOrders, IconTrash } from "../../components/icons";
import { useAdminHeader } from "../../context/AdminHeaderContext";
import { useToast } from "../../context/ToastContext";
import { useConfirm } from "../../context/ConfirmContext";

const ACTIVE_STATUSES: OrderStatus[] = ["Pending", "Confirmed", "Ongoing"];

type StatusFilterValue = OrderStatus | "" | "all";

const filterOptions: Array<{ value: StatusFilterValue; label: string }> = [
  { value: "all", label: "Tất cả (mặc định)" },
  { value: "", label: "Cần xử lý" },
  { value: "Pending", label: "Chờ xác nhận" },
  { value: "Confirmed", label: "Đã xác nhận" },
  { value: "Ongoing", label: "Đang thuê" },
  { value: "Completed", label: "Hoàn tất" },
  { value: "Cancelled", label: "Đã huỷ" }
];

function isOverdue(item: OrderDto["items"][number]): boolean {
  if (item.itemStatus !== "PickedUp") return false;
  return new Date(item.endDate).getTime() < new Date(new Date().toDateString()).getTime();
}

// Ngày cần xử lý gần nhất của đơn: chưa giao thì tính theo ngày nhận, đã giao thì tính theo ngày trả.
function nearestActionDate(order: OrderDto): number {
  const dates = order.items
    .map((item) => {
      if (item.itemStatus === "Booked") return item.startDate;
      if (item.itemStatus === "PickedUp") return item.endDate;
      return null;
    })
    .filter((d): d is string => d !== null)
    .map((d) => new Date(d).getTime());

  return dates.length > 0 ? Math.min(...dates) : Infinity;
}

function StatCard({ label, value, valueClassName }: { label: string; value: string; valueClassName: string }) {
  return (
    <div className="rounded-xl border border-brand-navy/10 bg-white p-6 shadow-sm">
      <p className="mb-1 text-sm font-medium text-gray-500">{label}</p>
      <p className={`text-3xl font-bold ${valueClassName}`}>{value}</p>
    </div>
  );
}

export default function OrdersPage() {
  const [summaries, setSummaries] = useState<OrderSummaryDto[]>([]);
  const [orderDetails, setOrderDetails] = useState<OrderDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const toast = useToast();
  const confirm = useConfirm();

  const [sourceChoice, setSourceChoice] = useState<Record<number, CustomerSource | undefined>>({});
  const [depositChoice, setDepositChoice] = useState<Record<number, DepositStatus>>({});

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [{ data: all }, { data: details }] = await Promise.all([
        orderApi.list(),
        orderApi.listDetailed()
      ]);
      setSummaries(all);
      setOrderDetails(details);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const searchBox = (
    <AdminSearchInput value={search} onChange={setSearch} placeholder="Tìm mã đơn, SĐT, ngày tạo..." />
  );
  useAdminHeader("Danh sách Đơn đặt hàng", searchBox);

  const stats = useMemo(() => {
    const pendingCount = summaries.filter((o) => o.status === "Pending").length;
    const ongoingCount = summaries.filter((o) => o.status === "Ongoing").length;
    const overdueCount = orderDetails.reduce(
      (sum, o) => sum + o.items.filter(isOverdue).length,
      0
    );
    const now = new Date();
    const monthRevenue = summaries
      .filter((o) => {
        if (o.status !== "Completed") return false;
        const d = new Date(o.createdAt);
        return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
      })
      .reduce((sum, o) => sum + o.totalAmount, 0);

    return { pendingCount, ongoingCount, overdueCount, monthRevenue };
  }, [summaries, orderDetails]);

  const filteredOrders = useMemo(() => {
    const filtered = orderDetails.filter((order) => {
      if (statusFilter === "all") {
        // không lọc theo trạng thái
      } else if (statusFilter) {
        if (order.status !== statusFilter) return false;
      } else if (!ACTIVE_STATUSES.includes(order.status)) {
        return false;
      }
      if (search) {
        const term = search.trim().toLowerCase();
        const haystack =
          `${order.orderCode} ${order.customer.phone} ${formatDate(order.createdAt)}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      if (dateFrom || dateTo) {
        const rangeStart = dateFrom || "0000-01-01";
        const rangeEnd = dateTo || "9999-12-31";
        const withinRentalRange = order.items.some(
          (item) => item.startDate <= rangeEnd && item.endDate >= rangeStart
        );
        if (!withinRentalRange) return false;
      }
      return true;
    });

    return filtered.sort((a, b) => nearestActionDate(a) - nearestActionDate(b));
  }, [orderDetails, statusFilter, search, dateFrom, dateTo]);

  async function withBusy(key: string, action: () => Promise<void>) {
    setBusyKey(key);
    try {
      await action();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setBusyKey(null);
    }
  }

  async function reloadOne(id: number) {
    const { data } = await orderApi.get(id);
    setOrderDetails((prev) => prev.map((o) => (o.id === id ? data : o)));
    const { data: all } = await orderApi.list();
    setSummaries(all);
  }

  async function handleApprove(order: OrderDto) {
    const source = sourceChoice[order.id] ?? order.customer.source ?? undefined;
    await withBusy(`approve-${order.id}`, async () => {
      await orderApi.confirmPayment(order.id, {
        paymentStatus: "Paid",
        customerSource: source ?? null
      });
      await orderApi.confirm(order.id);
      await reloadOne(order.id);
      toast.success(`Đã duyệt đơn ${order.orderCode}.`);
    });
  }

  async function handleCancel(order: OrderDto) {
    const ok = await confirm({ message: `Huỷ đơn ${order.orderCode}?`, confirmLabel: "Huỷ đơn" });
    if (!ok) return;
    await withBusy(`cancel-${order.id}`, async () => {
      await orderApi.cancel(order.id);
      await reloadOne(order.id);
      toast.success(`Đã huỷ đơn ${order.orderCode}.`);
    });
  }

  async function handlePickup(order: OrderDto, itemId: number) {
    await withBusy(`pickup-${itemId}`, async () => {
      await orderItemApi.pickup(itemId);
      await reloadOne(order.id);
      toast.success("Đã giao máy.");
    });
  }

  async function handleReturn(order: OrderDto, itemId: number) {
    const depositStatus = depositChoice[itemId] ?? "Refunded";
    await withBusy(`return-${itemId}`, async () => {
      await orderItemApi.returnItem(itemId, { depositStatus });
      await reloadOne(order.id);
      toast.success("Đã nhận lại máy.");
    });
  }

  async function handleDelete(order: OrderDto) {
    const ok = await confirm({
      message: `Xoá vĩnh viễn đơn ${order.orderCode}? Không thể khôi phục — chỉ dùng khi cần dọn dữ liệu hoặc đã đền bù khách, khác với Huỷ đơn thường.`,
      confirmLabel: "Xoá vĩnh viễn"
    });
    if (!ok) return;
    await withBusy(`delete-${order.id}`, async () => {
      await orderApi.remove(order.id);
      setOrderDetails((prev) => prev.filter((o) => o.id !== order.id));
      setSummaries((prev) => prev.filter((o) => o.id !== order.id));
      toast.success(`Đã xoá đơn ${order.orderCode}.`);
    });
  }

  return (
    <div>
      <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Chờ xác nhận" value={String(stats.pendingCount)} valueClassName="text-orange-500" />
        <StatCard label="Đang thuê" value={String(stats.ongoingCount)} valueClassName="text-blue-500" />
        <StatCard label="Quá hạn trả" value={String(stats.overdueCount)} valueClassName="text-red-500" />
        <StatCard
          label="Doanh thu tháng"
          value={formatCurrency(stats.monthRevenue)}
          valueClassName="text-green-600"
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-brand-navy/10 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-6 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-lg font-bold">
            {statusFilter === "all"
              ? "Tất cả đơn hàng"
              : statusFilter
                ? `Đơn ${filterOptions.find((o) => o.value === statusFilter)?.label.toLowerCase()}`
                : "Cần xử lý hôm nay"}
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm outline-none focus:border-brand-navy"
            />
            <span className="text-sm text-gray-400">đến</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm outline-none focus:border-brand-navy"
            />
            {(dateFrom || dateTo) && (
              <button
                type="button"
                onClick={() => {
                  setDateFrom("");
                  setDateTo("");
                }}
                className="text-xs font-medium text-gray-400 hover:text-brand-navy"
              >
                Xoá lọc ngày
              </button>
            )}
            <select
              className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm outline-none focus:border-brand-navy"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilterValue)}
            >
              {filterOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading && (
          <div className="p-6">
            <Spinner />
          </div>
        )}
        {error && <p className="p-6 text-red-600">{error}</p>}

        {!loading && !error && filteredOrders.length === 0 && (
          <EmptyState
            icon={<IconOrders className="h-6 w-6" />}
            title={statusFilter ? "Không có đơn nào khớp bộ lọc" : "Không có đơn nào cần xử lý"}
            description={
              statusFilter ? "Thử đổi bộ lọc trạng thái hoặc ngày." : "Đơn mới từ trang chủ sẽ xuất hiện ở đây."
            }
          />
        )}

        {!loading && !error && filteredOrders.length > 0 && (
          <div className="space-y-6 p-6">
            {filteredOrders.map((order) => {
              const isPending = order.status === "Pending";
              const selectedSource = sourceChoice[order.id] ?? order.customer.source ?? undefined;
              const canApprove = Boolean(selectedSource);

              const isClosed = order.status === "Completed" || order.status === "Cancelled";

              return (
                <div
                  key={order.id}
                  className={clsx(
                    "rounded-xl border-2 p-5",
                    order.customer.isBlacklisted && "border-red-400 ring-2 ring-red-100",
                    !order.customer.isBlacklisted && isPending && "border-orange-200 bg-orange-50/30",
                    !order.customer.isBlacklisted && isClosed && "border-gray-100 bg-gray-50/40 opacity-75",
                    !order.customer.isBlacklisted && !isPending && !isClosed && "border-gray-200"
                  )}
                >
                  {order.customer.isBlacklisted && (
                    <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
                      <IconAlertCircle className="h-4 w-4 shrink-0" />
                      Khách trong danh sách cảnh báo — kiểm tra kỹ trước khi duyệt/giao máy.
                    </div>
                  )}

                  <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h4 className="font-bold text-lg">
                        <Link to={`/admin/orders/${order.id}`} className="hover:underline">
                          Mã đơn: #{order.orderCode}
                        </Link>
                        <span
                          className={clsx(
                            "ml-2 rounded px-2 py-1 text-xs font-semibold uppercase",
                            orderStatusBadgeClass[order.status]
                          )}
                        >
                          {orderStatusLabels[order.status]}
                        </span>
                      </h4>
                      <p className="mt-1 text-sm text-gray-600">
                        Khách: <strong>{order.customer.name}</strong> - {order.customer.phone}
                        {order.customer.source && (
                          <span className="ml-2 text-xs text-gray-400">
                            (Nguồn: {customerSourceLabels[order.customer.source]})
                          </span>
                        )}
                      </p>
                      {order.note && (
                        <p className="mt-1 text-sm italic text-gray-500">Ghi chú: {order.note}</p>
                      )}
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="text-right">
                        <p className="text-lg font-bold text-brand-navy">{formatCurrency(order.totalAmount)}</p>
                        <p className={order.paymentStatus === "Paid" ? "text-sm font-medium text-green-600" : "text-sm text-gray-500"}>
                          TT: {paymentMethodLabels[order.paymentMethod]} (
                          {order.paymentStatus === "Paid" ? "Đã nhận" : paymentStatusLabels[order.paymentStatus]})
                        </p>
                      </div>
                      <button
                        type="button"
                        title="Xoá vĩnh viễn đơn"
                        disabled={busyKey === `delete-${order.id}`}
                        onClick={() => handleDelete(order)}
                        className="shrink-0 rounded-lg p-2 text-gray-300 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      >
                        <IconTrash className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mb-4 space-y-2">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center gap-4 rounded-lg border border-gray-100 bg-white p-3 text-sm"
                      >
                        <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded bg-gray-100 text-lg">
                          📷
                        </div>
                        <div className="flex-1">
                          <p className="font-bold">{item.equipmentName}</p>
                          <p className="text-gray-500">
                            Thuê từ: {formatDate(item.startDate)} - {formatDate(item.endDate)}
                            {isOverdue(item) && (
                              <span className="ml-2 font-semibold text-red-600">Quá hạn</span>
                            )}
                          </p>
                        </div>

                        {!isPending && item.itemStatus === "Booked" && (
                          <button
                            disabled={busyKey === `pickup-${item.id}`}
                            onClick={() => handlePickup(order, item.id)}
                            className="rounded-lg border border-brand-navy bg-brand-babyblue px-4 py-2 text-sm font-semibold text-brand-navy transition-colors hover:bg-brand-navy hover:text-white disabled:opacity-50"
                          >
                            Giao máy (Picked Up)
                          </button>
                        )}

                        {!isPending && item.itemStatus === "PickedUp" && (
                          <div className="flex items-center gap-2">
                            <select
                              className="rounded-lg border border-gray-300 px-2 py-1.5 text-xs outline-none focus:border-brand-navy"
                              value={depositChoice[item.id] ?? "Refunded"}
                              onChange={(e) =>
                                setDepositChoice((prev) => ({
                                  ...prev,
                                  [item.id]: e.target.value as DepositStatus
                                }))
                              }
                            >
                              {returnDepositOptions.map((value) => (
                                <option key={value} value={value}>
                                  {depositStatusLabels[value]}
                                </option>
                              ))}
                            </select>
                            <button
                              disabled={busyKey === `return-${item.id}`}
                              onClick={() => handleReturn(order, item.id)}
                              className="rounded-lg bg-brand-navy px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-navyHover disabled:opacity-50"
                            >
                              Nhận lại máy (Returned)
                            </button>
                          </div>
                        )}

                        {!isPending && item.itemStatus === "Returned" && (
                          <span className="text-xs font-semibold uppercase text-emerald-600">Đã trả máy</span>
                        )}
                      </div>
                    ))}
                  </div>

                  {isPending && (
                    <div className="rounded-lg border border-brand-navy/20 bg-brand-babyblue/50 p-4">
                      <p className="mb-3 text-sm font-semibold">
                        Xác nhận &amp; Cập nhật nguồn khách {!order.customer.source && "(Bắt buộc)"}:
                      </p>
                      <div className="mb-4 flex flex-wrap items-center gap-4 text-sm">
                        {Object.entries(customerSourceLabels).map(([value, label]) => (
                          <label key={value} className="flex cursor-pointer items-center gap-1.5">
                            <input
                              type="radio"
                              name={`source-${order.id}`}
                              value={value}
                              checked={selectedSource === value}
                              onChange={() =>
                                setSourceChoice((prev) => ({ ...prev, [order.id]: value as CustomerSource }))
                              }
                              className="accent-brand-navy"
                            />
                            {label}
                          </label>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-3">
                        <button
                          disabled={!canApprove || busyKey === `approve-${order.id}`}
                          onClick={() => handleApprove(order)}
                          className="rounded-lg bg-brand-navy px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-navyHover disabled:opacity-50"
                        >
                          Đã nhận tiền - Duyệt đơn
                        </button>
                        <button
                          disabled={busyKey === `cancel-${order.id}`}
                          onClick={() => handleCancel(order)}
                          className="rounded-lg border border-red-300 bg-white px-5 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
                        >
                          Hủy đơn
                        </button>
                      </div>
                    </div>
                  )}

                  {order.status === "Confirmed" && (
                    <div className="mt-4">
                      <button
                        disabled={busyKey === `cancel-${order.id}`}
                        onClick={() => handleCancel(order)}
                        className="rounded-lg border border-red-300 bg-white px-5 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
                      >
                        Hủy đơn
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
