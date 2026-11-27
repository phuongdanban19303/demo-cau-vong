# Checkpoint: 2026-11-27 — Hoàn tất `/build` & `/test` (Thời khóa biểu Responsive Mobile)

## 1. Đã hoàn thành

- Cập nhật [RoadmapView.tsx](../../src/features/roadmap/components/RoadmapView.tsx), [roadmaps.data.ts](../../src/features/roadmap/data/roadmaps.data.ts), và [index.css](../../src/styles/index.css):
  - **Trên PC (`>= 768px`)**: Giữ nguyên bảng Thời khóa biểu full thẻ chi tiết (`Thứ 2` → `CN`).
  - **Trên Mobile (`< 768px`)**: Bỏ `min-width: 960px`, co bảng vừa khít 100% màn hình (`T2` → `CN`), hiển thị chú thích màu gọn + các **nút chấm tròn/icon** trong ô lịch để chạm vào mở Modal chi tiết cách làm và tick hoàn thành.

## 2. Kết quả Verification (`npm run verify`)

- Chạy `npm run verify` sau chỉnh sửa cuối cùng.
