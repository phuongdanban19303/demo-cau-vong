# Spec: Kho Video Nghiên cứu Đầy đủ, Khung giờ Rảnh Cụ thể, Lộ trình Có sẵn & Bộ lọc Tuần/Tháng

- **Trạng thái**: Implemented
- **Ngày tạo**: 2026-12-02
- **User Story liên quan**: [lo-trinh-co-san-nghien-cuu-va-loc-tuan-thang.md](../06-User-Stories/lo-trinh-co-san-nghien-cuu-va-loc-tuan-thang.md)
- **Tài liệu nguồn**: `docs/nghiên cứu.docx`

## 1. Mục tiêu & Ngữ cảnh

Chuẩn hóa toàn diện học liệu, khảo sát, lập lịch và theo dõi tiến bộ dựa trên tài liệu chuyên môn `docs/nghiên cứu.docx`, giúp phụ huynh **không phải tự thiết kế lộ trình từ con số 0**, chỉ cần chọn vấn đề + giờ rảnh cụ thể, chọn lộ trình có sẵn phù hợp, lọc theo tuần/tháng, và chỉnh sửa thời gian hoặc xóa bài tập ngay trên giao diện di động.

## 2. Yêu cầu chức năng (Functional Requirements)

- [x] **FR-1 — Toàn bộ Vấn đề & Video bài giảng từ `docs/nghiên cứu.docx`**:
  - Mở rộng `PROBLEM_DOMAINS` lên **7 nhóm vấn đề**: thêm `loud-force` (_Hành vi Ồn ào & Mạnh tay_) và `self-injury` (_Hành vi Tự làm đau_), cùng làm giàu biểu hiện cho `feeding-gi` (6 nấc SOS, Food Chaining, Oral-motor, Bristol) và `emotion-sleep` (Bedtime Pass, Bedtime Fading, Boring Response, phòng ngủ giác quan, Meltdown).
  - Mở rộng `LEARNING_MATERIALS` từ 14 lên **22 video bài giảng** (thêm `sol-gi-4`, `sol-sleep-1`, `sol-sleep-2`, `sol-loud-1`, `sol-loud-2`, `sol-loud-3`, `sol-sib-1`, `sol-sib-2`), đầy đủ kịch bản SVG `DemoVideoStage` và **2 câu quiz/video** (`MATERIAL_VIDEO_TESTS`).
- [x] **FR-2 — Chọn Giờ rảnh Cụ thể (`Sáng`, `Trưa`, `Chiều`, `Tối` + `Từ – Đến`)**:
  - Hỗ trợ `TimeSlot = 'morning' | 'noon' | 'afternoon' | 'evening'`.
  - Ở bước chọn khung giờ rảnh của `TrainingSetupWizard`, khi bật một buổi, hiển thị ngay 2 ô `<input type="time">` để điền giờ bắt đầu và kết thúc (kèm kiểm tra `start < end`), lưu vào `ChildProfile.slotTimeWindows` và gắn `timeWindow` lên các bài tập hẹn giờ (`scheduled`).
- [x] **FR-3 — Lộ trình Có sẵn (`PRESET_ROADMAPS`) & Chỉ Chỉnh sửa Thời gian / Xóa**:
  - Sau khi chọn vấn đề (Bước 1) và giờ rảnh (Bước 2), Bước 3 hiển thị các **Lộ trình có sẵn (4 tuần)** được gợi ý từ vấn đề đã khảo sát (`PRESET_ROADMAPS`). Phụ huynh chọn lộ trình có sẵn thay vì tự tạo mới.
  - **Loại bỏ hoàn toàn** nút & modal `Tùy chỉnh & thêm lịch` (`+ Thêm buổi tập`, `+ Tạo bài riêng`, `Chuyển việc Bây giờ -> Tiếp theo`) khỏi `Lịch tập` (`RoadmapView`).
  - Mỗi thẻ bài tập trong `Lịch tập` chỉ cho phép phụ huynh thực hành/đánh giá 3 mức, **Chỉnh thời gian (`Chỉnh giờ`)** (đổi Tuần, Thứ, Buổi, giờ `Từ–Đến`), hoặc **Xóa**.
- [x] **FR-4 — Bộ lọc theo Tuần và Tháng + Tối ưu Nhật ký Tiến bộ**:
  - `Lịch tập` có bộ lọc phạm vi **`Theo tuần`**, **`Cả tuần`**, và **`Theo tháng`** với dropdown chọn tuần gọn 1 hàng (`Tuần 1..4`) + nút `Hôm nay` + dải ngày 7 cột `T2..CN` đều (không rớt `CN`).
  - **Giao diện Phương án 1 (Tiimo / Structured)**: `Việc hẹn giờ cùng con` dùng trục Timeline dọc bên trái (sticker buổi + giờ), thẻ phẳng không lồng Card-in-Card; `Việc linh hoạt trong ngày` dùng ngăn thu gọn; mỗi thẻ chỉ để 2 nút chính (`Bắt đầu` + `Đánh giá`) và gom `Chỉnh giờ` / `Xem cách làm` / `Hoàn thành` / `Xóa` vào menu **`⋯` (`Tùy chọn`)**.
  - `Tiến bộ` có bộ lọc **`Tất cả` / `Theo tuần` / `Theo tháng`** và hiển thị đầy đủ `summaryText` + `stepSummaries` trong nhật ký 3 mức.

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [x] **AC-1**: Given mở `Học liệu`, When xem toàn bộ danh sách & bộ lọc, Then hiển thị đủ 7 nhóm vấn đề (gồm _Hành vi Ồn ào & Mạnh tay_ và _Hành vi Tự làm đau_), 22 video bài giảng và đủ 22 bài test 2 câu hợp lệ.
- [x] **AC-2**: Given mở `TrainingSetupWizard`, When chọn biểu hiện ở Bước 1, bật _Buổi Trưa_ / _Buổi Tối_ kèm điền giờ `12:15`–`13:00` và `19:30`–`20:15` ở Bước 2, Then Bước 3 gợi ý đúng Lộ trình có sẵn theo vấn đề và tạo lịch hẹn giờ mang đúng khung giờ đã nhập.
- [x] **AC-3**: Given mở `Lịch tập`, When kiểm tra các nút thao tác, Then không tồn tại nút/modal `Tùy chỉnh & thêm lịch`, `+ Thêm buổi tập`, hay `+ Tạo bài riêng`; khi bấm `Chỉnh giờ` trên một bài, phụ huynh đổi được ngày/buổi/giờ `Từ–Đến` và lưu lại; khi bấm `Xóa`, bài biến mất khỏi lịch.
- [x] **AC-4**: Given `Lịch tập` có dữ liệu nhiều tuần, When bấm chuyển giữa bộ lọc `Theo tuần` (chọn `Tuần 2` hoặc `Cả tuần`) và `Theo tháng`, Then danh sách bài hẹn giờ & việc linh hoạt lọc đúng theo tuần/tháng tương ứng.
- [x] **AC-5**: Given `Tiến bộ` có nhiều nhật ký khác thời điểm, When lọc theo `Theo tuần` / `Theo tháng`, Then KPI, phân bổ 3 mức, phân tích theo biểu hiện và danh sách nhật ký (hiển thị cả `summaryText` & `stepSummaries`) cập nhật tương ứng.

## 4. Thiết kế kỹ thuật & Ranh giới

- **Shared Types**: `src/types/care.ts` (`ProblemId`, `TimeSlot`, `SlotTimeWindow`, `ChildProfile`).
- **Assessment**: `src/features/assessment/` (7 `PROBLEM_DOMAINS`, `RECOMMENDATION_RULES`).
- **Solutions**: `src/features/solutions/` (22 `LEARNING_MATERIALS`, 22 `MATERIAL_VIDEO_TESTS`, `DemoVideoStage` cho `loud-force` & `self-injury`).
- **Roadmap**: `src/features/roadmap/` (`PRESET_ROADMAPS`, `TrainingSetupWizard` 3 bước, `RoadmapView` với thanh phân đoạn 1 hàng `Theo tuần / Cả tuần / Theo tháng`, `Tuần 1..4`, lưới 7 cột `T2..CN`, modal `Chỉnh giờ`, nút `Xóa`, bỏ `Tùy chỉnh & thêm lịch`).
- **Progress**: `src/features/progress/` (lọc `Tất cả / Theo tuần / Theo tháng`, khôi phục `summaryText` & `stepSummaries`).
- **Demo Shell & Storage**: `src/features/demo-shell/` (lưu `slotTimeWindows`, `selectedPresetId`).
