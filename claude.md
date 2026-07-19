# CLAUDE.md — Website Cho Thuê Máy Ảnh

Tài liệu định hướng phát triển dự án. Đọc file này trước khi bắt đầu code hoặc thêm tính năng mới.

---

## 1. Tổng quan dự án

Website cá nhân dùng để:
- Cho khách xem thiết bị (máy ảnh, ống kính, phụ kiện) và đặt lịch thuê online
- Quản lý lịch đặt theo từng thiết bị (tránh trùng lịch, khác ngày trả)
- Quản lý doanh thu, công nợ, cọc
- **Không** tích hợp cổng thanh toán online — chỉ 2 hình thức: chuyển khoản (hiển thị mã QR tĩnh) hoặc tiền mặt, admin xác nhận thủ công

Đối tượng dùng: 1 admin (chủ shop, tức người dùng) + khách hàng vãng lai không cần đăng nhập bắt buộc (có thể cho đặt lịch dạng guest, xác thực qua SĐT).

---

## 2. Ngăn xếp công nghệ (Tech Stack)

| Thành phần | Lựa chọn |
|---|---|
| Frontend | ReactJS (Vite) + TypeScript + Tailwind CSS |
| Backend | C# ASP.NET Core Web API (.NET 8) |
| ORM | Entity Framework Core (code-first, migrations) |
| Database | MySQL |
| Auth | ASP.NET Identity hoặc JWT đơn giản, chỉ cần cho admin |
| Lưu trữ ảnh | Cloudinary (free tier) hoặc lưu local `wwwroot/uploads` (giai đoạn đầu) |
| Containerize | Docker + Docker Compose (chạy local dev & làm nền tảng deploy) |
| Deploy | Xem mục 2.1 bên dưới |

> Ưu tiên đơn giản, dễ bảo trì một mình. Không over-engineer ở giai đoạn MVP.

### 2.1 Gợi ý nơi deploy miễn phí

**Frontend (React/Vite — static build):**
| Nền tảng | Free tier | Ghi chú |
|---|---|---|
| **Vercel** | Có | Deploy cực nhanh, tự động CI/CD từ GitHub, phù hợp React/Vite |
| **Netlify** | Có | Tương tự Vercel, cũng rất dễ dùng |
| **Cloudflare Pages** | Có | Băng thông free rộng rãi, tốc độ tốt |

**Backend (ASP.NET Core Web API):**
| Nền tảng | Free tier | Ghi chú |
|---|---|---|
| **Railway** | Có (giới hạn giờ chạy/tháng, ví dụ ~500h hoặc $5 credit free) | Dễ deploy Docker/.NET, có sẵn MySQL đi kèm |
| **Render** | Có | Free web service nhưng sẽ "ngủ" (sleep) sau ~15 phút không hoạt động, request đầu sẽ chậm khi "đánh thức" — chấp nhận được vì đây là web cá nhân ít truy cập |
| **Fly.io** | Có (giới hạn tài nguyên nhỏ) | Cần cấu hình Dockerfile cho .NET, phù hợp nếu muốn app luôn "thức" |
| **Azure App Service (Free F1 tier)** | Có | Hợp lý vì cùng hệ sinh thái Microsoft/.NET, nhưng free tier khá yếu (giới hạn CPU time/ngày) |

**Database MySQL miễn phí:**
| Nền tảng | Free tier | Ghi chú |
|---|---|---|
| **Railway MySQL** | Có (dùng chung credit free với backend) | Tiện nhất nếu backend cũng deploy trên Railway |
| **Aiven MySQL** | Có (free plan giới hạn dung lượng ~5GB, hết hạn sau vài tuần dùng thử tùy thời điểm) | Cần theo dõi vì chính sách free hay thay đổi |
| **Clever Cloud** | Có (MySQL free ~ vài trăm MB) | Đủ dùng cho web cá nhân quy mô nhỏ |
| **db4free.net** | Có (miễn phí vĩnh viễn nhưng hiệu năng thấp, không nên dùng cho production thật) | Chỉ hợp để test/dev |

**Gợi ý combo đơn giản nhất cho dự án cá nhân:**
> Frontend: **Vercel** (hoặc Cloudflare Pages) + Backend: **Railway** (kèm MySQL luôn trong cùng project) → 1 chỗ quản lý, ít phải cấu hình CORS/domain rắc rối, và có thể start từ $0.

> ⚠️ Lưu ý: các gói free thường có giới hạn (giờ chạy, băng thông, sleep sau thời gian không dùng, hoặc chính sách đổi theo thời gian). Vì đây là web cá nhân lưu lượng thấp nên vẫn ổn, nhưng nên kiểm tra lại chính sách free tier tại thời điểm deploy vì các nhà cung cấp hay thay đổi.

### 2.2 Docker

Dùng Docker để đảm bảo môi trường dev giống môi trường production, và giúp deploy lên Railway/Fly.io/Render dễ dàng hơn (hầu hết đều hỗ trợ deploy trực tiếp từ Dockerfile).

**Cấu trúc dự kiến:**
```
/backend
  Dockerfile          # build ASP.NET Core Web API
/frontend
  Dockerfile          # build React (Vite) → serve qua Nginx
docker-compose.yml     # gộp backend + frontend + mysql cho local dev
```

**`docker-compose.yml` gồm 3 service:**
- `mysql` — image `mysql:8`, volume để giữ data qua các lần restart, expose port 3306
- `backend` — build từ `/backend/Dockerfile`, đọc connection string MySQL qua biến môi trường, expose port (VD: 5000)
- `frontend` — build từ `/frontend/Dockerfile`, expose port (VD: 3000), gọi API qua biến môi trường `VITE_API_URL`

**Quy tắc:**
- Không hardcode connection string / secret trong Dockerfile — luôn truyền qua biến môi trường (`.env`, không commit file `.env` thật lên Git, chỉ commit `.env.example`)
- `docker-compose up` phải chạy được toàn bộ hệ thống (frontend + backend + db) chỉ với 1 lệnh, phục vụ dev nhanh và cũng là cách test trước khi deploy
- Khi deploy thật lên Railway/Render/Fly.io: dùng lại đúng Dockerfile của backend (và frontend nếu nền tảng đó hỗ trợ), tránh phải viết cấu hình build riêng cho từng nơi

---

## 3. Thiết kế giao diện — Tông màu chủ đạo

**Bảng màu: Xanh dương nhạt + Trắng**

| Vai trò | Màu | Mã hex (gợi ý) |
|---|---|---|
| Primary (nút chính, highlight) | Xanh dương nhạt | `#60A5FA` (blue-400) hoặc `#3B82F6` (blue-500) |
| Primary nhạt hơn (nền section, badge) | Xanh baby | `#DBEAFE` (blue-100) |
| Nền chính | Trắng | `#FFFFFF` |
| Nền phụ (card, section xen kẽ) | Xám xanh rất nhạt | `#F0F7FF` hoặc `#F8FAFC` |
| Text chính | Xanh navy đậm (không dùng đen thuần) | `#1E293B` |
| Text phụ | Xám xanh | `#64748B` |
| Trạng thái thành công | Xanh lá nhạt | `#86EFAC` |
| Trạng thái cảnh báo (quá hạn trả máy) | Cam nhạt | `#FCD34D` |
| Trạng thái lỗi/hủy | Đỏ nhạt | `#FCA5A5` |
| Border/divider | Xanh xám nhạt | `#E2E8F0` |

**Nguyên tắc thiết kế:**
- Nền tổng thể trắng, dùng xanh dương nhạt cho các khối nhấn (nút, header, badge trạng thái)
- Bo góc mềm (`rounded-xl`/`rounded-2xl`), nhiều khoảng trắng (whitespace), tránh rối mắt
- Font: sans-serif hiện đại (Inter, hoặc Be Vietnam Pro để hỗ trợ tiếng Việt tốt)
- Calendar/lịch đặt: ngày trống = nền trắng viền xanh nhạt, ngày đã đặt = nền xanh đậm hơn + chữ trắng, ngày bảo trì = xám
- Dashboard admin: card thống kê nền trắng, viền/shadow nhẹ, số liệu lớn màu xanh navy, icon màu xanh dương nhạt

---

## 4. Cấu trúc dữ liệu (Database Schema)

### `Equipment` (thiết bị)
- id, name, category (camera/lens/accessory), brand, description
- image_url, price_per_day, deposit_amount
- status (available / maintenance / retired)
- created_at

### `Customers` (khách hàng)
- id, name, phone, email (optional), id_card_number (optional)
- note (khách VIP / từng trễ hạn...)
- **source** (nguồn khách: `facebook` / `zalo` / `referral` / `walk_in` / `other`, nullable) — admin chọn 1 nguồn duy nhất (radio, không phải multi-select) lúc **xác nhận đơn**, không hiển thị cho khách, có thể sửa lại sau trong trang quản lý khách hàng
- created_at

### `Orders` (đơn hàng — 1 đơn có thể gồm nhiều thiết bị)
- id, order_code, customer_id
- payment_method (qr / cash)
- payment_status (unpaid / paid / partial)
- deposit_status (held / refunded / forfeited)
- total_amount, note
- status (pending / confirmed / ongoing / completed / cancelled)
- created_at

### `OrderItems` (từng thiết bị trong đơn — mỗi item có ngày riêng)
- id, order_id, equipment_id
- start_date, end_date
- price, deposit
- item_status (booked / picked_up / returned / overdue)

### `Payments` (log giao dịch — optional, để lưu lịch sử xác nhận thủ công)
- id, order_id, amount, method, confirmed_by_admin_at, note

---

## 5. Các luồng nghiệp vụ chính

### Luồng đặt lịch (khách hàng)
```
Chọn thiết bị → chọn ngày nhận/trả (calendar chặn ngày đã đặt của thiết bị đó)
→ thêm thiết bị khác vào cùng đơn (nếu muốn) → nhập thông tin khách
→ chọn hình thức TT (QR/tiền mặt) → tạo Order (status: pending)
```

### Luồng xác nhận (admin)
```
Admin xem đơn "pending" → kiểm tra đã nhận tiền chưa → đánh dấu payment_status = paid
→ chọn nguồn khách hàng (Customer.source: facebook/zalo/referral/walk_in/other, nếu khách chưa có source)
→ chuyển order status = confirmed → khi giao máy: item_status = picked_up
→ khi nhận lại máy: item_status = returned, hoàn cọc → order status = completed
→ ghi nhận doanh thu vào dashboard
```

> Bước chọn nguồn khách chỉ hiện trong màn admin (radio/checkbox nhóm loại-trừ-lẫn-nhau, chọn 1), khách hàng không thấy field này khi đặt lịch hay đặt cọc.

### Quy tắc khóa lịch
- Lịch được khóa theo **từng `equipment_id`**, không theo cả đơn
- 1 thiết bị không được xuất hiện ở 2 `OrderItem` có khoảng ngày trùng nhau (trừ khi đơn cũ đã `cancelled`)

---

## 6. Roadmap triển khai (MVP → mở rộng)

### Giai đoạn 1 — MVP
- [ ] Setup backend: ASP.NET Core Web API + EF Core + MySQL, tạo migration ban đầu
- [ ] Setup frontend: React (Vite) + TypeScript + Tailwind, cấu hình gọi API
- [ ] Viết Dockerfile cho backend và frontend + `docker-compose.yml` chạy được cả hệ thống local (frontend + backend + mysql)
- [ ] Trang danh sách thiết bị (public)
- [ ] Trang chi tiết thiết bị + calendar chọn ngày
- [ ] Form đặt lịch (guest, không cần đăng nhập) → tạo Order
- [ ] Trang xác nhận đơn: hiện QR tĩnh hoặc ghi chú tiền mặt
- [ ] Admin login đơn giản (JWT hoặc ASP.NET Identity)
- [ ] Admin: danh sách đơn, đổi trạng thái thanh toán/giao/trả máy
- [ ] Admin: CRUD thiết bị
- [ ] Deploy thử: frontend lên Vercel, backend + MySQL lên Railway

### Giai đoạn 2 — Quản lý & báo cáo
- [ ] Calendar tổng quan tất cả thiết bị (dạng timeline theo hàng ngang)
- [ ] Dashboard doanh thu: theo ngày/tuần/tháng, biểu đồ
- [ ] Nhắc trả máy (email/SMS hoặc chỉ hiện badge "quá hạn" trên dashboard)
- [ ] Xuất báo cáo Excel

### Giai đoạn 3 — Nâng cao (tùy chọn, làm sau nếu cần)
- [ ] Tài khoản khách hàng để xem lịch sử thuê
- [ ] Đánh giá thiết bị sau khi trả
- [ ] Blacklist khách hàng

---

## 7. Quy ước code

**Frontend (React):**
- Component dùng TypeScript (`.tsx`), đặt tên PascalCase
- Tách rõ thư mục `src/pages/storefront` và `src/pages/admin`
- Toàn bộ màu sắc định nghĩa trong `tailwind.config.ts` theo bảng màu ở mục 3, không hardcode hex trong component
- Format tiền: `Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })`
- Format ngày: `dd/MM/yyyy`, dùng thư viện `date-fns` với locale `vi`
- Gọi API qua 1 lớp `services/api.ts` dùng chung (axios), không gọi fetch rải rác trong component

**Backend (C# ASP.NET Core):**
- Kiến trúc phân lớp: `Controllers` → `Services` → `Repositories` → `DbContext` (EF Core)
- Đặt tên PascalCase cho class/method, camelCase cho biến local (theo convention chuẩn C#)
- DTO riêng cho request/response, không trả thẳng Entity ra API (tránh lộ field thừa)
- Validate dữ liệu đầu vào bằng DataAnnotations hoặc FluentValidation
- Dùng `async/await` cho toàn bộ thao tác DB
- Cấu hình CORS rõ ràng để frontend (domain deploy trên Vercel) gọi được API

---

## 8. Việc cần hỏi lại người dùng khi chưa rõ

- Có cần đăng nhập khách hàng không, hay chỉ nhập SĐT là được?
- Ảnh QR chuyển khoản: upload cố định trong admin hay hard-code sẵn 1 ảnh?
- Có cần gửi email/SMS xác nhận đơn không, hay chỉ admin theo dõi qua dashboard?