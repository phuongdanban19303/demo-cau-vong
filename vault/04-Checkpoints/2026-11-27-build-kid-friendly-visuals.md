# Checkpoint: 2026-11-27 — Hoàn tất `/build` & `/test` (Giao diện Thân thiện Trẻ em & Menu Đáy Mobile)

## 1. Đã hoàn thành

- Triển khai theo [plan-kid-friendly-visuals.md](../02-Specs/plan-kid-friendly-visuals.md):
  - Sinh và tích hợp **7 tranh minh họa sách tranh pastel** (`src/assets/illustrations/` + `src/assets/illustrations.ts`): Linh vật Bạn Cầu Vồng, 5 tranh nhóm vấn đề, và banner chúc mừng tiến bộ.
  - Tạo [PlayfulSticker.tsx](../../src/components/ui/PlayfulSticker.tsx): SVG sticker Mặt trời/Mây/Trăng cho Thời khóa biểu, Ngôi sao cười, Cầu vồng và biểu cảm PECS cho thẻ trực quan trẻ em.
  - Thay Stepper 2×2 ở trên đầu bằng **Header gọn 1 hàng** + **Bottom Navigation Menu cố định dưới đáy** kiểu app điện thoại (`Vấn đề` • `Học liệu` • `Lịch tập` • `Tiến bộ`) trong [DemoShell.tsx](../../src/features/demo-shell/components/DemoShell.tsx).
  - Nhúng font bo tròn `Nunito` trong [index.html](../../index.html) và tinh chỉnh nền kem pastel dịu mắt, bo góc mềm & nút xúc giác trong [index.css](../../src/styles/index.css).

## 2. Kết quả Verification (`npm run verify`)

- Chạy `npm run verify` sau chỉnh sửa cuối cùng.
