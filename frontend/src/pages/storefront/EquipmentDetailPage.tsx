import { useEffect, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import type { DateRange } from "react-day-picker";
import { equipmentApi, getApiErrorMessage, orderApi } from "../../services/api";
import type { BookedDateRange, Equipment, OrderPublicDto, PaymentMethod } from "../../types";
import { equipmentCategoryLabels, paymentMethodLabels } from "../../utils/labels";
import { formatCurrency, resolveImageUrl, toApiDate } from "../../utils/format";
import { calculateRentalPrice, LONG_RENTAL_DISCOUNT_MIN_DAYS, LONG_RENTAL_DISCOUNT_RATE } from "../../utils/pricing";
import Card from "../../components/Card";
import Field, { inputClass } from "../../components/Field";
import BookingCalendar from "../../components/BookingCalendar";
import Spinner from "../../components/Spinner";
import { IconCalendar, IconCamera, IconChevronLeft, IconCheckCircle } from "../../components/icons";

function countDays(range: DateRange): number {
  if (!range.from || !range.to) return 0;
  const ms = range.to.getTime() - range.from.getTime();
  return Math.round(ms / (1000 * 60 * 60 * 24)) + 1;
}

export default function EquipmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const equipmentId = Number(id);

  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [bookedDates, setBookedDates] = useState<BookedDateRange[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [range, setRange] = useState<DateRange | undefined>();
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Qr");
  const [note, setNote] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successOrder, setSuccessOrder] = useState<OrderPublicDto | null>(null);

  useEffect(() => {
    if (!Number.isFinite(equipmentId)) return;

    Promise.all([equipmentApi.get(equipmentId), equipmentApi.bookedDates(equipmentId)])
      .then(([eqRes, datesRes]) => {
        setEquipment(eqRes.data);
        setBookedDates(datesRes.data);
      })
      .catch((err) => setLoadError(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [equipmentId]);

  const days = range ? countDays(range) : 0;
  const { total: estimatedTotal, discounted } =
    equipment && days > 0 ? calculateRentalPrice(equipment.pricePerDay, days) : { total: 0, discounted: false };

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!equipment || !range?.from || !range?.to) {
      setSubmitError("Vui lòng chọn ngày nhận và ngày trả máy.");
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const { data } = await orderApi.create({
        customerName,
        customerPhone,
        customerEmail: customerEmail || null,
        paymentMethod,
        note: note || null,
        items: [
          {
            equipmentId: equipment.id,
            startDate: toApiDate(range.from),
            endDate: toApiDate(range.to)
          }
        ]
      });
      setSuccessOrder(data);
    } catch (err) {
      setSubmitError(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading)
    return (
      <div className="mx-auto w-[90%] max-w-6xl py-14">
        <Spinner />
      </div>
    );
  if (loadError)
    return (
      <div className="mx-auto w-[90%] max-w-6xl py-14">
        <p className="text-red-600">{loadError}</p>
      </div>
    );
  if (!equipment) return null;

  if (successOrder) {
    return (
      <div className="mx-auto w-[90%] max-w-6xl py-14">
        <Card className="mx-auto max-w-lg animate-fade-in-up border-brand-border text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 animate-pop-in items-center justify-center rounded-full bg-success/40 text-emerald-700">
            <IconCheckCircle className="h-7 w-7" />
          </div>
          <h1 className="mb-2 text-xl font-bold text-brand-navy">Đặt lịch thành công</h1>
          <p className="mb-4 text-brand-navy/70">
            Mã đơn:{" "}
            <span className="font-mono font-semibold text-brand-navy">{successOrder.orderCode}</span>
          </p>
          <p className="mb-4 text-sm text-brand-navy/70">
            Tổng tiền dự kiến:{" "}
            <strong className="text-brand-navy">{formatCurrency(successOrder.totalAmount)}</strong>
          </p>

          {successOrder.paymentMethod === "Qr" ? (
            <div className="mb-4 rounded-xl border border-dashed border-brand-border bg-brand-babyblue/70 p-6 text-sm text-brand-navy/80">
              Shop sẽ gửi mã QR chuyển khoản qua Zalo/SMS theo số điện thoại bạn đã cung cấp. Vui lòng
              chuyển khoản đúng nội dung:{" "}
              <strong className="text-brand-navy">{successOrder.orderCode}</strong>.
            </div>
          ) : (
            <div className="mb-4 rounded-xl border border-dashed border-brand-border bg-brand-babyblue/70 p-6 text-sm text-brand-navy/80">
              Vui lòng thanh toán tiền mặt khi nhận máy hoặc đặt cọc trực tiếp tại cửa hàng.
            </div>
          )}

          <p className="mb-6 text-sm text-brand-navy/70">
            Admin sẽ liên hệ xác nhận đơn trong thời gian sớm nhất.
          </p>
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md border border-brand-navy px-4 py-2 text-sm font-semibold uppercase tracking-wide text-brand-navy transition-colors hover:bg-brand-navy hover:text-white"
          >
            Về trang danh sách thiết bị
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto w-[90%] max-w-6xl py-10">
      <nav className="mb-3 flex flex-wrap items-center gap-1.5 text-xs text-brand-navy/50">
        <Link to="/" className="hover:text-brand-accent">
          Trang chủ
        </Link>
        <span>/</span>
        <Link to="/#thiet-bi" className="hover:text-brand-accent">
          Thiết bị
        </Link>
        <span>/</span>
        <span className="text-brand-navy/80">{equipment.name}</span>
      </nav>

      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-brand-navy/70 hover:text-brand-accent"
      >
        <IconChevronLeft className="h-4 w-4" /> Danh sách thiết bị
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div>
          {/* Chỗ để ảnh thiết bị + animation — thay thế IconCamera bằng <img> khi có ảnh thật */}
          <div className="group mb-4 flex aspect-video items-center justify-center overflow-hidden rounded-2xl border border-brand-border bg-white">
            {equipment.imageUrl ? (
              <img
                src={resolveImageUrl(equipment.imageUrl) ?? undefined}
                alt={equipment.name}
                className="h-full max-w-[90%] object-contain transition-transform duration-500 ease-out group-hover:scale-105"
              />
            ) : (
              <IconCamera className="h-12 w-12 text-brand-navy/25" />
            )}
          </div>
          <h1 className="text-2xl font-bold text-brand-navy">{equipment.name}</h1>
          <p className="mt-1 text-sm text-brand-navy/70">
            {equipmentCategoryLabels[equipment.category]}
            {equipment.brand ? ` · ${equipment.brand}` : ""}
          </p>
          {equipment.description && (
            <p className="mt-4 text-sm leading-relaxed text-brand-navy/90">{equipment.description}</p>
          )}
          <div className="mt-4 flex flex-wrap gap-6 text-sm">
            <span className="font-semibold text-brand-navy">
              {formatCurrency(equipment.pricePerDay)}
              <span className="font-normal text-brand-navy/70">/ngày</span>
            </span>
            <span className="text-brand-navy/70">Cọc {formatCurrency(equipment.depositAmount)}</span>
          </div>
          <p className="mt-2 text-xs font-medium text-brand-accent">
            Giảm {LONG_RENTAL_DISCOUNT_RATE * 100}% khi thuê từ {LONG_RENTAL_DISCOUNT_MIN_DAYS} ngày
          </p>

          <Card className="mt-6 border-brand-border">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-brand-navy">
              <IconCalendar className="h-4 w-4 text-brand-navy" /> Chọn ngày nhận / trả máy
            </h2>
            <BookingCalendar
              bookedDates={bookedDates}
              selected={range}
              onSelect={setRange}
              equipmentImageUrl={resolveImageUrl(equipment.imageUrl)}
            />
            {days > 0 && (
              <p className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-brand-babyblue px-3 py-2 text-sm text-brand-navy">
                {days} ngày thuê — tạm tính <strong>{formatCurrency(estimatedTotal)}</strong>
                {discounted && (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                    -{LONG_RENTAL_DISCOUNT_RATE * 100}%
                  </span>
                )}
              </p>
            )}
          </Card>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <Card className="border-brand-border">
            <h2 className="mb-4 text-lg font-semibold text-brand-navy">Thông tin đặt lịch</h2>
            <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
              <Field label="Họ tên" htmlFor="customerName" required>
                <input
                  id="customerName"
                  className={inputClass}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                />
              </Field>
              <Field label="Số điện thoại" htmlFor="customerPhone" required>
                <input
                  id="customerPhone"
                  className={inputClass}
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  required
                />
              </Field>
              <Field label="Email (không bắt buộc)" htmlFor="customerEmail">
                <input
                  id="customerEmail"
                  type="email"
                  className={inputClass}
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                />
              </Field>
              <Field label="Hình thức thanh toán" htmlFor="paymentMethod">
                <select
                  id="paymentMethod"
                  className={inputClass}
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                >
                  {Object.entries(paymentMethodLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Ghi chú (không bắt buộc)" htmlFor="note">
                <textarea
                  id="note"
                  className={inputClass}
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </Field>

              {submitError && <p className="text-sm text-red-600">{submitError}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-md bg-brand-navy px-4 py-3 text-sm font-semibold uppercase tracking-wide text-white transition-all hover:bg-brand-navyHover hover:shadow-soft active:scale-[0.98] disabled:opacity-60 disabled:active:scale-100"
              >
                {submitting ? "Đang gửi..." : "Đặt lịch"}
              </button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
