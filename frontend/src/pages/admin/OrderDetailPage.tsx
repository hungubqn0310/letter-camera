import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  getApiErrorMessage,
  orderApi,
  orderItemApi
} from "../../services/api";
import type {
  CustomerSource,
  DepositStatus,
  OrderDto,
  PaymentStatus
} from "../../types";
import {
  customerSourceLabels,
  depositStatusLabels,
  orderItemStatusBadgeClass,
  orderItemStatusLabels,
  orderStatusBadgeClass,
  orderStatusLabels,
  paymentMethodLabels,
  paymentStatusLabels,
  returnDepositOptions
} from "../../utils/labels";
import { formatCurrency, formatDate, formatDateTime } from "../../utils/format";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import Button from "../../components/Button";
import Field, { inputClass } from "../../components/Field";
import Spinner from "../../components/Spinner";
import { IconAlertCircle, IconChevronLeft, IconTrash } from "../../components/icons";
import { useAdminHeader } from "../../context/AdminHeaderContext";
import { useToast } from "../../context/ToastContext";
import { useConfirm } from "../../context/ConfirmContext";

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const orderId = Number(id);
  const navigate = useNavigate();

  const [order, setOrder] = useState<OrderDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const toast = useToast();
  const confirm = useConfirm();

  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("Paid");
  const [amountReceived, setAmountReceived] = useState("");
  const [paymentNote, setPaymentNote] = useState("");
  const [customerSource, setCustomerSource] = useState<CustomerSource | "">("");

  const [depositChoice, setDepositChoice] = useState<Record<number, DepositStatus>>({});

  useAdminHeader(order ? `Đơn #${order.orderCode}` : "Chi tiết đơn hàng");

  function load() {
    if (!Number.isFinite(orderId)) return;
    setLoading(true);
    orderApi
      .get(orderId)
      .then((res) => setOrder(res.data))
      .catch((err) => setError(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }

  useEffect(load, [orderId]);

  async function runAction(action: () => Promise<{ data: OrderDto }>, successMessage?: string) {
    setBusy(true);
    try {
      const { data } = await action();
      setOrder(data);
      if (successMessage) toast.success(successMessage);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!order) return;
    const ok = await confirm({
      message: `Xoá vĩnh viễn đơn ${order.orderCode}? Không thể khôi phục — chỉ dùng khi cần dọn dữ liệu hoặc đã đền bù khách, khác với Huỷ đơn thường.`,
      confirmLabel: "Xoá vĩnh viễn"
    });
    if (!ok) return;

    setDeleting(true);
    try {
      await orderApi.remove(order.id);
      toast.success(`Đã xoá đơn ${order.orderCode}.`);
      navigate("/admin/orders", { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <Spinner />;
  if (error) return <p className="text-red-600">{error}</p>;
  if (!order) return null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <Link
          to="/admin/orders"
          className="inline-flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-brand-navy"
        >
          <IconChevronLeft className="h-4 w-4" /> Danh sách đơn hàng
        </Link>
        <Badge dot className={orderStatusBadgeClass[order.status]}>
          {orderStatusLabels[order.status]}
        </Badge>
      </div>

      {order.customer.isBlacklisted && (
        <div className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          <IconAlertCircle className="h-5 w-5 shrink-0" />
          Khách trong danh sách cảnh báo — kiểm tra kỹ trước khi duyệt/giao máy.
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <h2 className="mb-3 text-sm font-semibold text-brand-navy">Khách hàng</h2>
          <dl className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-gray-500">Tên</dt>
              <dd className="font-medium text-brand-navy">{order.customer.name}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">SĐT</dt>
              <dd className="font-medium text-brand-navy">{order.customer.phone}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Nguồn khách</dt>
              <dd className="font-medium text-brand-navy">
                {order.customer.source ? customerSourceLabels[order.customer.source] : "Chưa gán"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Hình thức TT</dt>
              <dd className="font-medium text-brand-navy">{paymentMethodLabels[order.paymentMethod]}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Trạng thái TT</dt>
              <dd className="font-medium text-brand-navy">{paymentStatusLabels[order.paymentStatus]}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Tiền cọc</dt>
              <dd className="font-medium text-brand-navy">{depositStatusLabels[order.depositStatus]}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Tổng tiền</dt>
              <dd className="font-semibold text-brand-navy">{formatCurrency(order.totalAmount)}</dd>
            </div>
            {order.note && (
              <div>
                <dt className="text-gray-500">Ghi chú</dt>
                <dd className="mt-1 text-brand-navy">{order.note}</dd>
              </div>
            )}
          </dl>

          {order.status !== "Cancelled" && order.status !== "Completed" && order.status !== "Ongoing" && (
            <Button
              variant="danger"
              className="mt-4 w-full"
              disabled={busy}
              onClick={async () => {
                const ok = await confirm({ message: "Huỷ đơn này?", confirmLabel: "Huỷ đơn" });
                if (ok) runAction(() => orderApi.cancel(order.id), "Đã huỷ đơn.");
              }}
            >
              Huỷ đơn
            </Button>
          )}

          <button
            type="button"
            disabled={deleting}
            onClick={handleDelete}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
          >
            <IconTrash className="h-3.5 w-3.5" />
            {deleting ? "Đang xoá..." : "Xoá vĩnh viễn đơn (đền bù/dọn dữ liệu)"}
          </button>
        </Card>

        <Card className="lg:col-span-2">
          <h2 className="mb-3 text-sm font-semibold text-brand-navy">Danh sách thiết bị</h2>
          <div className="flex flex-col gap-3">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-2 rounded-xl border border-gray-100 p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="font-medium text-brand-navy">{item.equipmentName}</div>
                  <div className="text-xs text-gray-500">
                    {formatDate(item.startDate)} → {formatDate(item.endDate)} ·{" "}
                    {formatCurrency(item.price)} · Cọc {formatCurrency(item.deposit)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={orderItemStatusBadgeClass[item.itemStatus]}>
                    {orderItemStatusLabels[item.itemStatus]}
                  </Badge>
                  {item.itemStatus === "Booked" && (
                    <Button
                      variant="secondary"
                      disabled={busy || (order.status !== "Confirmed" && order.status !== "Ongoing")}
                      onClick={() => runAction(() => orderItemApi.pickup(item.id), "Đã giao máy.")}
                    >
                      Giao máy
                    </Button>
                  )}
                  {item.itemStatus === "PickedUp" && (
                    <div className="flex items-center gap-2">
                      <select
                        className={inputClass}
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
                      <Button
                        variant="secondary"
                        disabled={busy}
                        onClick={() =>
                          runAction(
                            () =>
                              orderItemApi.returnItem(item.id, {
                                depositStatus: depositChoice[item.id] ?? "Refunded"
                              }),
                            "Đã nhận lại máy."
                          )
                        }
                      >
                        Nhận lại máy
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {order.status === "Pending" && (
        <Card>
          <h2 className="mb-3 text-sm font-semibold text-brand-navy">Xác nhận thanh toán</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Trạng thái thanh toán" htmlFor="paymentStatus">
              <select
                id="paymentStatus"
                className={inputClass}
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
              >
                {Object.entries(paymentStatusLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Số tiền đã nhận (không bắt buộc)" htmlFor="amountReceived">
              <input
                id="amountReceived"
                type="number"
                className={inputClass}
                value={amountReceived}
                onChange={(e) => setAmountReceived(e.target.value)}
              />
            </Field>
            <Field label="Nguồn khách (nếu chưa gán)" htmlFor="customerSource">
              <select
                id="customerSource"
                className={inputClass}
                value={customerSource}
                onChange={(e) => setCustomerSource(e.target.value as CustomerSource | "")}
              >
                <option value="">Giữ nguyên</option>
                {Object.entries(customerSourceLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Ghi chú" htmlFor="paymentNote">
              <input
                id="paymentNote"
                className={inputClass}
                value={paymentNote}
                onChange={(e) => setPaymentNote(e.target.value)}
              />
            </Field>
          </div>
          <div className="mt-4 flex gap-3">
            <Button
              disabled={busy}
              onClick={() =>
                runAction(
                  () =>
                    orderApi.confirmPayment(order.id, {
                      paymentStatus,
                      amountReceived: amountReceived ? Number(amountReceived) : null,
                      note: paymentNote || null,
                      customerSource: customerSource || null
                    }),
                  "Đã lưu thanh toán."
                )
              }
            >
              Lưu thanh toán
            </Button>
            <Button
              variant="secondary"
              disabled={busy || order.paymentStatus === "Unpaid"}
              onClick={() => runAction(() => orderApi.confirm(order.id), "Đã xác nhận đơn.")}
            >
              Xác nhận đơn (→ confirmed)
            </Button>
          </div>
        </Card>
      )}

      {order.payments.length > 0 && (
        <Card>
          <h2 className="mb-3 text-sm font-semibold text-brand-navy">Lịch sử thanh toán</h2>
          <ul className="flex flex-col gap-2 text-sm">
            {order.payments.map((p) => (
              <li key={p.id} className="flex justify-between border-b border-gray-100 pb-2 last:border-0">
                <span>
                  {formatCurrency(p.amount)} · {paymentMethodLabels[p.method]}
                  {p.note && <span className="text-gray-500"> — {p.note}</span>}
                </span>
                <span className="text-gray-500">{formatDateTime(p.confirmedByAdminAt)}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
