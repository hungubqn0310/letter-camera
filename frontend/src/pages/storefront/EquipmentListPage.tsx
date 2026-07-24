import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { clsx } from "clsx";
import { equipmentApi, getApiErrorMessage } from "../../services/api";
import type { Equipment, EquipmentCategory } from "../../types";
import { equipmentCategoryLabels } from "../../utils/labels";
import { formatCurrency, resolveImageUrl } from "../../utils/format";
import { LONG_RENTAL_DISCOUNT_MIN_DAYS, LONG_RENTAL_DISCOUNT_RATE } from "../../utils/pricing";
import Spinner from "../../components/Spinner";
import EmptyState from "../../components/EmptyState";
import PolicyAccordion, { PolicyGroup } from "../../components/PolicyAccordion";
import { IconCamera, IconSearch } from "../../components/icons";

type SortOption = "newest" | "price-asc" | "price-desc";

const categoryTabs: Array<{ value: EquipmentCategory | ""; label: string }> = [
  { value: "", label: "Tất cả" },
  { value: "Camera", label: equipmentCategoryLabels.Camera },
  { value: "Lens", label: equipmentCategoryLabels.Lens },
  { value: "Accessory", label: equipmentCategoryLabels.Accessory }
];

const steps = [
  {
    title: "1. Chọn thiết bị & ngày thuê",
    description: "Xem danh sách máy còn trống, chọn ngày nhận/trả trên lịch."
  },
  {
    title: "2. Điền thông tin & đặt cọc",
    description: "Nhập SĐT, chọn chuyển khoản QR hoặc tiền mặt, nhận mã đơn ngay."
  },
  {
    title: "3. Nhận máy tại cửa hàng",
    description: "Shop xác nhận qua Zalo/SMS, đến nhận máy đúng hẹn là xong."
  }
];

export default function EquipmentListPage() {
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<EquipmentCategory | "">("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const location = useLocation();

  useEffect(() => {
    equipmentApi
      .list("Available")
      .then((res) => setEquipment(res.data))
      .catch((err) => setError(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const filteredEquipment = useMemo(() => {
    let list = equipment;
    if (categoryFilter) {
      list = list.filter((item) => item.category === categoryFilter);
    }
    if (search.trim()) {
      const term = search.trim().toLowerCase();
      list = list.filter((item) => `${item.name} ${item.brand ?? ""}`.toLowerCase().includes(term));
    }
    const sorted = [...list];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => a.pricePerDay - b.pricePerDay);
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => b.pricePerDay - a.pricePerDay);
    } else {
      sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return sorted;
  }, [equipment, categoryFilter, search, sortBy]);

  useEffect(() => {
    if (!location.hash) return;
    const el = document.getElementById(location.hash.slice(1));
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.hash, location.key]);

  return (
    <div>
      {/* HƯỚNG DẪN THUÊ */}
      <section id="huong-dan" className="scroll-mt-20 py-14">
        <div className="mx-auto w-[90%] max-w-6xl">
          <h2 className="mb-10 text-center text-2xl uppercase tracking-wide">Hướng Dẫn Thuê</h2>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
            {steps.map((step, index) => (
              <div
                key={step.title}
                className="group animate-fade-in-up rounded-xl p-4 text-center transition-colors hover:bg-white hover:shadow-soft"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <span className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-babyblue text-sm font-bold text-brand-navy transition-transform duration-300 group-hover:scale-110 group-hover:bg-brand-navy group-hover:text-white">
                  {index + 1}
                </span>
                <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-brand-navy">
                  {step.title.replace(/^\d+\.\s*/, "")}
                </h3>
                <p className="text-sm text-brand-navy/75">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CATALOG */}
      <main id="thiet-bi" className="scroll-mt-20 py-14">
        <div className="mx-auto w-[90%] max-w-6xl">
          <h2 className="mb-8 text-center text-2xl uppercase tracking-wide">Thiết Bị Nổi Bật</h2>

          {!loading && !error && equipment.length > 0 && (
            <div className="mb-8 flex flex-col gap-4">
              <div className="relative">
                <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-navy/40" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm tên, hãng..."
                  className="w-full rounded-full border border-brand-border bg-white py-2 pl-9 pr-4 text-sm text-brand-navy outline-none focus:border-brand-navy sm:max-w-xs"
                />
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-2">
                  {categoryTabs.map((tab) => (
                    <button
                      key={tab.label}
                      type="button"
                      onClick={() => setCategoryFilter(tab.value)}
                      className={clsx(
                        "rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-wide transition-colors",
                        categoryFilter === tab.value
                          ? "border-brand-navy bg-brand-navy text-white"
                          : "border-brand-border bg-white text-brand-navy/70 hover:border-brand-navy hover:text-brand-navy"
                      )}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="w-full rounded-full border border-brand-border bg-white px-4 py-2 text-sm text-brand-navy outline-none focus:border-brand-navy sm:w-auto"
                >
                  <option value="newest">Mới nhất</option>
                  <option value="price-asc">Giá tăng dần</option>
                  <option value="price-desc">Giá giảm dần</option>
                </select>
              </div>
            </div>
          )}

          {loading && <Spinner label="Đang tải danh sách thiết bị..." />}
          {error && <p className="text-center text-red-600">{error}</p>}

          {!loading && !error && equipment.length === 0 && (
            <EmptyState
              icon={<IconCamera className="h-6 w-6" />}
              title="Hiện chưa có thiết bị nào sẵn sàng cho thuê"
              description="Vui lòng quay lại sau."
            />
          )}

          {!loading && !error && equipment.length > 0 && filteredEquipment.length === 0 && (
            <EmptyState
              icon={<IconCamera className="h-6 w-6" />}
              title="Không tìm thấy thiết bị phù hợp"
              description="Thử đổi bộ lọc danh mục hoặc từ khóa tìm kiếm khác."
            />
          )}

          {!loading && !error && filteredEquipment.length > 0 && (
            <div className="grid grid-cols-1 gap-[30px] sm:grid-cols-2 lg:grid-cols-3">
              {filteredEquipment.map((item, index) => (
                <Link
                  key={item.id}
                  to={`/equipment/${item.id}`}
                  className="group flex h-full animate-fade-in-up flex-col items-center rounded-xl border border-brand-border bg-white p-6 text-center shadow-[0_4px_6px_rgba(0,51,102,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:border-brand-navy/30 hover:shadow-[0_14px_28px_rgba(0,51,102,0.14)]"
                  style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
                >
                  {/* Chỗ để ảnh thiết bị + animation — thay thế IconCamera bằng <img> khi có ảnh thật */}
                  <div className="mb-5 flex h-[180px] w-full items-center justify-center overflow-hidden">
                    {item.imageUrl ? (
                      <img
                        src={resolveImageUrl(item.imageUrl) ?? undefined}
                        alt={item.name}
                        className="max-h-full max-w-[90%] object-contain transition-transform duration-500 ease-out group-hover:scale-110"
                      />
                    ) : (
                      <IconCamera className="h-14 w-14 text-brand-navy/25 transition-transform duration-300 group-hover:scale-110" />
                    )}
                  </div>
                  <span className="mb-2 rounded-full bg-brand-babyblue px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-brand-navy/70 transition-colors group-hover:bg-brand-navy group-hover:text-white">
                    {equipmentCategoryLabels[item.category]}
                  </span>
                  <h3 className="mb-2 text-lg font-bold uppercase tracking-wide">{item.name}</h3>
                  <div className="mb-1 text-xl font-bold text-brand-navy">
                    {formatCurrency(item.pricePerDay)}{" "}
                    <span className="text-sm font-medium opacity-70">/ ngày</span>
                  </div>
                  <p className="mb-5 text-xs font-medium text-brand-accent">
                    Giảm {LONG_RENTAL_DISCOUNT_RATE * 100}% khi thuê ≥{LONG_RENTAL_DISCOUNT_MIN_DAYS} ngày
                  </p>
                  <span className="mt-auto flex w-full items-center justify-center rounded-md bg-brand-navy px-3 py-3 text-sm font-semibold uppercase tracking-wider text-white transition-colors group-hover:bg-brand-navyHover">
                    Đăng ký thuê
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* CHÍNH SÁCH */}
      <section id="chinh-sach" className="scroll-mt-20 border-t border-brand-border py-14">
        <div className="mx-auto w-[90%] max-w-4xl">
          <h2 className="mb-10 text-center text-2xl uppercase tracking-wide">Chính Sách Thuê Máy</h2>

          <PolicyAccordion>
            <PolicyGroup title="1. Quy định thời gian thuê máy" defaultOpen>
              <ol className="list-decimal space-y-2 pl-5">
                <li>Thuê 24h áp dụng khi lấy sáng/tối hôm trước → sáng/tối hôm sau.</li>
                <li>Lấy trưa/chiều hôm trước → trưa/chiều hôm sau tính 2 ngày.</li>
                <li>Đến muộn vẫn tính theo giờ đã đặt trước.</li>
                <li>Trả muộn: phụ thu 60.000đ hoặc tính thêm 1 ngày.</li>
                <li>Nếu ảnh hưởng khách sau, phải bồi hoàn thời gian.</li>
                <li>Thuê có ship: thời gian ship tính trong thời gian thuê.</li>
                <li>Gửi trả sớm để kịp giờ hẹn.</li>
                <li>Ví dụ: Thuê 10–17/10, trả sáng 18/10 → 7 ngày + 60.000đ phụ thu trả muộn.</li>
              </ol>
            </PolicyGroup>

            <PolicyGroup title="2. Quy định đền bù thiệt hại">
              <p className="mb-2 font-semibold text-brand-navy">
                1. Khách vui lòng đền bù 100% giá trị máy/lens trong những trường hợp sau:
              </p>
              <p className="font-medium">Về body:</p>
              <ul className="mb-3 list-disc space-y-1 pl-5">
                <li>Thân máy bị vào nước, bị va đập rơi vỡ, không thể sửa chữa.</li>
              </ul>
              <p className="font-medium">Về lens:</p>
              <ul className="mb-4 list-disc space-y-1 pl-5">
                <li>Bề mặt lens bị xước ảnh hưởng tới ảnh chụp.</li>
                <li>Lens bị rơi vỡ, ngấm nước, không thể sửa chữa.</li>
              </ul>

              <p className="mb-2 font-semibold text-brand-navy">
                2. Khách đền bù chi phí sửa chữa/bảo dưỡng máy và lens thực tế ở hãng/hàng sửa máy trong những
                trường hợp sau:
              </p>
              <p className="font-medium">Về body:</p>
              <ul className="mb-3 list-disc space-y-1 pl-5">
                <li>Thân máy bị trầy xước do va đập, ảnh hưởng ngoại hình.</li>
                <li>Thân máy bị hỏng/mất chức năng có thể sửa chữa.</li>
              </ul>
              <p className="font-medium">Về lens:</p>
              <ul className="mb-4 list-disc space-y-1 pl-5">
                <li>Lens bị trầy xước ngoại hình, mất phụ kiện (nắp lens, hood lens).</li>
                <li>Bề mặt lens bị xước dăm, ảnh hưởng đến ảnh chụp.</li>
              </ul>

              <p>
                Ngoài chi phí sửa chữa, khách sẽ phải chịu khoản chi phí do shop không thể cho thuê máy trong
                thời gian máy sửa (200.000đ/ngày).
              </p>
            </PolicyGroup>

            <PolicyGroup title="3. Cách bảo quản máy">
              <ol className="list-decimal space-y-2 pl-5">
                <li>Không sờ trực tiếp tay vào ống kính để lau bụi/vết bẩn.</li>
                <li>Không để máy trực tiếp dưới ánh mặt trời quá lâu.</li>
                <li>Không để máy dính nước, cát, bụi.</li>
                <li>Đóng nắp ống kính sau khi sử dụng/khi xem ảnh.</li>
                <li>Tháo pin của máy để riêng khi đi máy bay.</li>
                <li>Đeo dây máy trên người mọi lúc khi chụp, tránh rơi vỡ, va chạm xước thân máy.</li>
                <li>
                  Không chạy nhảy hoặc hoạt động mạnh khi đeo dây treo máy (dây chỉ là phụ kiện, không có chức
                  năng bảo vệ máy).
                </li>
                <li>Bảo quản trong túi chống sốc khi không sử dụng.</li>
                <li>Không tự ý tháo gỡ máy, lens.</li>
                <li>
                  Không chụp spam tránh máy quá nhiệt gây tình trạng lag máy và flash không hoạt động (nên cách
                  3 giây/tấm).
                </li>
                <li>
                  Tắt máy trước khi lấy thẻ nhớ để tránh cháy thẻ, mất hết ảnh. Trường hợp cháy thẻ mất ảnh,
                  shop không chịu trách nhiệm.
                </li>
                <li>Kiểm tra xuất đủ ảnh trước khi trả máy, vì sau khi trả máy shop sẽ format hết thẻ.</li>
              </ol>
            </PolicyGroup>
          </PolicyAccordion>
        </div>
      </section>
    </div>
  );
}
