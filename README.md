# Mini CRM Homestay Cleaning

Ứng dụng quản lý lịch dọn phòng homestay — tự host hoàn toàn bằng Docker. Bao gồm **Owner Dashboard** (desktop) và **Cleaner PWA** (mobile) trong cùng 1 codebase Next.js.

![Dashboard](docs/screenshots/owner-dashboard.png)

Trạng thái MVP: **Phase 1 + 2 + 3 đã build xong** (Backend + DB + Owner Dashboard + Cleaner PWA + Staff CRUD).

---

## Mục lục

- [Kiến trúc tổng quan](#kiến-trúc-tổng-quan)
- [Yêu cầu & cài đặt](#yêu-cầu--cài-đặt)
- [Tài khoản demo](#tài-khoản-demo)
- [Tính năng Owner Dashboard](#tính-năng-owner-dashboard)
- [Tính năng Cleaner PWA](#tính-năng-cleaner-pwa)
- [Nghiệp vụ (Business rules)](#nghiệp-vụ-business-rules)
- [Script hữu ích](#script-hữu-ích)
- [Cấu trúc thư mục](#cấu-trúc-thư-mục)
- [Dữ liệu & reset](#dữ-liệu--reset)
- [Roadmap sau MVP](#roadmap-sau-mvp)

---

## Kiến trúc tổng quan

| Layer | Stack |
|---|---|
| Frontend | Next.js 15 App Router (Turbopack) + React 19 + TailwindCSS 3 |
| Backend | Next.js Route Handlers (`app/api/**/route.ts`) + Zod validation |
| DB + Auth + Storage | Supabase self-hosted (Postgres 15 + PostgREST + Storage) qua Docker |
| Scan QR | `html5-qrcode` (dùng camera điện thoại trên PWA) |
| Lịch đặt phòng | Custom Gantt component tự vẽ (không dùng lib ngoài) |

**2 UI surface chung 1 app Next.js**, phân tách qua route group:

- `app/(owner)/…` — Dashboard cho chủ nhà (desktop)
- `app/cleaner/…` — PWA cho nhân viên dọn (mobile), có manifest + icon để add-to-home-screen

---

## Yêu cầu & cài đặt

**Cần sẵn:**
- **Docker Desktop** đang chạy (Supabase CLI cần Docker để spawn Postgres/Studio/PostgREST)
- **Node.js** 20+ (đã test với 22, 24)
- **npm** hoặc **pnpm**

**Chạy lần đầu:**

```bash
# 1. Cài dependencies
npm install

# 2. Copy env mẫu (keys local đã có sẵn, an toàn)
cp .env.local.example .env.local

# 3. Khởi động Supabase qua Docker (lần đầu mất 2-5 phút pull image)
npm run db:start

# 4. Chạy migration + seed
npm run db:reset

# 5. Chạy Next.js
npm run dev
```

Mở 3 tab:
- **Owner Dashboard:** http://localhost:3000
- **Cleaner App (PWA):** http://localhost:3000/cleaner/login
- **Supabase Studio (xem DB):** http://127.0.0.1:54323

---

## Tài khoản demo

Seed tạo sẵn 1 homestay "Sunshine" với 4 phòng, 5 booking mẫu và 3 tài khoản:

| Vai trò | Tên | SĐT | Đơn giá/giờ | Ngân hàng |
|---|---|---|---|---|
| Owner | Chị Lan | 0900000001 | — | — |
| Cleaner | Cô Mai | 0900000002 | 55.000đ | Vietcombank — 0123456789 |
| Cleaner | Cô Hồng | 0900000003 | 50.000đ | Techcombank — 0987654321 |

> **Owner hiện KHÔNG có màn login** — hardcode `DEMO_OWNER_ID` trong `lib/constants.ts` cho MVP.
>
> **Cleaner dùng phone-only login** (cookie httpOnly) — nhập SĐT khớp là vào, chưa có OTP thật. Sẽ thay bằng Zalo ZNS / Twilio ở production.

---

## Tính năng Owner Dashboard

### 1. Dashboard — tổng quan

Thống kê 30 ngày, Gantt lịch phòng 7 ngày tới, danh sách task đang mở, trạng thái phòng realtime.

![Owner Dashboard](docs/screenshots/owner-dashboard.png)

### 2. Quản lý phòng

CRUD phòng + QR token (dùng để cleaner scan khi check-in). Cột "Thời gian dọn ước tính" dùng để tính deadline + lương. QR token có thể click để hiện mã đầy đủ.

![Quản lý phòng](docs/screenshots/owner-rooms.png)

### 3. Booking

Danh sách booking, nút **Check-out** trên mỗi booking đang ở → trigger **BR-01** tự sinh cleaning task.

![Booking](docs/screenshots/owner-bookings.png)

### 4. Task dọn

Filter theo trạng thái (Tất cả / Chờ gán / Đã gán / Đang dọn / Chờ duyệt / Đã duyệt). Click Chi tiết để vào màn gán cleaner, mô phỏng hoàn thành, duyệt → tính lương.

![Task dọn](docs/screenshots/owner-tasks.png)

**Flow:** Chờ gán → **Auto** (BR-02) → Đã gán → cleaner check-in (BR-03) → Đang dọn → cleaner nộp → Chờ duyệt → owner **Duyệt** → Đã duyệt + tạo wage entry (BR-05).

### 5. Quản lý nhân viên

CRUD cleaner: thêm mới (tên + SĐT + đơn giá/giờ + hệ số CT/lễ + bank), sửa rate (không retroactive), **tắt/bật** để loại khỏi auto-assign.

![Quản lý nhân viên](docs/screenshots/owner-staff.png)

- Duplicate SĐT → `409 "SĐT đã đăng ký"`
- Sửa đơn giá chỉ áp dụng task duyệt **từ lúc đó trở đi**; task cũ giữ nguyên số tiền đã tính.
- Tắt (Power icon) = set `is_active=false` → BR-02 skip.

### 6. Bảng lương

Tổng hợp tất cả `wage_entries` đã duyệt nhưng **chưa đóng kỳ**, nhóm theo cleaner. Base/bonus/phạt/tổng per task.

![Bảng lương](docs/screenshots/owner-payroll.png)

---

## Tính năng Cleaner PWA

Mobile-first, pink theme, bottom nav 3 tab. Support add-to-home-screen (manifest + icon SVG).

### 1. Login bằng SĐT

Nhập SĐT → cookie httpOnly `cleaner_uid` → vào app. Nếu SĐT không khớp cleaner nào hoặc `is_active=false` → reject.

<img src="docs/screenshots/cleaner-login.png" alt="Cleaner login" width="360" />

### 2. Danh sách task hôm nay

Hiện tất cả task đang `assigned` cho cleaner đang login. Badge trạng thái, mức ưu tiên, deadline. Bấm **Bắt đầu** → vào màn scan QR.

<img src="docs/screenshots/cleaner-tasks.png" alt="Cleaner tasks" width="360" />

### 3. Check-in bằng QR + GPS (BR-03)

Camera → scan QR của phòng. Song song request GPS. Nút "Check-in & bắt đầu" chỉ enable khi:
- QR token **trùng** với token của phòng task đang làm (`wrong_qr`)
- GPS **nằm trong bán kính** geofence của property (`out_of_range`)

Có option **"Nhập mã QR thủ công"** cho trường hợp camera không hoạt động.

<img src="docs/screenshots/cleaner-scan.png" alt="Scan + GPS check-in" width="360" />

### 4. Đang dọn

Sau khi check-in thành công → timer đếm giờ, checklist 4 bước (quét, làm giường, thay khăn, kiểm tra đồ), chụp tối thiểu 1 ảnh (upload lên Supabase Storage bucket `task-photos`), chọn mức độ bẩn (light/medium/heavy) → **Hoàn tất & nộp**.

### 5. Lương tháng

Tổng lương tháng hiện tại, số task, số giờ công, đơn giá áp dụng. List từng task kèm bonus/phạt.

<img src="docs/screenshots/cleaner-earnings.png" alt="Cleaner earnings" width="360" />

### 6. Tài khoản

Xem rate đang áp dụng + tài khoản nhận lương + đăng xuất (xoá cookie).

<img src="docs/screenshots/cleaner-profile.png" alt="Cleaner profile" width="360" />

---

## Nghiệp vụ (Business rules)

| Rule | Mô tả | Vị trí code |
|---|---|---|
| **BR-01** | Booking check-out → tự sinh cleaning task với deadline = check-out + `expected_clean_minutes` | `supabase/migrations/0001_init.sql` (trigger `fn_auto_create_cleaning_task`) |
| **BR-02** | Auto-assign cleaner theo round-robin: chọn người có ít phút công hôm nay nhất, filter `is_active=true` + `role=cleaner` | `lib/business/auto-assign.ts` |
| **BR-03** | Validate check-in: QR trùng + GPS trong geofence | `lib/business/validate-checkin.ts` + `app/api/tasks/[id]/check-in/route.ts` |
| **BR-05** | Tính lương: `base_hours × rate × multiplier + bonus − penalty` | `lib/business/compute-wage.ts` |

Bonus/phạt hiện hardcode:
- `+20.000đ` nếu `dirty_level=heavy`
- `+15.000đ` nếu bắt đầu trong khung 22h–06h
- `−30.000đ/giờ` nếu complete sau deadline

Multiplier:
- Cuối tuần (T7/CN): lấy `staff_profiles.weekend_multiplier` (default 1.2)
- Ngày lễ: `holiday_multiplier` (default 1.5) — chưa có bảng holidays, cần thêm sau

**Non-retroactive rate:** sửa `hourly_rate` chỉ áp dụng task duyệt **từ thời điểm đó trở đi**. `wage_entries` của task cũ giữ `base_rate` đã snapshot.

---

## Script hữu ích

```bash
npm run dev           # Next.js dev server (Turbopack) tại :3000
npm run build         # Production build
npm run db:start      # Boot Supabase containers
npm run db:stop       # Tắt containers, giữ data
npm run db:reset      # Wipe DB + chạy lại migrations + seed (xoá sạch data)
npm run db:studio     # Mở Supabase Studio
npm run db:types      # Regen types TypeScript từ live schema → lib/supabase/types.ts

# Chụp lại screenshot cho README (cần dev server + Supabase đang chạy)
node scripts/capture-screenshots.mjs
```

**Type-check:** chưa có script riêng, chạy trực tiếp:

```bash
npx tsc --noEmit
```

---

## Cấu trúc thư mục

```
app/
  (owner)/                       # Route group Owner Dashboard (desktop)
    dashboard/ rooms/ bookings/
    tasks/ staff/ payroll/
    layout.tsx                   # Sidebar + hardcoded Chị Lan
  cleaner/                       # Cleaner PWA (mobile)
    login/                       # Public
    (app)/                       # Route group yêu cầu cookie cleaner_uid
      layout.tsx                 # Auth check + bottom nav
      tasks/                     # List + detail + scan + active
      earnings/ profile/
  api/                           # Next.js Route Handlers
    staff/ rooms/ bookings/ payroll/
    cleaner/auth/                # login, logout (cookie)
    cleaner/upload/              # Upload ảnh → Supabase Storage
    tasks/[id]/                  # approve, assign, check-in, complete, reject, simulate-complete

lib/
  business/                      # BR-02/03/05 (BR-01 là trigger SQL)
    auto-assign.ts compute-wage.ts validate-checkin.ts priority.ts
  supabase/                      # Clients (server + browser)
  utils/                         # cn, format, geo (haversine)
  cleaner-session.ts             # Cookie-based session cho Cleaner PWA
  constants.ts                   # DEMO_OWNER_ID, DEMO_PROPERTY_ID
  types.ts

components/shared/               # Button, Badge, Card, DirtyLevel...

public/
  manifest.webmanifest           # PWA manifest
  icon-192.svg icon-512.svg

supabase/
  migrations/
    0001_init.sql                # Schema + trigger BR-01
    0002_storage.sql             # Bucket task-photos + RLS
  seed.sql                       # 1 property + 4 phòng + 2 cleaner + 5 booking
  config.toml

scripts/
  capture-screenshots.mjs        # CDP script chụp screenshot cho README

docs/
  screenshots/                   # Ảnh minh hoạ từng tính năng
```

---

## Dữ liệu & reset

- Postgres chạy trong Docker container `supabase_db_mini-crm-homestay`, data persist trong Docker volume cùng tên.
- `npm run db:stop` → tắt containers nhưng **giữ data**; `npm run db:start` lại vẫn còn.
- `npm run db:reset` → **xoá sạch + chạy lại migrations + seed**.
- Truy vấn nhanh qua `psql`:
  ```bash
  docker exec -it supabase_db_mini-crm-homestay psql -U postgres
  ```
- Storage bucket `task-photos` giữ ảnh cleaner upload. Path: `tasks/{taskId}/{timestamp}-{filename}`.

---

## Luồng demo nhanh

### Luồng Owner-only (dùng simulate, không cần mobile)

1. Vào http://localhost:3000 → Dashboard
2. **Booking** → bấm **Check-out** một booking đang ở → task dọn tự sinh (BR-01)
3. **Task dọn** → bấm **Auto** → auto-assign (BR-02)
4. Click task → **Mô phỏng cleaner hoàn thành**
5. Task chuyển **Chờ duyệt** → **Duyệt & tính lương** (BR-05)
6. **Bảng lương** → xem số tiền đã tính

### Luồng E2E với Cleaner PWA (2 tab)

- **Tab Owner:** auto-assign task cho Cô Mai
- **Tab Cleaner** (http://localhost:3000/cleaner/login): login `0900000002`
  1. **Task** → bấm **Bắt đầu**
  2. Màn scan: cho phép camera + GPS, **hoặc** dùng "Nhập mã QR thủ công" (lấy QR token ở Owner → Phòng)
  3. Check-in → màn Active: timer, checklist, chụp ảnh, chọn mức bẩn → **Hoàn tất**
  4. Owner bấm **Duyệt**
  5. Cleaner vào **Lương** → thấy tiền cộng vào

---

## Roadmap sau MVP

- **OTP SMS thật** (Zalo ZNS / Twilio) thay phone-only login
- **RLS policies** đầy đủ + bỏ `DEMO_OWNER_ID` hardcode → multi-tenant
- **Push notifications** khi auto-assign (Web Push + service worker)
- **Edge Function cron** cho BR-06 (cảnh báo sót phòng) và BR-07 (chốt bảng lương cuối tháng)
- **Service worker** cache task list để cleaner dùng offline
- **Bảng holidays** config được để BR-05 apply `holiday_multiplier` đúng ngày
