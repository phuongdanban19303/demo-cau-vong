# Checkpoint: 2026-12-04 — Nâng cấp UI thông báo gợi ý và hộp thoại xác nhận đổi lộ trình

## 1. Đã hoàn thành

- Viết User Story tại `vault/06-User-Stories/ui-goi-y-va-xac-nhan-doi-lo-trinh.md` và Spec tại `vault/02-Specs/ui-goi-y-va-xac-nhan-doi-lo-trinh.md`.
- Nâng cấp `PracticeLevelPrompt` trong `src/features/demo-shell/components/AgePracticeCards.tsx` và `src/features/demo-shell/components/AgePracticeCards.module.css`:
  - Phân biệt 2 sắc thái pastel dịu mắt theo hướng gợi ý: tăng độ khó (`.toneUp` xanh ngọc–xanh trời + icon `TrendingUp` + nhãn `Tăng độ khó`) và giảm độ khó (`.toneDown` vàng kem–cam đào + icon `TrendingDown` + nhãn `Giảm độ khó`).
  - Sắp xếp lại hàng đầu gọn cân đối (icon badge + tiêu đề/mô tả + nút đóng tròn tích hợp trong flex row) và chân thẻ hiển thị lộ trình `Mức hiện tại → Mức mới` kèm nút `Xem gợi ý`.
  - Bổ sung chuyển động `framer-motion` (`MotionConfig reducedMotion="user"`): spring trượt nổi mượt mà, nhịp nhấn nhẹ hữu hạn trên icon badge & mũi tên, hiệu ứng ánh sáng lướt hữu hạn tắt khi bật `prefers-reduced-motion`.
- Nâng cấp hộp thoại xác nhận đổi lộ trình:
  - Khối so sánh trực quan `Mức hiện tại → Mức mới` với mũi tên động hữu hạn.
  - Khối phạm vi hiển thị rõ `Kể từ Tuần <currentWeek> trở đi` (truyền `currentLevel` và `currentWeek` từ `src/features/demo-shell/components/DemoShell.tsx`) kèm cam kết giữ nguyên buổi đã tập và điểm sao.
- Cập nhật test trong `src/features/demo-shell/components/AgePracticeFlow.test.tsx` cho cả 2 nhánh tăng và giảm độ khó.

## 2. Kết quả Verification

- `typecheck`: PASS (`npm run typecheck`)
- `lint`: PASS (`npm run lint`)
- `format:check` trên các file đã sửa/tạo: PASS (`npx prettier --check ...`)
- `test`: PASS (`npx vitest run --testTimeout=15000`: 65/65 file, 286/286 test pass)
- `build`: PASS (`npm run build`)

## 3. Ghi chú

- Quyết định quan trọng: Giữ `createPortal(..., document.body)` không trễ unmount để khi bấm đóng thông báo nổi, DOM phản hồi tức thì và ổn định với các kiểm thử tương tác.
