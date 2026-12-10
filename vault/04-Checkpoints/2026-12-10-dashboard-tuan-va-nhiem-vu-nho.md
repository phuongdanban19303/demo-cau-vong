# Checkpoint: Tính năng 1/3 — Dashboard “Tuần này của nhà mình”, Nhiệm vụ nhỏ 5 phút & Nghỉ thở 1 phút

- **Ngày**: 2026-12-10
- **Tài liệu liên quan**:
  - User Story: `vault/06-User-Stories/dashboard-tuan-va-nhiem-vu-nho.md`
  - Spec: `vault/02-Specs/dashboard-tuan-va-nhiem-vu-nho.md`
  - Plan: `vault/05-Plans/plan-dashboard-tuan-va-nhiem-vu-nho.md`

---

## 1. Những gì đã hoàn thành

- **Service tổng hợp dữ liệu thật (`src/features/home/services/weeklyDashboard.ts`)**:
  - Tính toán trực tiếp trên cửa sổ 7 ngày gần nhất từ `activityLogs`, `tasks`, `dailyCheckIns`, `materialLastOpenedAt` và `parentMicroMissions` trong `FamilyState`.
  - Hỗ trợ `toggleMicroMissionState` bền vững theo `dateKey` (`YYYY-MM-DD`), tự động làm mới khi qua ngày mới và cho phép bật/tắt cả mục tự động nhận diện.
- **Giao diện Dashboard Responsive (`src/features/home/components/WeeklyHomeDashboard.tsx` + `.module.css`)**:
  - Hiển thị ngay dưới **Ghi nhanh hôm nay** trên `HomePage.tsx` (kết nối đầy đủ trong `DemoShell.tsx`): khi chưa hoàn tất thông tin ban đầu (`hasCompletedProfile === false`) vẫn hiển thị Dashboard ở trạng thái **“Chưa có dữ liệu”**, ẩn **Nhiệm vụ nhỏ hôm nay** và có nút _Nhập thông tin con_; khi đã hoàn tất hồ sơ mới hiển thị đủ số liệu thật & 3 nhiệm vụ hôm nay.
  - **4 thẻ chỉ số thực**: _Chơi & tập cùng con_, _Nhịp ghi nhanh_ (kèm 5 chấm màu hôm nay), _Mức tự lập (Tự làm)_ và _Giao tiếp & nếp êm_ — xếp lưới `2×2` trên Mobile (`390×844`) và **1 hàng 4 cột** trên Desktop (`1280×800`), bấm để điều hướng tới _Lịch tập_, _Tiến bộ_ hoặc cuộn tới _Ghi nhanh_.
  - **Nhiệm vụ nhỏ hôm nay (5 phút)**: 3 mục nhẹ nhàng, không phạt streak, hiện thẻ chúc mừng pastel khi đạt `3/3`.
  - **Góc Nghỉ thở 1 phút**: Nhịp thở 4-4-4 êm dịu (hỗ trợ `prefers-reduced-motion`) kèm câu động viên chèn đúng số liệu tuần thực tế của gia đình.

---

## 2. Kết quả kiểm thử

- **TDD Unit & Integration Tests**:
  - `src/features/home/services/weeklyDashboard.test.ts` (3/3 pass)
  - `src/features/home/components/WeeklyHomeDashboard.test.tsx` (1/1 pass)
  - `src/features/demo-shell/components/WeeklyDashboardFlow.test.tsx` (1/1 pass — kiểm chứng dữ liệu thật, lưu qua reload và Góc nghỉ thở 1 phút)
- **Kiểm thử trình duyệt thực (Mobile `390×844` & Desktop `1280×800`)**:
  - Xác nhận bố cục `2×2` (Mobile) và `1×4` (Desktop) sắc nét, 0 tràn ngang, 0 lỗi JS console; tương tác đánh dấu `1/3` → `2/3` và mở/đóng **Góc nghỉ thở 1 phút** mượt mà.
- **Verification Harness**: `npm run verify` PASS (`typecheck`, `lint`, `format:check`, `test` toàn dự án và `build`).
