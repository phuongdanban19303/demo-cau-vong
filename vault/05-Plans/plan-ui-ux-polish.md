# Plan: Cải thiện Giao diện & Trải nghiệm Người dùng (UI/UX Polish)

- **Trạng thái**: Implemented
- **Ngày lập**: 2026-11-27
- **Spec liên quan**: [asd-companion-demo-flow.md](../02-Specs/asd-companion-demo-flow.md)
- **Tuân thủ**: `AGENTS.md` (TDD Red → Green → Refactor, Feature Isolation, No-Duplicate, Checkpoint)

---

## 1. Mục tiêu Cải thiện (6 Hạng mục)

1. **Bố cục 3×2 Bento Grid cân đối & Không giật chiều cao (Bước 1)**:
   - Chuyển lưới chọn vấn đề từ 2 cột (5 thẻ bị dư 1 ô trống) sang **3 cột × 2 hàng (6 ô vừa khít)**:
     - 5 ô đầu: 5 nhóm vấn đề.
     - Ô thứ 6: **"Hồ sơ Demo nhanh"** (2 preset 1-click: _"Bé 2–3 tuổi: Chậm nói & kén ăn"_ và _"Bé 4–5 tuổi: Nhạy âm thanh & Meltdown"_) giúp demo cực nhanh.
   - Giữ chiều cao thẻ ổn định, không bung thêm hàng nút làm lệch layout khi tick chọn.
2. **Thu gọn Phần đầu trang (Compact Header + Connected Stepper)**:
   - Gộp Topbar và Stepper thành khối đầu trang thanh mảnh với thanh tiến trình ngang 4 bước nối liền, giảm ~35% diện tích chiếm chỗ phía trên.
   - Chuyển Disclaimer y khoa thành 1 dòng ghi chú gọn có icon thay vì banner xanh lớn.
3. **Bảng màu "Cầu Vồng Dịu mắt" (Sensory-Safe Domain Colors)**:
   - Cấp mã màu riêng (accent + nền pastel dịu) cho từng nhóm vấn đề đồng bộ xuyên suốt Bước 1 → Bước 2 → Bước 3 → Bước 4:
     - `communication`: Teal (`#0d9488`)
     - `repetitive`: Violet (`#7c3aed`)
     - `sensory`: Amber (`#d97706`)
     - `feeding-gi`: Emerald (`#16a34a`)
     - `emotion-sleep`: Indigo (`#4f46e5`)
4. **Thân thiện Phụ huynh & Bấm chọn cả thẻ (Bước 1)**:
   - Cho phép **click toàn bộ thẻ** để chọn/bỏ chọn (với dấu tick nổi bật ở góc phải).
   - Thay phụ đề thuật ngữ (`NDBIs / ESDM`, `TEACCH`...) ở Bước 1 bằng **lợi ích đời thường dễ hiểu**; thuật ngữ chuyên môn chuyển sang tag bên Bước 2.
   - Giới hạn 3 chip triệu chứng ngắn gọn nhất trên mỗi thẻ.
5. **Sticky Bottom Action Bar (Bước 1)**:
   - Thanh hành động ghim dưới đáy hiển thị danh sách vấn đề đã chọn (dạng badge màu), chỉnh nhanh mức độ ưu tiên, và nút CTA chính nổi bật luôn trong tầm tay.
6. **Đồng bộ nâng cấp Bước 2, 3, 4**:
   - **Bước 2**: Thẻ học liệu có **dải thumbnail gradient + icon lớn** theo màu từng vấn đề (giống thư viện khóa học hiện đại).
   - **Bước 3**: Ô nhiệm vụ trong Thời khóa biểu áp dụng **mã màu theo nhóm vấn đề** giống lịch Google Calendar / Notion.
   - **Bước 4**: Biểu đồ Xu hướng SVG thêm **vùng tô gradient dịu (`<linearGradient>`)** dưới đường tăng trưởng và badge chênh lệch nổi bật trên header card.

---

## 2. Danh sách File dự kiến thay đổi

| File                                                          | Mục đích                                                                                                                            |
| :------------------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------- |
| `src/styles/index.css`                                        | Token màu 5 nhóm vấn đề, layout Compact Header/Stepper, Bento 3×2, Sticky Bottom Bar, Thumbnail thẻ học liệu, Color-coded Timetable |
| `src/components/ui/CategoryIcon.tsx`                          | Hỗ trợ wrapper màu theo domain nếu cần (hoặc class `domain-badge--${id}`)                                                           |
| `src/features/assessment/data/problems.data.ts`               | Thêm `parentBenefit` thân thiện, rút gọn 3 triệu chứng súc tích, bổ sung `DEMO_PRESETS`                                             |
| `src/features/assessment/components/ProblemSelector.tsx`      | Layout Bento 3×2, bấm chọn toàn thẻ, thẻ thứ 6 Demo Presets, Sticky Bottom Bar                                                      |
| `src/features/assessment/index.ts`                            | Export `DEMO_PRESETS` & `onApplyPreset` nếu cần                                                                                     |
| `src/features/solutions/components/SolutionsView.tsx`         | Thêm thumbnail banner màu theo vấn đề trên card học liệu                                                                            |
| `src/features/roadmap/components/RoadmapView.tsx`             | Gắn class màu `domain-tint--${task.problemId}` lên từng thẻ thời khóa biểu                                                          |
| `src/features/progress/components/ProgressTrendChart.tsx`     | Thêm `<linearGradient>` area fill dưới đường tương tác                                                                              |
| `src/features/demo-shell/components/DemoShell.tsx`            | Header + Connected Stepper gọn nhẹ, xử lý `onApplyPreset`                                                                           |
| `src/features/assessment/components/ProblemSelector.test.tsx` | Test TDD cho click toàn thẻ, 1-click Demo Preset, Sticky Bottom Bar                                                                 |
| `src/App.test.tsx`                                            | Cập nhật test luồng tổng thể khớp CTA/UI mới                                                                                        |

---

## 3. Thứ tự TDD (Red → Green → Refactor)

1. **Pha Red**: Cập nhật `ProblemSelector.test.tsx` và `App.test.tsx`:
   - Test click trực tiếp vào thẻ nhóm vấn đề (không cần bấm nút nhỏ `+ Chọn`) sẽ chọn/bỏ chọn vấn đề.
   - Test bấm nút preset mẫu trong ô thứ 6 (`Hồ sơ Demo nhanh`) tự động chọn đúng combo vấn đề.
   - Chạy `npm run test` xác nhận test mới **FAIL (Red)**.
2. **Pha Green**: Triển khai CSS tokens, Compact Header/Stepper, Bento 3×2, Sticky Bar, Course Thumbnails, Color-coded Timetable và Gradient SVG Chart.
3. **Pha Refactor & `/test`**:
   - Kiểm tra không lặp CSS/JSX giữa 5 nhóm màu (dùng CSS custom properties `--domain-color`, `--domain-bg` theo class `.domain-${id}`).
   - Chạy `npm run format && npm run verify` đến khi exit code 0.
