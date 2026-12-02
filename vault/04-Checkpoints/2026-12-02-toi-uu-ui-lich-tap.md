# Checkpoint: 2026-12-02 — Tối ưu UI trang Lịch tập

## 1. Đã hoàn thành

- Tạo đặc tả [toi-uu-ui-lich-tap.md](../02-Specs/toi-uu-ui-lich-tap.md).
- Chuẩn hóa và rút gọn [RoadmapView.tsx](../../src/features/roadmap/components/RoadmapView.tsx) & [index.css](../../src/styles/index.css):
  - **Không tụt/rớt dòng**: Khung giờ thuận tiện (`Buổi Sáng | Buổi Chiều | Buổi Tối`), Gói lộ trình (`1 tuần | 1 tháng | 2 tháng`), Nhịp độ (`Còn khó khăn | Bình thường | Hợp tác tốt`) dùng lưới 3 cột đều `.roadmap-3col-grid`; Tuần và Chú thích màu cuộn ngang 1 hàng; Chọn ngày (`T2`–`CN`) dùng lưới 7 cột `.roadmap-day-strip` trên 1 hàng; hai dropdown Ngày & Buổi dùng lưới 2 cột `.roadmap-2col-grid` không bị cắt chữ.
  - **Rút gọn chiều dài**: Thẻ Hồ sơ chỉ giữ thông tin chính + khung giờ + nút thao tác gọn, thu gọn Mục tiêu ưu tiên / Theo dõi thêm (dạng dòng gọn) / Sở thích (`ImeInput`) / Đánh giá lại sau nút `Mục tiêu & sở thích`; thu gọn `Nếp sinh hoạt lặp đều mỗi ngày (TEACCH)` sau nút `Xem 3 nếp`; thu gọn khung giờ trống thành 1 hàng `.roadmap-empty-slot-card`.
- Cập nhật [DemoShell.tsx](../../src/features/demo-shell/components/DemoShell.tsx): chuyển `NowNextParentManager` (**Chuyển hoạt động: Bây giờ → Tiếp theo**) sang Modal mở từ nút trong Lịch tập, không dàn trải ở cuối trang.
- Cập nhật test TDD trong [RoadmapView.test.tsx](../../src/features/roadmap/components/RoadmapView.test.tsx) và [App.test.tsx](../../src/App.test.tsx).

## 2. Kết quả Verification

- `npm run typecheck`: PASS (`exit 0`)
- `npm run lint`: PASS (`exit 0`)
- Prettier (`RoadmapView.tsx`, `RoadmapView.test.tsx`, `DemoShell.tsx`, `App.test.tsx`, `index.css`, `toi-uu-ui-lich-tap.md`): PASS (`exit 0`)
- `npx vitest run src/features/roadmap/components/RoadmapView.test.tsx src/features/now-next/nowNext.test.tsx src/features/demo-shell/components/FamilySchedule.test.tsx src/App.test.tsx`: **4/4 file PASS (38/38 tests)**
- `npm run build` (`tsc -b && vite build`): PASS (`exit 0`)
