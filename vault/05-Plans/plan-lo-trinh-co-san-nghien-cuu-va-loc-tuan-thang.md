# Plan: Kho Video Nghiên cứu Đầy đủ, Khung giờ Rảnh Cụ thể, Lộ trình Có sẵn & Bộ lọc Tuần/Tháng

- **Trạng thái**: Implemented
- **Ngày lập**: 2026-12-02
- **Spec liên quan**: [lo-trinh-co-san-nghien-cuu-va-loc-tuan-thang.md](../02-Specs/lo-trinh-co-san-nghien-cuu-va-loc-tuan-thang.md)
- **Tuân thủ**: `AGENTS.md` (TDD Red → Green → Refactor, Feature Isolation, No-Placeholder, Checkpoint)

---

## 1. Mục tiêu thay đổi

Cập nhật toàn bộ luồng từ nghiên cứu -> học liệu -> thiết lập khung giờ -> chọn lộ trình có sẵn -> lọc lịch tập tuần/tháng -> chỉnh giờ/xóa -> thống kê tiến bộ theo tuần/tháng, đồng thời dọn sạch các assertion cũ còn sót để toàn bộ test suite & `npm run verify` đạt chuẩn xanh 100%.

## 2. Danh sách File dự kiến thay đổi

| File                                                                                                                             | Mục đích                                                                                                                                 |
| :------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------- |
| `src/types/care.ts`, `src/components/ui/CategoryIcon.tsx`, `src/components/ui/PlayfulSticker.tsx`, `src/assets/illustrations.ts` | Thêm `loud-force`, `self-injury`, `noon`, `SlotTimeWindow`, ảnh 2D mới                                                                   |
| `src/features/assessment/data/problems.data.ts`, `recommendations.data.ts`, `assessmentQuestions.data.ts`                        | Bổ sung đủ 7 miền & biểu hiện từ `docs/nghiên cứu.docx`                                                                                  |
| `src/features/solutions/data/solutions.data.ts`, `DemoVideoStage.tsx`, `SolutionsView.test.tsx`                                  | Mở rộng lên 22 video + 44 câu test + cảnh SVG cho miền mới                                                                               |
| `src/features/roadmap/types/roadmap.types.ts`, `data/presetRoadmaps.data.ts`, `data/roadmaps.data.ts`                            | Định nghĩa `PRESET_ROADMAPS` 4 tuần và gán `timeWindow` theo khung giờ rảnh                                                              |
| `src/features/roadmap/components/TrainingSetupWizard.tsx`, `RoadmapView.tsx`                                                     | Wizard 3 bước (Vấn đề → Giờ rảnh chi tiết → Chọn lộ trình có sẵn), bỏ `Tùy chỉnh & thêm lịch`, thêm lọc Tuần/Tháng + `Chỉnh giờ` + `Xóa` |
| `src/features/progress/components/ProgressView.tsx`, `ProgressView.test.tsx`                                                     | Thêm lọc `Tất cả / Tuần này / Tháng này`, hiển thị `summaryText` & `stepSummaries`                                                       |
| `src/features/demo-shell/types/familyState.types.ts`, `services/familyStateStorage.ts`, `components/DemoShell.tsx`               | Lưu `slotTimeWindows` & `selectedPresetId`, nối luồng preset                                                                             |
| `src/styles/index.css`                                                                                                           | CSS cho chọn giờ `time`, thẻ chọn lộ trình có sẵn, thanh lọc tuần/tháng (mobile 375px)                                                   |
| `src/features/**/**.test.ts(x)`, `src/App.test.tsx`                                                                              | Cập nhật & viết mới test theo đúng quy trình Red → Green                                                                                 |

## 3. Thứ tự TDD (Red → Green → Refactor)

1. **Pha Red**: Cập nhật/viết test cho `SolutionsView.test.tsx` (7 miền, 22 video), `TrainingSetupWizard.test.tsx` (điền khung giờ Sáng/Trưa/Tối & chọn Lộ trình có sẵn), `RoadmapView.test.tsx` (không còn nút `Tùy chỉnh & thêm lịch`, có lọc Tuần/Tháng, chỉnh thời gian & xóa), `ProgressView.test.tsx` (lọc Tuần/Tháng + nhật ký đầy đủ), `FamilySchedule.test.tsx` & `App.test.tsx`. Chạy Vitest xác nhận fail đúng hành vi mới.
2. **Pha Green**: Triển khai mã nguồn theo đúng kiến trúc feature-based & barrel imports cho đến khi test pass.
3. **Pha Refactor & `/test` & `/review`**: Rà soát trùng lặp, loại bỏ hoàn toàn `TODO`/`any`/`console.log`, sửa triệt để mọi test lỗi còn lại trên repo để toàn bộ `npm run verify` vượt qua với 0 lỗi.

## 4. Phân công Subagent

- `image-generator` (2 subagent song song): Sinh 2 ảnh hoạt hình 2D pastel cho miền `loud-force` và `self-injury` đặt vào `src/assets/illustrations/`.
