# Spec: Tính năng 1/3 — Dashboard “Tuần này của nhà mình”, Nhiệm vụ nhỏ 5 phút & Nghỉ thở 1 phút

- **Trạng thái**: Implemented
- **Ngày tạo**: 2026-12-10
- **User Story**: [dashboard-tuan-va-nhiem-vu-nho.md](../06-User-Stories/dashboard-tuan-va-nhiem-vu-nho.md)
- **Kế hoạch triển khai**: [plan-dashboard-tuan-va-nhiem-vu-nho.md](../05-Plans/plan-dashboard-tuan-va-nhiem-vu-nho.md)

---

## 1. Mục tiêu & Ngữ cảnh

Triển khai tính năng đầu tiên trong bộ 3 tính năng lấy cảm hứng từ **VioEdu Smart Hub** nhưng chuẩn hóa hoàn toàn cho **phụ huynh trẻ phổ tự kỷ (ASD)**:

- Thay vì bảng xếp hạng/đấu trường gây áp lực, Dashboard trên **Trang chủ (`HomePage`)** tập trung vào **4 chỉ số nỗ lực thật trong 7 ngày**, **3 nhiệm vụ nhỏ 5 phút** và **Góc nghỉ thở 1 phút** dành cho bố mẹ.

---

## 2. Thiết kế & Hợp đồng kỹ thuật

### 2.1. Thuật toán tổng hợp dữ liệu thật (`src/features/home/services/weeklyDashboard.ts`)

Hàm thuần `buildWeeklyParentDashboard(input)` tính toán trên cửa sổ **7 ngày gần nhất** (hôm nay + 6 ngày trước theo local date key):

1. **Chơi & tập cùng con (`practice`)**:
   - Đếm số buổi đã hoàn thành trong 7 ngày (`activityLogs`) + tiến độ lịch tuần hiện tại (`tasks` completed / scheduled).
2. **Nhịp ghi nhanh (`checkIns`)**:
   - Số ngày có ít nhất 1 ghi nhận (`0..7` ngày), tổng lượt ghi nhận 7 ngày và các chấm màu đại diện cho các hạng mục đã ghi trong hôm nay (`food`, `sleep`, `toileting`, `mood`, `communication`).
3. **Mức tự lập (`independence`)**:
   - Tổng hợp từ `activityLogs` trong 7 ngày (fallback toàn bộ log nếu tuần này chưa có log nào nhưng trước đó có): tỷ lệ % hoặc số lượt đạt mức `independent` (_Tự làm_).
4. **Giao tiếp & Sinh hoạt êm (`rhythm`)**:
   - Số lượt ghi nhận **Giao tiếp** 7 ngày + số lần đi tiêu **Bristol 3–4 (mềm chuẩn)** hoặc thời lượng ngủ trung bình giờ/ngày (ưu tiên chỉ số nào có dữ liệu thật rõ ràng).
5. **3 Nhiệm vụ nhỏ hôm nay (`missions`)**:
   - Trạng thái lưu trong `FamilyState.parentMicroMissions?: { dateKey: string; completedIds: string[] }`:
     - `checkin-today`: _“Ghi nhanh 1 sinh hoạt hôm nay”_ (`autoDone` khi hôm nay đã có `dailyCheckIns`, vẫn cho phép người dùng đánh dấu/bỏ đánh dấu thủ công).
     - `mindful-pause`: _“Đợi 5 giây cho con tự mở lời”_ (tích thủ công 1 chạm, lưu bền theo ngày).
     - `connect-play`: _“Chơi 1 buổi hoặc đọc 1 bài ngắn”_ (`autoDone` khi hôm nay có `activityLogs` hoặc `materialLastOpenedAt` ghi nhận trong ngày hôm nay).
   - Tổng hợp `completedIds` khi tải lại trang: nếu `dateKey !== todayKey`, reset danh sách thủ công về rỗng cho ngày mới (chỉ giữ `autoDone` của hôm nay).

### 2.2. Thành phần UI (`src/features/home/components/WeeklyHomeDashboard.tsx`)

- Đặt ngay dưới `DailyCheckInCard` trên `HomePage.tsx`:
  - Khi phụ huynh **chưa hoàn tất thông tin ban đầu của con (`hasCompletedProfile === false`)**: vẫn hiển thị khung Dashboard với 4 thẻ chỉ số ở trạng thái **“Chưa có dữ liệu”**, **ẩn khối Nhiệm vụ nhỏ hôm nay**, và hiển thị lời nhắc + nút _Nhập thông tin con_.
  - Khi phụ huynh **đã hoàn tất hồ sơ (`hasCompletedProfile === true`)**: hiển thị đủ 4 chỉ số dữ liệu thật 7 ngày + khối _Nhiệm vụ nhỏ hôm nay (5 phút)_.
- Bố cục **Responsive**:
  - **Mobile (`< 720px`, `390×844`)**: Lưới `2×2` cho 4 thẻ chỉ số + khối **Nhiệm vụ nhỏ hôm nay (5 phút)** xếp dọc gọn, không tràn viền ngang.
  - **Desktop (`>= 720px`, `1280×800`)**: 4 thẻ chỉ số xếp trên **1 hàng 4 cột đồng đều**, không quá 3 nút hành động/lời ngắn mỗi thẻ.
- **Nghỉ thở 1 phút**:
  - Nút ở đầu thẻ Dashboard mở khung hít thở dịu 4-4-4 (đếm nhịp nhẹ 60s + vòng sáng pastel, tắt chuyển động khi `prefers-reduced-motion: reduce`), kèm lời khích lệ sinh từ số liệu thật (`checkInDays`, `practiceSessions`, `childName`).

### 2.3. Tích hợp State (`src/features/demo-shell/`)

- Thêm `ParentMicroMissionsState` (`{ dateKey: string; completedIds: string[]; dismissedAutoIds?: string[] }`) vào `FamilyState` và chuẩn hóa an toàn trong `familyStateStorage.ts` (không làm hỏng dữ liệu `localStorage` cũ).

---

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [x] **AC-1 (Pure calculation từ dữ liệu thật)**: `buildWeeklyParentDashboard` tính đúng số buổi 7 ngày, số ngày ghi nhanh `0..7`, tỷ lệ tự làm `independent`, nhịp giao tiếp/sinh hoạt và tự động nhận diện nhiệm vụ hoàn thành hôm nay; xử lý an toàn trường hợp trống dữ liệu.
- [x] **AC-2 (Lưu bền vững theo ngày & cách ly tài khoản)**: Tích/bỏ tích nhiệm vụ nhỏ lưu vào `FamilyState`, giữ nguyên sau reload trong cùng ngày, tự làm mới khi sang ngày mới (`dateKey`), và cách ly theo workspace từng tài khoản demo.
- [x] **AC-3 (Nghỉ thở 1 phút & Giảm tải giác quan)**: Bấm **Nghỉ thở 1 phút** mở khung thở 4-4-4 kèm lời khen có dữ liệu thật, đóng được ngay và hỗ trợ `prefers-reduced-motion`.
- [x] **AC-4 (Responsive & Điều hướng)**: Trên `390×844` hiển thị `2×2`, trên `1280×800` hiển thị `4 cột` 1 hàng; bấm thẻ Lịch/Tiến bộ điều hướng đúng sang `Lịch tập` hoặc `Tiến bộ`; 0 tràn viền ngang, 0 lỗi console, `npm run verify` PASS.
