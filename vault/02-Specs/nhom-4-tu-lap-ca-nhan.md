# Spec: Nhóm 4 — Tự lập cá nhân (Bài "Cất giày khi về nhà")

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-11-27
- **Kế hoạch tham chiếu**: [plan-5-nhom-hoat-dong.md](./plan-5-nhom-hoat-dong.md)

## 1. Mục tiêu & Ngữ cảnh

Triển khai nhóm hoạt động thứ tư **“Tự lập cá nhân”** với bài **“Cất giày khi về nhà”**, tận dụng mẫu lịch trình trực quan từng bước (`RealWorldGuideChildStage`) và luồng **Bắt đầu cùng con**, **Con muốn nghỉ**, **Lưu kết quả** đã xây ở các nhóm trước.

## 2. Yêu cầu chức năng (Functional Requirements)

- [x] Mở khóa nhóm **Tự lập cá nhân** trên trang **Kỹ năng** (trạng thái **Sẵn sàng**, bài đầu tiên **“Cất giày khi về nhà”**, nút **“Bắt đầu cùng con”**).
- [x] Bộ ba ảnh cùng một đôi giày và cùng góc cửa ra vào + chiếc kệ thấp, rõ hành động ngay cả khi chưa đọc được chữ:
  1. **Tháo giày** (`shoes-step-1-takeoff.svg`)
  2. **Xếp thành đôi** (`shoes-step-2-pair.svg`)
  3. **Đặt lên kệ** (`shoes-step-3-rack.svg`)
     Kèm ảnh màn hình cuối hiển thị đôi giày đã nằm ngay ngắn trên kệ (`shoes-done-neat.svg`).
- [x] Màn hình trẻ hiển thị mỗi lần một ảnh lớn cho từng bước (**Tháo giày** → **Xếp thành đôi** → **Đặt lên kệ**), có nút **Xem lại**, **Sang bước kế tiếp** và **Con muốn nghỉ**. Khi tới màn hình cuối, hiển thị đôi giày nằm ngay ngắn trên kệ.
- [x] Bấm qua ảnh hướng dẫn **không tự đánh dấu** con đã hoàn thành bước đó; tất cả bước mặc định ở trạng thái **Chưa thực hiện** cho tới khi phụ huynh chủ động xác nhận.
- [x] Màn hình phụ huynh cho ghi mức hỗ trợ riêng theo từng bước (`Tháo giày`, `Xếp thành đôi`, `Đặt lên kệ`) với 3 mức chung (`Con tự làm`, `Có gợi ý`, `Chưa thực hiện`) và cho phép kết thúc sớm để lưu phần con đã làm.
- [x] Trang **Tiến bộ** hiển thị đúng ba trạng thái tương ứng của từng bước sau khi lưu và tải lại trang.

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **Given** mở bài **“Cất giày khi về nhà”**, **When** xem lần lượt qua 3 ảnh (**Tháo giày**, **Xếp thành đôi**, **Đặt lên kệ**) rồi tới màn hình cuối, **Then** mỗi lần chỉ hiện 1 ảnh lớn, màn hình cuối hiện đôi giày ngay ngắn trên kệ, và các bước trong phần ghi nhận phụ huynh vẫn mặc định là **Chưa thực hiện** (không tự đánh dấu xong khi bấm qua ảnh).
- [ ] **Given** trẻ thực hiện tới bước 2 rồi nghỉ trước bước **Đặt lên kệ**, **When** phụ huynh vào màn hình ghi nhận chọn `Tháo giày = Con tự làm`, `Xếp thành đôi = Có gợi ý`, giữ `Đặt lên kệ = Chưa thực hiện` và bấm **Lưu kết quả**, **Then** bản ghi lưu đầy đủ 3 trạng thái riêng biệt.
- [ ] **Given** đã lưu bản ghi hỗn hợp 3 bước ở trên, **When** tải lại trang và mở **Tiến bộ**, **Then** thấy đúng bài **“Cất giày khi về nhà”** cùng 3 trạng thái tương ứng cho từng bước (`Tháo giày: Con tự làm`, `Xếp thành đôi: Có gợi ý`, `Đặt lên kệ: Chưa thực hiện`).

## 4. Thiết kế kỹ thuật & Ranh giới

- Tài sản SVG: `src/assets/cards/shoes-step-1-takeoff.svg`, `shoes-step-2-pair.svg`, `shoes-step-3-rack.svg`, `shoes-done-neat.svg`, xuất qua `src/assets/illustrations.ts`.
- Mở rộng `RealWorldGuideChildStage.tsx`, `ActivitySession.tsx`, `activities.data.ts`, `activity.types.ts` và `ProgressView.tsx`.
