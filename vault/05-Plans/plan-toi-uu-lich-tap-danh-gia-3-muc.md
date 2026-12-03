# Plan: Tối ưu Lịch tập (Hẹn giờ vs Linh hoạt), Khảo sát Biểu hiện sau Học & Đánh giá 3 Mức độ (TDD)

- **Trạng thái**: Draft (Triển khai ngay theo xác nhận `duyệt` từ người dùng)
- **Ngày lập**: 2026-12-02
- **User Stories**: [toi-uu-lich-tap-khao-sat-danh-gia-3-muc.md](../06-User-Stories/toi-uu-lich-tap-khao-sat-danh-gia-3-muc.md)
- **Spec liên quan**: [toi-uu-lich-tap-khao-sat-danh-gia-3-muc.md](../02-Specs/toi-uu-lich-tap-khao-sat-danh-gia-3-muc.md)
- **Tuân thủ**: `AGENTS.md` (Rules 1–5: TDD Red → Green → Refactor, Feature Isolation `@/`, No-Placeholder, Checkpoint)

---

## 1. Mục tiêu thay đổi

1. **Thiết lập rèn luyện 2 bước sau khi học video (`TrainingSetupWizard`)**:
   - Bước 1: Chọn các biểu hiện con đang gặp thuộc đủ 5 nhóm vấn đề của trẻ (`PROBLEM_DOMAINS`).
   - Bước 2: Chọn khung giờ rảnh (`Buổi Sáng`, `Buổi Chiều`, `Buổi Tối`) chỉ áp dụng cho bài cần bố mẹ hẹn giờ tương tác cùng con.
2. **Tách rõ bài `Hẹn giờ cùng con` (`scheduled`) vs `Linh hoạt trong ngày` (`flexible`) & Dọn gọn `RoadmapView`**:
   - Phân loại toàn bộ blueprint/bài tập (`scheduled` gắn vào khung giờ rảnh, `flexible` gắn ngữ cảnh như _Linh hoạt trong bữa ăn_, _Khi con quá tải_, _Trong ngày_ không bị gán cứng vào buổi cố định).
   - Loại bỏ khỏi màn chính `Lịch tập`: thanh gói 1w/1m/2m, Tuần 1–4, Giai đoạn 1–3, Mức hợp tác Tuần, bảng lưới tuần cồng kềnh.
3. **Đánh giá hiệu quả chỉ còn 3 mức độ (`TaskEvaluationPanel`)**:
   - 3 nút chọn trực tiếp: `Còn khó / Chưa hợp tác`, `Làm cùng bố mẹ`, `Con chủ động tốt` + ghi chú ngắn tùy chọn (bỏ 4 bộ đếm `+ / -` phức tạp).
4. **Phân tích `Tiến bộ` trực tiếp theo biểu hiện đã chọn & 3 mức độ (`ProgressView`, `progressCalculator.ts`)**:
   - Gỡ các khối phức tạp (`Xem minh họa 4 tuần`, `Mốc ban đầu v1`, biểu đồ xu hướng, giai đoạn tuần).
   - Hiển thị 3 chỉ số gọn, thanh tỷ lệ 3 mức độ, và thẻ phân tích từng biểu hiện con đang gặp (kèm nhận xét 1 câu).

---

## 2. Danh sách File dự kiến tạo mới / thay đổi

| Module       | File                                                                                                                       | Mục đích                                                                                                          |
| :----------- | :------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------- |
| `roadmap`    | `src/features/roadmap/types/roadmap.types.ts`                                                                              | Thêm `TaskTimingMode`, `timingMode`, `flexibleContext`, `symptomTags` vào `TimetableTask`                         |
| `roadmap`    | `src/features/roadmap/data/roadmaps.data.ts`                                                                               | Gắn `scheduled`/`flexible` cho blueprint & thêm `buildTrainingPlanFromSurvey`, `inferTaskTimingMeta`              |
| `roadmap`    | `src/features/roadmap/components/TrainingSetupWizard.tsx`                                                                  | Form 2 bước: Bước 1 khảo sát 15 biểu hiện (5 nhóm), Bước 2 chọn khung giờ rảnh                                    |
| `roadmap`    | `src/features/roadmap/components/RoadmapView.tsx`                                                                          | Giao diện mobile gọn chia 2 nhóm (`Việc hẹn giờ cùng con` vs `Việc linh hoạt trong ngày`)                         |
| `roadmap`    | `src/features/roadmap/components/TaskEvaluationPanel.tsx`, `index.ts`                                                      | Tối giản đánh giá hiệu quả chỉ 3 mức độ + ghi chú tùy chọn, export components                                     |
| `progress`   | `src/features/progress/services/progressCalculator.ts`, `index.ts`                                                         | Thêm `buildThreeLevelBreakdown`, `buildSymptomProgressSummaries`                                                  |
| `progress`   | `src/features/progress/components/ProgressView.tsx`                                                                        | Giao diện `Tiến bộ` 3 chỉ số, 3 mức độ, phân tích theo biểu hiện & nhật ký gọn                                    |
| `demo-shell` | `src/features/demo-shell/components/DemoShell.tsx`                                                                         | Mở `TrainingSetupWizard` khi chuyển từ `Học liệu` sang `Lịch tập`, truyền `observedSymptoms` xuống `ProgressView` |
| `styles`     | `src/styles/index.css`                                                                                                     | Style cho wizard 2 bước, khu Hẹn giờ vs Linh hoạt, 3 nút mức độ và thẻ phân tích biểu hiện                        |
| Tests        | `RoadmapView.test.tsx`, `TaskEvaluationPanel.test.tsx`, `ProgressView.test.tsx`, `FamilySchedule.test.tsx`, `App.test.tsx` | Cập nhật & viết mới TDD tests bao phủ AC-1 → AC-5                                                                 |

---

## 3. Thứ tự TDD (Red → Green → Refactor)

1. **Pha Red**: Viết/cập nhật tests trong `TaskEvaluationPanel.test.tsx` (mới), `RoadmapView.test.tsx`, `ProgressView.test.tsx`, `FamilySchedule.test.tsx` và `App.test.tsx` cho khảo sát 2 bước, phân tách `Việc hẹn giờ cùng con` vs `Việc linh hoạt trong ngày`, đánh giá 3 mức độ, và phân tích `Tiến bộ` theo biểu hiện; chạy Vitest xác nhận fail đúng kỳ vọng.
2. **Pha Green**: Triển khai types, data helpers, `TrainingSetupWizard`, `RoadmapView`, `TaskEvaluationPanel`, `progressCalculator`, `ProgressView`, `DemoShell`, CSS mobile 375px và chạy lại toàn bộ tests cho tới khi pass.
3. **Pha Refactor & `/test` (`/review`)**: Quét sạch placeholder / `any` / deep-import, chạy `format`, `typecheck`, `lint`, `format:check`, `build` và toàn repo `vitest run`, ghi checkpoint cuối.
