# Plan: Luồng Demo Can thiệp Kén ăn & Đánh giá Hiệu quả 3 Cấp cho Phụ huynh Lần đầu

- **Trạng thái**: Draft (Chờ duyệt trước khi `/build`)
- **Ngày lập**: 2026-12-02
- **User Stories liên quan**: [feeding-demo-flow.md](../06-User-Stories/feeding-demo-flow.md) (`US-01` → `US-08`)
- **Spec liên quan**: [feeding-demo-flow.md](../02-Specs/feeding-demo-flow.md) (`AC-1` → `AC-7`)
- **Tuân thủ**: `AGENTS.md` (Story & Spec-First, TDD Red → Green → Refactor, Feature Isolation, No-Placeholder, Checkpoint)

---

## 0. Điều kiện tiên quyết trước khi `/build` (Xử lý xung đột Git nền)

Theo khảo sát codebase hiện tại từ commit merge `6c1cd13`:

- Hai file [DemoShell.tsx](../../src/features/demo-shell/components/DemoShell.tsx) (6 khối conflict) và [index.css](../../src/styles/index.css) (5 khối conflict) đang chứa Git conflict markers (`<<<<<<< HEAD` / `=======` / `>>>>>>> 27caea8...`) giữa nhánh `auth` (`81de7f7`) và nhánh mới của Trung (`27caea8`), đồng thời `src/App.test.tsx` có test login cũ không tương thích `RoleGate`.
- **Bước 0 trước Pha Red**: Dọn sạch các conflict markers (theo lựa chọn của người dùng: gỡ phần `auth` để khôi phục sạch bản `27caea8` hoặc gộp gọn), xác nhận `npm run verify` xanh hoàn toàn trước khi viết test mới cho luồng Kén ăn.

---

## 1. Mục tiêu thay đổi

Triển khai luồng demo 5 bước dễ hiểu cho phụ huynh lần đầu dựa trên `docs/nghiên cứu.docx` (Mục 1: _Kén ăn cực độ & Mối liên hệ với táo bón_), tích hợp vào kiến trúc feature-based hiện tại của App Cầu Vồng:

1. **Bước 1 (`assessment`)**: Nhận diện biểu hiện kén ăn _Beige Diet_ (chỉ ăn cơm/mì trắng, từ chối rau xanh, ngại chạm món, táo bón), giải thích nguyên nhân giác quan dễ hiểu + nút chọn nhanh 1 chạm _“Bé chỉ ăn cơm/mì, kén rau”_.
2. **Bước 2 (`solutions`)**: 3 học liệu trọng tâm từ nghiên cứu (_SOS 6 nấc & Khay 80/20 + Bát không cảm ơn_, _Food Chaining nối chuỗi thực phẩm_, _Tư thế 90–90–90 & Thang Bristol_) kèm video demo 2 phút, bảng Nên/Tránh và thẻ hình.
3. **Bước 3 (`parent-quiz` — slice mới)**: Bài test 5 câu tình huống; bắt buộc Pass (`≥ 4/5`, tức `≥ 80%`) mới mở khóa Bước 4 (có giải thích câu sai, liên kết xem lại bài học, làm lại không giới hạn và nút Demo nhanh tách riêng).
4. **Bước 4 (`roadmap`)**: Lựa chọn kế hoạch mẫu (`1w` / `1m` / `2m`), chỉnh sửa trực tiếp lịch mẫu (món, ngày, buổi ăn, xóa), tự tạo hoạt động cá nhân hóa, kèm **Form đánh giá 3 cấp cuối hoạt động hằng ngày** (`Con chưa ăn` / `Con đã ăn` / `Con thích ăn`, vẫn cộng `+1 sao` khích lệ) và nút tạo dữ liệu mẫu 14 ngày.
5. **Bước 5 (`progress`)**: Bổ sung chu kỳ **Theo Ngày** cạnh `Tuần / Tháng / Năm`, tính các chỉ số tác động (% duy trì, % `Đã ăn + Thích ăn` kèm độ lệch, % `Thích ăn`, số lượt tiếp xúc, hiệu quả theo phương pháp) và khối kết luận tổng quan (_Cải thiện rõ rệt_ / _Đang tiến triển bước đầu_ / _Chưa cải thiện rõ_ + gợi ý tiếp theo & nhắc cờ đỏ chuyên khoa).

---

## 2. Danh sách File dự kiến tạo mới / thay đổi

| Module          | File                                                                                 | Mục đích                                                                                            |
| :-------------- | :----------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------- |
| `assessment`    | `src/features/assessment/types/problem.types.ts`                                     | Bổ sung cấu trúc mô tả nguyên nhân giác quan & cờ đỏ y khoa cho biểu hiện kén ăn                    |
| `assessment`    | `src/features/assessment/data/problems.data.ts`                                      | Thêm chi tiết triệu chứng _Beige Diet_ / kén rau và preset 1 chạm _“Bé chỉ ăn cơm/mì, kén rau”_     |
| `assessment`    | `src/features/assessment/components/ProblemSelector.tsx`                             | Hiển thị giải thích ngắn _“Vì sao con lại như vậy?”_ và checklist biểu hiện dễ hiểu                 |
| `assessment`    | `src/features/assessment/components/ProblemSelector.test.tsx`                        | Test AC-1 (chọn nhanh preset kén ăn, kiểm tra rỗng, hiển thị giải thích & ranh giới y khoa)         |
| `solutions`     | `src/features/solutions/data/solutions.data.ts`                                      | Cập nhật/chuẩn hóa 3 học liệu `feeding-gi` bám sát `docs/nghiên cứu.docx`                           |
| `solutions`     | `src/features/solutions/components/SolutionsView.tsx` & `SolutionsView.test.tsx`     | Đảm bảo hiển thị 3 học liệu ăn uống, mở modal video + đánh dấu _Đã xem_, nút sang Bước 3 (Kiểm tra) |
| `parent-quiz`   | `src/features/parent-quiz/types/quiz.types.ts`                                       | Định nghĩa `QuizQuestion`, `QuizOption`, `QuizEvaluationResult`                                     |
| `parent-quiz`   | `src/features/parent-quiz/data/feedingQuiz.data.ts`                                  | 5 câu hỏi tình huống thực tế gắn `relatedMaterialId` tương ứng Bước 2                               |
| `parent-quiz`   | `src/features/parent-quiz/services/quizEvaluator.ts` & `quizEvaluator.test.ts`       | Logic chấm điểm, ngưỡng Pass `>= 4/5`, tổng hợp giải thích câu sai                                  |
| `parent-quiz`   | `src/features/parent-quiz/components/ParentQuizView.tsx` & `ParentQuizView.test.tsx` | UI bài kiểm tra dễ hiểu, trạng thái Pass/Fail, làm lại & nút Demo nhanh tách biệt                   |
| `parent-quiz`   | `src/features/parent-quiz/index.ts`                                                  | Barrel export public API của `parent-quiz`                                                          |
| `roadmap`       | `src/features/roadmap/types/roadmap.types.ts`                                        | Thêm `methodTag`, `DailyOutcomeRating` (`not-eaten` \| `eaten` \| `liked`), `DailyOutcomeRecord`    |
| `roadmap`       | `src/features/roadmap/data/roadmaps.data.ts`                                         | Thêm gói kế hoạch mẫu kén ăn (`1w` / `1m` / `2m`) & helper tạo dữ liệu mẫu 14 ngày                  |
| `roadmap`       | `src/features/roadmap/components/FeedingOutcomeModal.tsx` & `.test.tsx`              | Form đánh giá 3 cấp (`Con chưa ăn` / `Con đã ăn` / `Con thích ăn`) theo ngày + ghi chú              |
| `roadmap`       | `src/features/roadmap/components/TaskEditorModal.tsx`                                | Form chỉnh sửa món/ngày/buổi hoặc tự thêm hoạt động cá nhân                                         |
| `roadmap`       | `src/features/roadmap/components/RoadmapView.tsx` & `.test.tsx`                      | Tích hợp 3 chế độ lập lịch, mở `FeedingOutcomeModal` khi bấm _Hoàn thành_, nút dữ liệu mẫu          |
| `roadmap`       | `src/features/roadmap/index.ts`                                                      | Export public API & types mới                                                                       |
| `progress`      | `src/features/progress/types/progress.types.ts` & `data/progress.data.ts`            | Mở rộng `Timeframe` thành `'day' \| 'week' \| 'month' \| 'year'`                                    |
| `progress`      | `src/features/progress/services/feedingOutcomeAnalyzer.ts` & `.test.ts`              | Tổng hợp theo Ngày/Tuần/Tháng/Năm, tính Impact Metrics, breakdown phương pháp & kết luận tổng quan  |
| `progress`      | `src/features/progress/components/FeedingImpactSection.tsx`                          | UI biểu đồ phân bố 3 cấp, bảng hiệu quả phương pháp & khối kết luận 3 trạng thái                    |
| `progress`      | `src/features/progress/components/ProgressView.tsx` & `.test.tsx`                    | Bộ lọc 4 chu kỳ (`Theo Ngày` / `Tuần` / `Tháng` / `Năm`) + tích hợp `FeedingImpactSection`          |
| `demo-shell`    | `src/features/demo-shell/components/DemoShell.tsx`                                   | Lưu `passedFeedingQuiz`, `feedingOutcomes`, khóa tab Bước 4 khi chưa Pass, điều hướng 5 bước        |
| `styles` & Root | `src/styles/index.css`, `src/App.test.tsx`                                           | Style sensory-safe cho quiz, form 3 cấp, biểu đồ tác động & integration test xuyên suốt 5 bước      |

---

## 3. Thứ tự TDD (Red → Green → Refactor)

1. **Bước chuẩn bị (Pre-build)**: Xử lý sạch các conflict markers từ commit `6c1cd13` trong `DemoShell.tsx` và `index.css`; chạy `npm run verify` xác nhận baseline PASS.
2. **Pha Red — Viết toàn bộ test mới/cập nhật trước khi viết code tính năng**:
   - `ProblemSelector.test.tsx`: Assert hiển thị preset _“Bé chỉ ăn cơm/mì, kén rau”_, giải thích nguyên nhân giác quan và chặn chuyển tiếp khi chưa chọn vấn đề (`AC-1`).
   - `SolutionsView.test.tsx`: Assert đủ 3 học liệu _SOS 6 nấc_, _Food Chaining_, _90-90-90 & Thang Bristol_ cho nhóm ăn uống, mở modal xem video & đánh dấu _Đã xem_ (`AC-2`).
   - `quizEvaluator.test.ts` & `ParentQuizView.test.tsx`: Assert chấm `< 4/5` trả về chưa đạt + giải thích câu sai, chấm `>= 4/5` trả về Pass mở khóa lộ trình, nút Demo nhanh tách biệt hoạt động đúng (`AC-3`).
   - `FeedingOutcomeModal.test.tsx` & `RoadmapView.test.tsx`: Assert chọn mẫu, chỉnh sửa tên món/buổi, thêm hoạt động cá nhân (`AC-4`); bấm _Hoàn thành_ mở form 3 cấp, chọn `Con chưa ăn` vẫn lưu `not-eaten` và cộng `+1 sao` (`AC-5`).
   - `feedingOutcomeAnalyzer.test.ts` & `ProgressView.test.tsx`: Assert chuyển đổi `Theo Ngày / Tuần / Tháng / Năm` cập nhật đúng số liệu; chuỗi tiến triển từ `not-eaten` → `liked` kết luận _“Cải thiện rõ rệt”_, chuỗi toàn `not-eaten` kết luận _“Chưa cải thiện rõ”_ (`AC-6`).
   - `App.test.tsx`: Integration test đi trọn 5 bước (`Vấn đề → Học liệu → Kiểm tra Pass → Lộ trình & Đánh giá 3 cấp → Phân tích Hiệu quả`) và kiểm tra dữ liệu `localStorage` hỏng khôi phục an toàn (`AC-7`).
   - Chạy `npm run test` xác nhận các test mới FAIL đúng dự kiến.
3. **Pha Green**:
   - Cài đặt lần lượt `assessment` → `solutions` → `parent-quiz` → `roadmap` → `progress` → `demo-shell` & `index.css` theo strict TypeScript (zero `any`, zero placeholder, chỉ import qua barrel `index.ts`) cho đến khi toàn bộ test PASS.
4. **Pha Refactor & `/test` (`/review`)**:
   - Rà soát loại bỏ code trùng lặp giữa tổng hợp ngày/tuần/tháng/năm và các component thẻ đánh giá, giữ hàm nhỏ gọn dễ đọc.
   - Chạy `npm run format && npm run verify` (`typecheck`, `lint`, `format:check`, `test`, `build`) đạt exit code 0.
   - Ghi nhận checkpoint `/build` + `/test` vào `vault/04-Checkpoints/`.

---

## 4. Phân công Subagent (khi thực thi `/build` và `/test`)

- `research`: Đã hoàn thành khảo sát codebase cho pha `/plan`.
- `test-runner` (hoặc subagent độc lập): Có thể ủy thác chạy & rà soát test từng feature slice song song khi triển khai `parent-quiz` và `progress`.
- `browser`: Sau khi `npm run verify` xanh ở pha `/test`, khởi chạy dev server và ủy thác `browser` subagent đi trọn luồng 5 bước trên trình duyệt để kiểm chứng UX trực quan cho phụ huynh lần đầu.
