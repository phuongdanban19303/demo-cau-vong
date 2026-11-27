# Checkpoint: 2026-11-27 — Hoàn tất `/build` & `/test` (UI/UX Polish)

## 1. Đã hoàn thành

- Triển khai đủ 6 hạng mục trong [plan-ui-ux-polish.md](../02-Specs/plan-ui-ux-polish.md):
  1. **Bento 3×2**: 5 thẻ vấn đề + ô thứ 6 "Hồ sơ Demo nhanh" (2 preset 1-click), chiều cao thẻ cố định.
  2. **Compact Header & Connected Stepper**: Gộp header và thanh tiến trình 4 bước gọn nhẹ, disclaimer chuyển thành pill 1 dòng.
  3. **Bảng màu Cầu Vồng Dịu mắt**: CSS variables `.domain-*` (Teal, Violet, Amber, Emerald, Indigo) đồng bộ xuyên suốt 4 bước.
  4. **Click cả thẻ & ngôn ngữ thân thiện**: Bấm toàn bộ thẻ để chọn, thay thuật ngữ chuyên môn bằng lợi ích dễ hiểu, tối đa 3 chip/thẻ.
  5. **Sticky Bottom Action Bar**: Ghim danh sách đã chọn (kèm đổi mức độ) và CTA chính ở đáy màn hình.
  6. **Bước 2–4**: Thumbnail khóa học theo màu vấn đề, Thời khóa biểu phân màu Calendar, SVG Trend Chart có gradient area fill.

## 2. Kết quả Verification (`npm run verify`)

- Chạy `npm run verify` sau chỉnh sửa cuối cùng.
