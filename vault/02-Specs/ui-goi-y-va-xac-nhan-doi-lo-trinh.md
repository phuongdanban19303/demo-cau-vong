# Spec: Nâng cấp UI thông báo gợi ý và hộp thoại xác nhận đổi lộ trình

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-04
- **User Story**: [ui-goi-y-va-xac-nhan-doi-lo-trinh.md](../06-User-Stories/ui-goi-y-va-xac-nhan-doi-lo-trinh.md)

## 1. Mục tiêu & Ngữ cảnh

Cải thiện thẩm mỹ, khả năng đọc nhanh, hiệu ứng chuyển động (`framer-motion` với `MotionConfig reducedMotion="user"`) và thông tin phạm vi tuần học cho `PracticeLevelPrompt` trong `src/features/demo-shell/components/AgePracticeCards.tsx` và `AgePracticeCards.module.css`.

## 2. Yêu cầu chức năng (Functional Requirements)

1. **Thông báo gợi ý điều chỉnh mức (`PracticeLevelPrompt`)**:
   - Phân biệt sắc thái pastel dịu mắt theo hướng gợi ý:
     - `up` (`Thử bài khó hơn?`): xanh ngọc/xanh trời pastel dịu + huy hiệu icon `TrendingUp` + nhãn `Tăng độ khó`.
     - `down` (`Thử bài dễ hơn?`): vàng kem/cam đào pastel dịu + huy hiệu icon `TrendingDown` + nhãn `Giảm độ khó`.
     - `limit` / `steady` / `collecting`: sắc tím-xanh nhẹ nhất quán.
   - Bố cục gọn: Icon badge (trái) + tiêu đề/mô tả (giữa) + nút đóng `×` tròn tinh tế nằm trong hàng tiêu đề (phải, không đè viền); hàng chân thẻ hiển thị tóm tắt chuyển mức (`Mức cũ → Mức mới`) và nút `Xem gợi ý` cân đối.
   - Hiệu ứng: Xuất hiện bằng spring mượt qua `framer-motion` (`MotionConfig reducedMotion="user"`), hiệu ứng nhấn nhẹ hữu hạn trên icon badge, tắt khi bật `prefers-reduced-motion`.
2. **Hộp thoại xác nhận đổi lộ trình (`Modal` trong `PracticeLevelPrompt`)**:
   - Hiển thị trực quan thẻ so sánh 2 mốc: **Mức hiện tại** (`currentLevel`) → **Mức đề xuất** (`suggestion.target`) kèm hướng tăng/giảm độ khó.
   - Hiển thị rõ khối phạm vi áp dụng: **Kể từ Tuần `N` trở đi** (các buổi sắp tới từ hôm nay trong Lịch tập và bài tập trong Góc của con áp dụng mức mới; giữ nguyên buổi đã ghi nhận, nhật ký tiến bộ và điểm sao).
   - Giữ 2 nút rõ ràng: `Giữ mức hiện tại` và `Áp dụng mức mới`.

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] `PracticeLevelPrompt` hiển thị nhãn hướng (`Tăng độ khó` / `Giảm độ khó`), thẻ chuyển mức (`Từ X → Từ Y`) và giữ nguyên `aria-label` của thông báo & nút đóng/mở.
- [ ] Khi mở hộp thoại xác nhận, hiển thị rõ mức hiện tại, mức mới và thông tin phạm vi áp dụng `kể từ Tuần <N> trở đi` cùng cam kết giữ nguyên buổi đã tập & điểm sao.
- [ ] Tất cả luồng trong `AgePracticeFlow.test.tsx` tiếp tục pass.
