# Checkpoint: 2026-12-04 — Dụng cụ học tập handmade dạng sách lật trang

## 1. Đã hoàn thành

- Viết User Story tại `vault/06-User-Stories/dung-cu-hoc-tap-handmade.md` và Spec tại `vault/02-Specs/dung-cu-hoc-tap-handmade.md`.
- Sinh và tối ưu bộ 6 ảnh thực tế đại diện (`.webp`, `50–72 KB`/ảnh) tại `src/assets/craft-tools/` cho bìa sách và 5 món đồ thủ công (mỗi món dùng đồng nhất 1 ảnh đại diện rõ ràng tránh rối mắt, kèm 3 bước hướng dẫn chi tiết):
  1. Đồng hồ sinh hoạt bằng đĩa giấy (`clock-morning-noon-night.webp`)
  2. Thẻ tranh giao tiếp sinh hoạt (`pecs-step-2.webp`)
  3. Bảng ghép nắp chai màu sắc (`caps-step-3.webp`)
  4. Chai cảm giác lấp lánh (`sensory-step-2.webp`)
  5. Thanh kẹp gỗ lịch trình “Trước – Sau” (`schedule-step-1.webp`)
- Tạo `src/features/home/data/handmadeToolsBook.data.ts`, `src/features/home/components/CraftToolsFlipBookDialog.tsx` và `src/features/home/components/CraftToolsFlipBookDialog.module.css` với giao diện cuốn sách lật trang cùng chuyển động hover góc giấy (`0.56s`) và lật lá sách (`0.85s`) chậm rãi, mượt mà (hỗ trợ `MotionConfig reducedMotion="user"` và `prefers-reduced-motion`).
- Thêm nút **Dụng cụ học tập** cạnh `Mở Góc Học Tập` / `Xem lịch học` trong `src/features/home/components/HomePage.tsx` và `src/features/home/components/HomePage.module.css`.
- Bổ sung test trong `src/features/home/components/HomePage.test.tsx`.

## 2. Kết quả Verification

- `npx prettier --check` trên các file đã tạo/sửa: PASS
- `typecheck`: PASS (`npm run typecheck`)
- `lint`: PASS (`npm run lint`)
- `test`: PASS (`npx vitest run --testTimeout=15000`: 65/65 file, 292/292 test pass)
- `build`: PASS (`npm run build`)

## 3. Ghi chú

- Quyết định quan trọng: Lưu toàn bộ ảnh bước làm thực tế dưới dạng `.webp` kích thước 720×540 để giữ tốc độ tải nhanh trong bundle (`34–72 KB`/ảnh) và tách riêng dữ liệu sách handmade khỏi `autismGuideBook.data.ts`.
