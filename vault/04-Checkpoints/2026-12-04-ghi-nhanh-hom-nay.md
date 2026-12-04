# Checkpoint — 2026-12-04 — Ghi nhanh hôm nay

## Spec

- Chốt bốn mục, lưu tùy chọn và xem bảy ngày theo lịch địa phương trên Trang chủ bố mẹ.
- `npm run verify` đạt cả năm bước, gồm 304 test và production build.

## Plan

- Chia phần giao diện, dữ liệu và tích hợp App thành các bước kiểm thử độc lập.
- `npm run verify` đạt cả năm bước, gồm 304 test và production build.

## Build và Test

- Trang chủ bố mẹ có bảng ghi ăn uống, giấc ngủ, đi tiêu và tâm trạng, cùng lịch sử bảy ngày. Dữ liệu được lưu trong workspace hiện tại bằng giao dịch đã có.
- Đã kiểm tra lỗi ghi của trình duyệt, thử lại cùng bản ghi, tải lại App, ranh giới bảy ngày, hồ sơ cũ, tách dữ liệu giữa tài khoản và reset.
- `npm run verify` đạt typecheck, lint, format, 311 test và production build.
- Phiên trình duyệt không khả dụng nên kiểm tra trực quan trên điện thoại còn mở. Thay đổi nằm trong workspace.

## UI/UX & Icon 3D Upgrade (2026-12-04)

- Thêm 5 icon 3D Zdog (`checkin-food`, `checkin-sleep`, `checkin-bowel`, `checkin-mood`, `checkin-history`) trong `src/components/ui/ZdogIcon3D.tsx` và chỉnh đúng hướng chóp giọt nước 3D cho `checkin-bowel`.
- Thiết kế lại thẻ `Ghi nhanh hôm nay`, bottom sheet ghi nhận và lịch sử 7 ngày trong `DailyCheckInCard`:
  - Thẻ nổi 3D pastel, animation spring (`MotionConfig reducedMotion="user"`), bộ đếm ký tự ghi chú `0/160`, thông báo `Đã lưu ghi nhận.` tự ẩn sau `3s`.
  - Bảng `Ghi nhận 7 ngày` tinh gọn theo accordion từng ngày (mở sẵn ngày gần nhất, thu gọn các ngày cũ hơn, tối đa 5 mục/ngày kèm nút `Xem thêm`), thanh lọc sticky và nút `Mở tất cả` / `Thu gọn ngày`.
- Chạy `npm run verify` đạt `typecheck`, `lint`, `format:check`, `69` file test (`315` tests) và `build`.

## UI/UX & Icon 3D Upgrade (2026-12-04)

- Thêm 5 icon 3D Zdog (`checkin-food`, `checkin-sleep`, `checkin-bowel`, `checkin-mood`, `checkin-history`) trong `src/components/ui/ZdogIcon3D.tsx`.
- Thiết kế lại thẻ `Ghi nhanh hôm nay`, bottom sheet ghi nhận và lịch sử 7 ngày trong `DailyCheckInCard` (thẻ nổi 3D pastel, animation spring với `MotionConfig reducedMotion="user"`, bộ đếm ký tự ghi chú `0/160`, tiêu đề ngày tương đối `Hôm nay` / `Hôm qua`, và lọc theo mục trong 7 ngày).
- `npm run verify` đạt `typecheck`, `lint`, `format:check`, `69` file test (`313` tests) và `build`. Kiểm tra trực quan trên Chrome chưa chạy được do thiếu `DevToolsActivePort`.
