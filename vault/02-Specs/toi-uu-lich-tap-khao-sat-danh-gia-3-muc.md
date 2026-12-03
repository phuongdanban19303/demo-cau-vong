# Spec: Tối ưu Lịch tập (Hẹn giờ vs Linh hoạt), Khảo sát Biểu hiện sau Học & Đánh giá 3 Mức độ

- **Trạng thái**: Implemented (đã mở rộng thêm tại [lo-trinh-co-san-nghien-cuu-va-loc-tuan-thang.md](./lo-trinh-co-san-nghien-cuu-va-loc-tuan-thang.md))
- **Ngày tạo**: 2026-12-02
- **User Stories liên quan**: [toi-uu-lich-tap-khao-sat-danh-gia-3-muc.md](../06-User-Stories/toi-uu-lich-tap-khao-sat-danh-gia-3-muc.md) (`US-01` → `US-04`)
- **Quy chuẩn áp dụng**: [AGENTS.md](../../AGENTS.md) (Rule 1–5, tối giản chữ, thân thiện mobile 375px)

---

## 1. Mục tiêu & Ngữ cảnh

Theo phản hồi thực tế trên mobile (375×667px):

1. Màn hình `Lịch tập` đang nhồi quá nhiều tầng điều khiển (`Gói: 1 tuần/1 tháng/2 tháng`, `Tiến độ 0/28 buổi`, `Chọn tuần 1–4`, `Giai đoạn 1–3`, `Mức hợp tác Tuần`) và gán cả việc sinh hoạt linh hoạt (như bữa ăn `Khay 80/20`) vào một khung giờ cố định (`Buổi Sáng`).
2. Luồng đánh giá hiệu quả đang bắt nhập 4 ô đếm `+ / -` hoặc đánh giá từng bước nhỏ, còn màn hình `Tiến bộ` trình bày quá nhiều khái niệm học thuật (`Mốc ban đầu tạm thời v1`, biểu đồ xu hướng, giai đoạn 4 tuần) khiến phụ huynh rối mắt.

Nâng cấp này thiết kế lại toàn bộ phần rèn luyện → đánh giá → phân tích tiến bộ theo đúng logic thực tế của gia đình:

1. **Khảo sát biểu hiện → Chọn khung giờ rảnh (2 bước gọn)** khi bước vào phần rèn luyện sau khi học video.
2. **Tách rõ bài `Hẹn giờ cùng con` vs `Linh hoạt trong ngày`** ngay trong mô hình `TimetableTask` và trên giao diện `Lịch tập` tối giản.
3. **Đánh giá hiệu quả chỉ còn 3 mức độ** (`Còn khó / Chưa hợp tác`, `Làm cùng bố mẹ`, `Con chủ động tốt`) + ghi chú tùy chọn.
4. **Phân tích `Tiến bộ` đi thẳng từ chính các biểu hiện đã chọn & 3 mức độ đánh giá**.

---

## 2. Yêu cầu chức năng (Functional Requirements)

- [ ] **FR-1 (Khảo sát biểu hiện & Khung giờ rảnh 2 bước gọn khi thiết lập rèn luyện)**:
  - Khi người dùng bấm `Lên lộ trình rèn luyện cùng con` từ `Học liệu` (hoặc vào `Lịch tập` khi chưa có lịch / bấm nút `Chỉnh sửa khảo sát & giờ rảnh`), mở luồng **Thiết lập luyện tập 2 bước**:
    - **Bước 1 — Khảo sát biểu hiện con đang gặp (5 nhóm vấn đề)**:
      - Hiển thị đủ cả 5 nhóm vấn đề (`PROBLEM_DOMAINS`: Giao tiếp & Xã hội, Hành vi lặp lại, Xử lý giác quan, Ăn uống & Tiêu hóa, Cảm xúc & Giấc ngủ), mỗi nhóm gồm 3 chip biểu hiện trực quan để phụ huynh chạm chọn tất cả các biểu hiện con đang gặp.
      - Hỗ trợ chọn trước gợi ý từ các video/nhóm vừa lọc ở `Học liệu` nhưng phụ huynh toàn quyền bật/tắt bất kỳ biểu hiện nào ở mọi nhóm.
    - **Bước 2 — Chọn khung giờ rảnh của gia đình (`Buổi Sáng`, `Buổi Chiều`, `Buổi Tối`)**:
      - Chọn 1 hoặc nhiều khung giờ rảnh mà bố mẹ có thể ngồi chơi/tập trực tiếp cùng con.
      - Giải thích 1 câu rõ ràng: _"Giờ rảnh chỉ áp dụng cho bài cần bố mẹ ngồi cùng con; việc ăn uống, điều hòa cảm giác giữ linh hoạt cả ngày."_
      - Bấm **`Tạo lịch luyện tập`** để sinh lịch và lưu `observedSymptoms` (`onboardingState.draftObservedSymptoms`), `selectedProblems`, `childProfile.preferredSlots` vào `FamilyState`.
- [ ] **FR-2 (Phân loại hoạt động `scheduled` vs `flexible` & Dọn gọn màn hình `Lịch tập`)**:
  - Mở rộng `TimetableTask` với thuộc tính tùy chọn `timingMode?: 'scheduled' | 'flexible'` và `symptomTags?: string[]`:
    - **`scheduled` (Việc hẹn giờ cùng con)**: Những phương pháp bắt buộc cha mẹ sắp xếp thời gian tương tác trực tiếp với con (VD: _Ú òa & chờ ánh mắt 3s_, _Bảng Quick-AAC_, _Đọc sách tranh tương tác_, _Ghép đôi tất_, _Tắt màn hình 45p trước ngủ_). Được phân bổ đúng vào `preferredSlots` (`Buổi Sáng` / `Buổi Chiều` / `Buổi Tối`) đã chọn.
    - **`flexible` (Việc linh hoạt trong ngày)**: Những việc không phụ thuộc giờ cố định mà tùy nhịp sinh hoạt thực tế do phụ huynh chủ động (VD: _Khay 80/20 & Bát không cảm ơn — áp dụng khi tới bữa ăn_, _Nối chuỗi thực phẩm Food Chaining — áp dụng trong bữa ăn_, _Nhật ký Bristol — theo dõi trong ngày_, _Góc yên tĩnh Calm Corner — khi con quá tải_, _Chuyển việc Bây giờ – Tiếp theo / Visual Timer — khi chuyển hoạt động_, _SOS Hạ nhiệt Meltdown — khi cần_). Hiển thị nhãn rõ: `Linh hoạt (trong bữa ăn / cả ngày)`, **không** ép vào khung giờ Buổi Sáng/Chiều/Tối cố định.
  - **Tinh gọn giao diện `RoadmapView` trên mobile**:
    - Gỡ bỏ khỏi màn chính: thanh gói `1 tuần / 1 tháng / 2 tháng`, `Chọn tuần 1–4`, `Giai đoạn 1–3`, `Mức hợp tác Tuần`, và bảng kéo thả tuần cồng kềnh.
    - Màn chính `Lịch tập` chỉ gồm:
      1. Header gọn + nút **`Chọn lại vấn đề & giờ rảnh`** + nút **`+ Thêm bài`**.
      2. Thanh ngày `T2–CN` (đánh dấu `Nay`).
      3. Khu 1: **Việc hẹn giờ cùng con** (hiển thị theo khung giờ rảnh đã chọn, có thẻ buổi + tên bài + nút `Bắt đầu` & `Đánh giá`).
      4. Khu 2: **Việc linh hoạt trong ngày** (hiển thị nhãn gợi ý ngữ cảnh thực tế như _Khi tới bữa ăn_, _Khi chuyển việc_, _Khi con quá tải_, nút `Bắt đầu` & `Đánh giá`).
- [ ] **FR-3 (Đánh giá hiệu quả tối giản chỉ 3 mức độ)**:
  - Trong [TaskEvaluationPanel.tsx](../../src/features/roadmap/components/TaskEvaluationPanel.tsx) (dùng ở `Lịch tập` và `Hôm nay`):
    - Thay thế bộ đếm 4 ô `+ / -` / `SessionReviewForm` rườm rà bằng đúng **3 nút mức độ rõ ràng, 1 chạm**:
      1. **`Còn khó / Chưa hợp tác`** (`supportLevel: 'not-done'`)
      2. **`Làm cùng bố mẹ`** (`supportLevel: 'prompted'`)
      3. **`Con chủ động tốt`** (`supportLevel: 'independent'`)
    - Giữ 1 ô ghi chú ngắn _(tùy chọn, không bắt buộc)_ và nút **`Lưu đánh giá`**.
    - Cập nhật `TaskEvaluationSummary` hiển thị đúng 1 badge mức độ (xanh lá / vàng / xám) + ghi chú ngắn nếu có.
    - _(Lưu ý: `sessionMeasurement.ts` / `calculateMeasurement` vẫn giữ nguyên không xóa để đảm bảo tương thích với dữ liệu hoặc test unit cấp service khác nếu có)._
- [ ] **FR-4 (Phân tích Tiến bộ đi thẳng từ Biểu hiện đã chọn & 3 Mức độ)**:
  - Đơn giản hóa [ProgressView.tsx](../../src/features/progress/components/ProgressView.tsx):
    - Gỡ bỏ các khối phức tạp gây rối trên màn chính (`Xu hướng %`, `SkillGroupProgressPanel`, `Tiến độ theo tuần & giai đoạn` / `Xem minh họa 4 tuần`, `Kết quả theo mục tiêu kỹ năng` với `Mốc ban đầu v1`).
    - Hiển thị cấu trúc 4 phần rõ ràng, dễ hiểu ngay trên mobile:
      1. **3 chỉ số tổng quan**: `Số buổi đã tập`, `Con chủ động tốt (%)`, `Số sao của con`.
      2. **Tỷ lệ 3 mức độ**: Thanh 3 màu trực quan (`Con chủ động tốt` / `Làm cùng bố mẹ` / `Còn khó / Chưa hợp tác`).
      3. **Phân tích theo biểu hiện của con**: Dựa trực tiếp vào các biểu hiện đã chọn ở khảo sát (và `problemId` của các bài đã tập): mỗi thẻ biểu hiện hiện số buổi ở 3 mức + kết luận 1 câu thực tế (`Tiến bộ rõ`, `Đang quen dần với hỗ trợ`, `Cần kiên trì thêm`, hoặc `Chưa có buổi tập nào`).
      4. **Nhật ký gần đây**: Tối đa 3–5 buổi gần nhất kèm sửa nhanh 3 mức độ.

---

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **AC-1 (Khảo sát biểu hiện + Khung giờ rảnh 2 bước)**:
  - **Given** phụ huynh chuyển sang phần rèn luyện (`Lịch tập` khi chưa thiết lập hoặc bấm `Lên lộ trình rèn luyện cùng con`), **When** thực hiện 2 bước, **Then** Bước 1 cho chọn nhiều biểu hiện thuộc 5 nhóm vấn đề của con, Bước 2 cho chọn khung giờ rảnh (`Buổi Sáng`/`Buổi Chiều`/`Buổi Tối`) kèm giải thích chỉ áp dụng cho bài hẹn giờ, và bấm `Tạo lịch luyện tập` mở màn hình `Lịch tập`.
- [ ] **AC-2 (Phân tách `Việc hẹn giờ cùng con` và `Việc linh hoạt trong ngày` + Giao diện gọn)**:
  - **Given** lịch tập vừa tạo từ biểu hiện kén ăn (`Kén ăn theo màu/vị`) và giao tiếp (`Chậm nói / nhại lời`) với khung giờ rảnh `Buổi Tối`, **When** xem `Lịch tập`, **Then** các bài như _Khay 80/20_ / _Food Chaining_ nằm trong nhóm **Việc linh hoạt trong ngày** (không bị gán cứng vào `Buổi Tối`), các bài tương tác 1-1 như _Chờ ánh mắt 3s_ nằm trong **Việc hẹn giờ cùng con** (`Buổi Tối`), và không còn thanh gói/tuần/giai đoạn rối mắt.
- [ ] **AC-3 (Đánh giá 3 mức độ 1 chạm)**:
  - **Given** phụ huynh bấm `Đánh giá` trên một bài ở `Lịch tập`, **When** modal đánh giá mở ra, **Then** chỉ hiện đúng 3 nút mức độ (`Còn khó / Chưa hợp tác`, `Làm cùng bố mẹ`, `Con chủ động tốt`) cùng ô ghi chú tùy chọn (không bắt nhập bộ đếm +/-), chọn 1 mức và bấm `Lưu đánh giá` sẽ lưu log và cộng `+1` sao.
- [ ] **AC-4 (Phân tích Tiến bộ từ Biểu hiện & 3 Mức độ)**:
  - **Given** phụ huynh đã chọn biểu hiện (VD: `Kén ăn theo màu/vị`) và đánh giá ít nhất 1 buổi tập cho biểu hiện đó, **When** mở tab `Tiến bộ`, **Then** thấy ngay số liệu 3 mức độ cho chính biểu hiện đó kèm kết luận ngắn dễ hiểu, không còn bảng mục tiêu/giai đoạn phức tạp.
- [ ] **AC-5 (Chất lượng & Kiểm thử)**:
  - `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build` đều PASS, `0` placeholder, và toàn bộ tests mới + hiện hữu liên quan PASS.

---

## 4. Thiết kế kỹ thuật & Ranh giới

- **`src/features/roadmap/`**:
  - `types/roadmap.types.ts`: thêm `timingMode?: 'scheduled' | 'flexible'`, `flexibleContext?: string`, `symptomTags?: string[]` vào `TimetableTask`.
  - `data/roadmaps.data.ts`: gắn phân loại `'scheduled' | 'flexible'` & ngữ cảnh thực tế (`Khi tới bữa ăn`, `Khi chuyển việc`, `Khi con quá tải`...) cho từng blueprint/hoạt động; thêm helper `buildTrainingPlanFromSurvey({ symptoms, preferredSlots, weekNumber, childName })`.
  - `components/TrainingSetupWizard.tsx` (mới): 2 bước gọn — Bước 1 chọn biểu hiện theo 5 nhóm vấn đề, Bước 2 chọn khung giờ rảnh (`Sáng`/`Chiều`/`Tối`).
  - `components/RoadmapView.tsx`: giao diện tối giản chia rõ 2 mục (`Việc hẹn giờ cùng con` vs `Việc linh hoạt trong ngày`), nút `Chọn lại vấn đề & giờ rảnh`, dọn bỏ thanh gói/tuần/giai đoạn rối mắt.
  - `components/TaskEvaluationPanel.tsx`: tối ưu đánh giá chỉ còn 3 mức độ (`Còn khó / Chưa hợp tác`, `Làm cùng bố mẹ`, `Con chủ động tốt`) + ghi chú tùy chọn.
- **`src/features/progress/`**:
  - `services/progressCalculator.ts`: thêm helper `buildSymptomProgressSummaries({ symptoms, selectedProblemIds, logs })` phân tích 3 mức độ trực tiếp theo từng biểu hiện/vấn đề.
  - `components/ProgressView.tsx`: hiển thị tổng quan 3 chỉ số, phân bổ 3 mức độ, thẻ phân tích từng biểu hiện và nhật ký 3 dòng gọn.
- **`src/features/demo-shell/`**:
  - `components/DemoShell.tsx` & `services/familyStateStorage.ts`: lưu/đồng bộ `observedSymptoms` + `preferredSlots` + `tasks`, mở wizard 2 bước khi chuyển từ `Học liệu` sang `Lịch tập` lần đầu hoặc khi bấm `Chọn lại vấn đề & giờ rảnh`.
