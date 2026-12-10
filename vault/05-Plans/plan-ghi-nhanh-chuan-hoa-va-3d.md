# Plan: Triển khai Ghi nhanh Chuẩn hóa (Gói 1, 2, 3) & Giao diện 3D Responsive

- **Spec**: [ghi-nhanh-chuan-hoa-va-3d.md](../02-Specs/ghi-nhanh-chuan-hoa-va-3d.md)
- **Ngày tạo**: 2026-12-10

## Các bước triển khai nguyên tử (TDD)

1. **Tài nguyên tranh 3D đồng bộ**:
   - Sinh 5 ảnh minh họa 3D Pixar/clay pastel (`1:1`, nền sáng dịu, không chữ) tại `src/assets/illustrations/checkin-3d/` qua `image-generator`.
   - Xuất `CHECKIN_3D_ILLUSTRATIONS` trong `src/assets/illustrations.ts`.
2. **Mở rộng Types & Services + Unit Tests (Red → Green)**:
   - Cập nhật `familyRecords.types.ts` với trường mới của Gói 1 (`Meal`, `Sleep`, `Urination`, `Bowel`, `Mood`) và Gói 2 (`Communication`) cùng kiểu tổng hợp `BowelSummary`, `CommunicationSummary`, `CheckInGentleInsight`.
   - Cập nhật `dailyCheckIns.ts` (`normalizeDailyCheckIns`, `summarizeBowelCheckIns`, `summarizeCommunicationCheckIns`, `computeGentleCheckInInsights`), `mealCheckIn.ts`, `checkInForms.ts`, và tạo `specialistReport.ts`.
   - Mở rộng `dailyCheckIns.test.ts` phủ toàn bộ chuẩn hóa, tổng hợp 7 ngày, gợi ý dịu và báo cáo chuyên viên.
3. **Biểu tượng trực quan & Form Gói 1 + Gói 2**:
   - Tạo `CheckInVisualIcons.tsx` (đĩa chia phần tròn 6 mức, 3 thẻ minh họa phân Bristol thân thiện, 8 biểu cảm khuôn mặt pastel theo 4 vùng Zones of Regulation).
   - Nâng cấp `MealCheckInForm.tsx`, `SleepCheckInForm.tsx`, `UrinationCheckInForm.tsx`, `MoodCheckInForm.tsx`.
   - Tạo mới `BowelCheckInForm.tsx` và `CommunicationCheckInForm.tsx`.
4. **Trực quan hóa 7 ngày & Giao diện 3D Responsive (Gói 3)**:
   - Tạo `CheckInSevenDayVisual.tsx` (biểu đồ mini 7 ngày cho từng bộ lọc + thẻ gợi ý dịu + khung xem trước & sao chép Tóm tắt 7 ngày gửi chuyên viên).
   - Cập nhật `DailyCheckInCard.tsx` và `DailyCheckInCard.module.css`:
     - 5 thẻ tranh 3D, dải nhịp hôm nay, micro-summary gần nhất trên từng thẻ.
     - Hộp thoại **Vệ sinh** với thanh chuyển tab **Đi tiểu | Đi tiêu**.
     - Hộp thoại **Giao tiếp** + bộ lọc mới trong **Xem 7 ngày**.
     - Responsive chuẩn không tràn viền (mobile 2 cột + thẻ Giao tiếp toàn chiều rộng; desktop 5 cột ngang; modal gọn gàng trên cả 2 thiết bị).
   - Cập nhật & mở rộng `DailyCheckInCard.test.tsx` và `DailyCheckInFlow.test.tsx`.
5. **Kiểm thử trình duyệt Mobile (`390×844`) & Desktop (`1280×800`)**:
   - Khởi động dev server, kiểm tra thực tế bằng `browser` subagent trên cả 2 độ phân giải: kiểm tra tranh 3D, không tràn viền (`scrollWidth <= clientWidth`), luồng ghi đủ 5 hạng mục (gồm cả tab Đi tiêu Bristol và Giao tiếp), biểu đồ 7 ngày, tóm tắt gửi chuyên viên.
6. **Xác minh toàn diện & Checkpoint**:
   - Chạy `npm run verify` và ghi checkpoint vào `vault/04-Checkpoints/2026-12-10-ghi-nhanh-chuan-hoa-va-3d.md`, cập nhật `vault/00-Index.md`.
