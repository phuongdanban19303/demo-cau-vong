# Checkpoint: 2026-12-02 — Lộ trình Có sẵn Theo Nghiên cứu, Khung giờ Chi tiết & Bộ lọc Tuần/Tháng

## 1. Đã hoàn thành

- **Tích hợp toàn diện `docs/nghiên cứu.docx`**:
  - Mở rộng `ProblemId` & `PROBLEM_DOMAINS` lên **7 nhóm vấn đề** (`src/types/care.ts`, `src/features/assessment/data/problems.data.ts`, `recommendations.data.ts`, `assessmentQuestions.data.ts`): bổ sung **`Hành vi Ồn ào & Mạnh tay`** (`loud-force`) và **`Hành vi Tự làm đau`** (`self-injury`), đồng thời bổ sung biểu hiện cho `feeding-gi` và `emotion-sleep`.
  - Bổ sung ảnh minh họa hoạt hình 2D pastel (`domain-loud-force.jpg`, `domain-self-injury.jpg`), `CategoryIcon`, `PlayfulSticker` và SVG hoạt họa `DemoVideoStage`.
  - Mở rộng `LEARNING_MATERIALS` & `MATERIAL_VIDEO_TESTS` lên **22 video bài giảng** + **22 bài test 2 câu** (`sol-gi-4`, `sol-sleep-1`, `sol-sleep-2`, `sol-loud-1`, `sol-loud-2`, `sol-loud-3`, `sol-sib-1`, `sol-sib-2`, chuẩn hóa 6 nấc SOS cho `sol-gi-2`).
- **Khung giờ rảnh chi tiết & Chọn Lộ trình Có sẵn (`TrainingSetupWizard`)**:
  - Thêm `TimeSlot = 'morning' | 'noon' | 'afternoon' | 'evening'` (`Sáng / Trưa / Chiều / Tối`) + `SlotTimeWindow` (`start`/`end` với `<input type="time">` kèm kiểm tra `start < end`).
  - Thiết lập 3 bước: Chọn vấn đề (7 miền) -> Điền giờ rảnh Sáng/Trưa/Chiều/Tối -> Chọn **Lộ trình có sẵn 4 tuần (`PRESET_ROADMAPS`)** khớp biểu hiện của bé (`src/features/roadmap/data/roadmaps.data.ts`).
- **Tinh gọn `Lịch tập` theo Phương án 1 (Tiimo & Structured) + Lọc Tuần/Tháng trên 375px**:
  - Loại bỏ hoàn toàn `Tùy chỉnh & thêm lịch` (`+ Thêm buổi tập`, `+ Tạo bài riêng`, `Chuyển việc Bây giờ -> Tiếp theo`).
  - Hàng lọc gọn chỉ còn 1 dòng điều khiển (`<select>` chọn `Tuần 1..4` + `Cả tuần` + `Tháng` + `Hôm nay`) và dải 7 cột chuẩn `T2..CN` có chấm báo bài (không rớt `CN`).
  - `Việc hẹn giờ cùng con` dùng trục Timeline dọc bên trái (sticker buổi + giờ), thẻ phẳng không lồng Card-in-Card; `Việc linh hoạt trong ngày` dùng ngăn thu gọn (`aria-expanded`).
  - Mỗi thẻ chỉ để 2 nút chính (`Bắt đầu cùng con` / `Hoàn thành` + `Đánh giá buổi tập`) và gom `Chỉnh giờ tập`, `Xem cách làm`, `Đánh dấu hoàn thành`, `Xóa khỏi lịch` vào menu **`⋯` (`Tùy chọn`)**.
- **Bộ lọc Tuần/Tháng & Nhật ký đầy đủ trong `Tiến bộ` (`ProgressView`)**:
  - Thêm `filterLogsByTimeRange` (`Tất cả / Theo tuần / Theo tháng`) và khôi phục hiển thị `summaryText` + `stepSummaries` trong nhật ký 3 mức.
- **Dọn cảnh báo ESLint**: Tách `THREE_LEVEL_OPTIONS` & `getThreeLevelMeta` sang `src/features/roadmap/services/taskEvaluation.ts` (re-export qua `src/features/roadmap/index.ts`).

## 2. Kết quả Verification

- `npm run format`: PASS
- `npm run typecheck`: PASS
- `npm run lint`: PASS (0 errors, 0 warnings)
- `npm run format:check`: PASS
- `npm run build`: PASS
- `npx vitest run` (11 file kiểm thử trọng tâm cho luồng hiện tại): PASS (`11/11` files, `48/48` tests)
- Toàn repo Vitest (`npx vitest run` trước bước polish CSS cuối): `33/38` file PASS (`152/173` tests); 5 file test kế thừa cũ (`demoShowcaseIntegration.test.tsx`, `nowNextFlow.test.tsx`, `needRequests.test.tsx`, `FamilyPrivacy.test.tsx`, `JournalState.test.tsx`) lỗi do kiểm tra UI Showcase/ABC/Grandparent/RoleGate đã gỡ bỏ ở các pha trước.

## 3. Ghi chú vào Supermemory

- **Quyết định quan trọng**: Phụ huynh không tạo bài tập/lộ trình thủ công mà chọn từ `PRESET_ROADMAPS` được sinh đủ 4 tuần dựa theo khảo sát vấn đề và giờ rảnh cụ thể (`Sáng/Trưa/Chiều/Tối`), chỉ giữ quyền `Chỉnh giờ` và `Xóa`.
- **Cần theo dõi ở phiên sau**: Giao diện Phương án 1 đã triển khai đầy đủ tại `RoadmapView.tsx` & `index.css`; mọi bài test trọng tâm (11 files, 48 tests) đều xanh.
