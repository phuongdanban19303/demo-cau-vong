# Checkpoint: 2026-12-02 — Hoàn tất `/build` & `/test` Luồng Demo Kén ăn 5 Bước

- **Spec**: [feeding-demo-flow.md](../02-Specs/feeding-demo-flow.md)
- **User Stories**: [feeding-demo-flow.md](../06-User-Stories/feeding-demo-flow.md)
- **Plan**: [plan-feeding-demo-flow.md](../05-Plans/plan-feeding-demo-flow.md)

---

## 1. Bước 0 — Dọn conflict & Khôi phục nền tảng

- Xử lý conflict từ commit merge `6c1cd13`, gỡ hoàn toàn `src/features/auth/` và khôi phục sạch về bản `27caea8` (`RoleGate` hai chế độ Con / Bố mẹ) tại `DemoShell.tsx`, `App.tsx`, `providers.tsx`, `App.test.tsx`, `index.css`.
- Cập nhật [AGENTS.md](../../AGENTS.md) và [00-Index.md](../00-Index.md) bổ sung chuẩn tách riêng `vault/06-User-Stories/`.

## 2. Triển khai TDD Luồng Kén ăn 5 Bước

1. **Bước 1 (`src/features/assessment/`)**:
   - Thêm biểu hiện kén ăn _Beige Diet_, khối giải thích khoa học `FEEDING_SCIENCE_NOTE` (_"Vì sao con lại như vậy?"_ + Cờ đỏ y khoa) và nút chọn nhanh 1 chạm _“Bé chỉ ăn cơm/mì, kén rau”_ (`preset-feeding-selective`).
2. **Bước 2 (`src/features/solutions/`)**:
   - Chuẩn hóa 3 học liệu trọng tâm theo `docs/nghiên cứu.docx`: `sol-gi-1` (Tư thế `90–90–90`, tắt màn hình & Thang Bristol), `sol-gi-2` (SOS 6 nấc & Khay 80/20 + _"Bát không cảm ơn"_), `sol-gi-3` (Nối chuỗi thực phẩm _Food Chaining_), kèm điều hướng sang Bước 3 (`Làm bài kiểm tra`).
3. **Bước 3 (`src/features/parent-quiz/` — feature slice mới)**:
   - Bài kiểm tra 5 câu tình huống (`FEEDING_QUIZ_QUESTIONS`), chấm điểm tự động tại `evaluateFeedingQuiz` (ngưỡng Pass `>= 4/5`, giải thích đáp án sai kèm gợi ý bài học tương ứng, làm lại không giới hạn).
   - Khóa tab `Lịch tập` (`step === 3`) khi chọn `feeding-gi` mà chưa Pass; có nút phụ tách biệt _“Mở khóa nhanh (Chế độ Demo)”_.
4. **Bước 4 (`src/features/roadmap/`)**:
   - Hỗ trợ 3 chế độ lập lộ trình (`FEEDING_PLAN_PRESETS` 1w/1m/2m, sửa trực tiếp hoạt động qua `TaskEditorModal`, tự tạo hoạt động cá nhân) và nút _“Tạo dữ liệu mẫu 14 ngày”_ (`generateFeedingSample14Days`).
   - Mở `FeedingOutcomeModal` khi bấm _Hoàn thành_ một buổi ăn uống: chọn 3 cấp (`Con chưa ăn` / `Con đã ăn` / `Con thích ăn`), chọn ngày & ghi chú, lưu `DailyOutcomeRecord` và luôn cộng `+1` sao khích lệ.
5. **Bước 5 (`src/features/progress/`)**:
   - Mở rộng `Timeframe` gồm `'day' | 'week' | 'month' | 'year'` (`Theo Ngày`, `Theo Tuần`, `Theo Tháng`, `Theo Năm`).
   - Bổ sung `analyzeFeedingOutcomes` & `FeedingImpactSection` tính tỷ lệ duy trì lịch, tỷ lệ `Đã ăn + Thích ăn` kèm độ lệch, phân bố 3 cấp, hiệu quả từng phương pháp và kết luận tổng quan 3 trạng thái (_Cải thiện rõ rệt_ / _Đang tiến triển bước đầu_ / _Chưa cải thiện rõ_).
6. **Điều phối & Giao diện (`src/features/demo-shell/components/DemoShell.tsx`, `src/styles/index.css`)**:
   - Thanh dẫn hướng 5 bước kén ăn (`.guided-feeding-bar`), lưu/tải bền vững `feedingSymptoms`, `passedFeedingQuiz`, `feedingOutcomes` trong `localStorage` kèm runtime guard `isValidFeedingOutcome`, cùng CSS tông màu pastel dịu mắt.

## 3. Kết quả Rà soát & Verification

- **Lần kiểm tra trước khi xuất hiện xung đột Git ngoài luồng (`npm run format` && `npm run verify`)**:
  - Quét placeholder trong `src/` (`TODO`, `FIXME`, `console.log`, `: any`, `as any`): `0` vi phạm.
  - Kiểm tra ranh giới import `@/features/<slice>` qua barrel `index.ts`: `0` deep-import chéo feature.
  - `npm run typecheck`: PASS (`tsc` strict không lỗi).
  - `npm run lint`: PASS (`eslint`).
  - `npm run format:check`: PASS (`prettier --check .`).
  - `npm run test`: PASS (`26` file test, `132/132` test case PASS trong môi trường Vitest + JSDOM).
  - `npm run build`: PASS (`dist/` build thành công).
- **Kiểm tra trực tiếp trình duyệt**: Bị bỏ qua (`skipped`) do quyền thực thi không cho phép chạy `npm run dev -- --port 5173 --strictPort` ngoài sandbox.
- **Trạng thái hiện tại (Lần chạy `npm run verify` sau cùng)**: **FAIL tại `typecheck` (`error TS1185`)** do repo vừa phát sinh một tiến trình `git merge` dở trên nhánh `feature/flow-demo-parents` (`f635255`) với commit `2d74c9c` (`.git/MERGE_HEAD` đang bật), tạo conflict (`UU`) tại 14 file (`src/App.test.tsx`, `src/features/assessment/index.ts`, `src/features/demo-shell/components/DemoShell.tsx`, `src/features/progress/components/ProgressView.tsx`, `src/features/progress/components/ProgressView.test.tsx`, `src/features/progress/index.ts`, `src/features/roadmap/components/RoadmapView.tsx`, `src/features/roadmap/components/RoadmapView.test.tsx`, `src/features/roadmap/data/roadmaps.data.ts`, `src/features/roadmap/index.ts`, `src/features/roadmap/types/roadmap.types.ts`, `src/features/solutions/components/SolutionsView.test.tsx`, `src/styles/index.css`, `vault/00-Index.md`). Đang chờ người dùng xác nhận hướng xử lý merge này.
