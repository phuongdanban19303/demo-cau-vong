# Checkpoint: 2026-12-09 — Tối ưu trải nghiệm cuộn ngang Bảng tuần

## 1. Đã hoàn thành

- **Cập nhật Story & Spec**:
  - Cập nhật `US-01` trong `vault/06-User-Stories/tach-lich-hoc-bo-me-va-lich-tap-con.md` và hoàn tất tiêu chí tại `vault/02-Specs/tach-lich-hoc-bo-me-va-lich-tap-con.md`.
- **Giải quyết nguyên nhân kẹt vuốt ngang & tách tay nắm kéo-thả**:
  - Trước đây `.roadmap-matrix-card__drag-area` đặt `touch-action: none` phủ gần hết thẻ bài và kích hoạt kéo-thả ngay khi `pointermove > 5px`, làm cảm ứng không thể vuốt ngang qua thẻ.
  - Đã chuyển `.roadmap-matrix-card__drag-area` về `touch-action: pan-x pan-y` và bỏ qua `pointerdown` khi `e.pointerType === 'touch'`; đồng thời tách nút tay nắm kéo chuyên dụng `.roadmap-matrix-card__grip-btn` (`⋮⋮`, `touch-action: none`) để người dùng cảm ứng vẫn kéo đổi thứ/buổi chủ động mà không cản vuốt ngang (chuột vẫn kéo được cả từ thẻ và từ tay nắm).
- **Thanh nhảy ngày dùng chung & kéo trực tiếp trên bảng (`WeekMatrixNavBar` + `useMatrixScrollControls`)**:
  - Tách hook `src/features/roadmap/hooks/useMatrixScrollControls.ts` (giải quyết sạch cảnh báo `react-refresh/only-export-components`) và component `src/features/roadmap/components/WeekMatrixNavBar.tsx` dùng chung cho cả `RoadmapView.tsx` (Góc bố mẹ — **Lịch học**) và `ChildPracticeSchedule.tsx` (Góc của con — **Lịch tập**):
    - Giữ dải nút gọn **`T2..CN`** (đánh dấu hôm nay và chấm ngày có bài) để nhảy thẳng tới từng cột thứ, loại bỏ 2 nút mũi tên `<` `>` và thanh trượt `Kéo xem nhanh` theo phản hồi tinh giản của người dùng.
    - **Kéo tay/chuột trực tiếp trên bảng (`mouse drag-to-pan`)** tại ô trống/cột không phải nút (`cursor: grab` → `grabbing`), vuốt ngang mượt ở mọi điểm trên cảm ứng (`touch-action: pan-x pan-y`), hỗ trợ **`Shift + cuộn chuột`** (`{ passive: false }`), dải bóng mờ cạnh trái/phải `.roadmap-matrix-shell`, mở rộng breakpoint đủ 7 cột từ `>= 900px`, và tăng độ dày thanh cuộn đáy lên `12px`.
- **Kiểm thử TDD & Kiểm tra trình duyệt (`390×844`, `760×820`, `1280×800`)**:
  - Cập nhật test trong `src/features/roadmap/components/RoadmapView.test.tsx`: xác nhận dải `Cuộn ngang bảng tuần` gọn chỉ có `T2..CN` (không render nút mũi tên `<` `>` hay thanh kéo range), tách chạm vuốt cảm ứng vs tay nắm `⋮⋮`, và kéo chuột trái (`mousedown → mousemove → mouseup`) trên ô trống.
  - Xác nhận trực tiếp trên di động (`390×844`) và máy tính (`760×820` cửa sổ hẹp hỗ trợ kéo chuột `cursor: grab` trên bảng; `1280×800` hiển thị đủ cả 7 cột `T2..CN`), `0` lỗi JS console ứng dụng.

## 2. Kết quả Verification

- `npm run typecheck`: PASS
- `npm run lint`: PASS (`0` errors; `2` warnings có sẵn tại `output/pdf/ca-16/v5/remotion/src/PropsAndIcons.tsx`)
- `npm run format:check`: PASS
- `npx vitest run --maxWorkers=2`: PASS (`73` file test, `385` tests)
- `npm run build`: PASS (`dist/index.html`)
