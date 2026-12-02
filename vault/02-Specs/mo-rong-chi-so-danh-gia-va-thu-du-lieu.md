# Spec: Mở rộng Chỉ số Đánh giá Toàn diện & Nguồn Thu thập Dữ liệu Ít Thao tác

- **Trạng thái**: Draft
- **Ngày tạo**: 2026-12-02
- **User Stories liên quan**: [mo-rong-chi-so-danh-gia-va-thu-du-lieu.md](../06-User-Stories/mo-rong-chi-so-danh-gia-va-thu-du-lieu.md) (`US-01` → `US-08`)
- **Tài liệu nguồn**: `docs/nghiên cứu.docx`, [care.ts](../../src/types/care.ts), [progressCalculator.ts](../../src/features/progress/services/progressCalculator.ts), [feedingAnalytics.ts](../../src/features/feeding-demo/services/feedingAnalytics.ts)

---

## 1. Mục tiêu & Ngữ cảnh

Hệ thống hiện tại đã có nền tảng đo lường kỹ năng tốt (`AssessmentSnapshot`, `SessionMeasurement` với `counts`/`steps`, `GoalProgressSummary` có `baselineRate` & tách phiên bản, `WeeklyStageSummary` 3 giai đoạn, `BehaviorObservation`). Tuy nhiên qua rà soát mã nguồn sau merge `73f3216`, còn **3 khoảng trống lớn**:

1. **Dữ liệu đã ghi chưa được khai thác**: `ActivitySessionLog.modality`, `playMode`, `retryCount`, `stoppedEarly`, `needRequests`, và `assessmentHistory` (nhiều snapshot) đã lưu trong `FamilyState` nhưng `ProgressView` chưa tính toán và hiển thị.
2. **Hai hệ thống kén ăn bị tách rời**: `src/features/feeding-demo/` có sẵn phân tích 3 cấp (`Chưa ăn`/`Đã ăn`/`Thích ăn`) và theo dõi Ngày/Tuần/Tháng/Năm, nhưng chưa liên kết vào `DemoShell`, `TaskEvaluationPanel` và `ProgressView` của phụ huynh.
3. **Thiếu chỉ số nền theo chứng cứ y khoa & thao tác nhập còn dài**: Chưa có đo lường chuyên biệt cho **Tiêu hóa (Bristol)**, **Giấc ngủ** (`emotion-sleep`), **Chuyển việc (`Now → Next`)**, **Bối cảnh tổng quát hóa**, và form `BehaviorObservationForm` còn yêu cầu nhập 2 ô text bắt buộc thay vì chip chọn nhanh 1 chạm.

Đặc tả này quy định kiến trúc chỉ số mới chia làm **3 pha** sao cho **ưu tiên khai thác tự động (0 thao tác thêm)** trước, và các thao tác bổ sung đều tốn **≤ 5 giây (1 chạm)**, tuân thủ nguyên tắc khích lệ tích cực và ranh giới y khoa.

---

## 2. Yêu cầu chức năng (Functional Requirements)

### Pha 1 — Tổng hợp chỉ số từ dữ liệu ĐÃ CÓ (0 thao tác nhập thêm)

- [ ] **FR-1 (`Re-assessment Delta` — Dịch chuyển trước & sau)**:
  - Khi `state.assessmentHistory.length >= 2`, tính so sánh giữa `firstSnapshot = assessmentHistory[0]` và `latestSnapshot = assessmentHistory[last]`:
    - Đối chiếu từng câu trong `OBSERVATION_QUESTIONS` có mặt ở cả 2 snapshot với đáp án hợp lệ (`often`, `sometimes`, `no-issue`; loại `not-observed` và `unknown` khỏi mẫu số thay đổi): phân loại `improvedCount` (giảm mức khó khăn theo thứ tự `often > sometimes > no-issue`), `unchangedCount`, `worsenedCount`.
    - Đối chiếu 3 trục `ChildCapabilities` (`communicationLevel`, `visualSupport`, `adultSupport`) hiển thị nhãn từ mức ban đầu → mức hiện tại.
- [ ] **FR-2 (`Communication Modality & AAC` — Kênh giao tiếp & "Con cần...")**:
  - Tổng hợp các `ActivitySessionLog` có trường `modality` trong chu kỳ đang chọn: đếm số lượt và % cho 4 giá trị `touch-card` (_Chạm thẻ_), `gesture` (_Cử chỉ_), `point-real` (_Chỉ tay đồ thật_), `spoken` (_Nói từ/cụm từ_).
  - Tổng hợp `needRequests` trong chu kỳ đang chọn: tổng số lượt trẻ tự bấm thẻ `"Con cần..."`, phân bố theo `cardId` (`rest`, `stop`, `help`, `pain`, `too-loud`), và tỷ lệ đã được người lớn phản hồi (`supportedAt` có giá trị).
- [ ] **FR-3 (`Generalization Split` — Màn hình vs Ngoài đời thật)**:
  - Từ `ActivitySessionLog` có `measurement` (hoặc `supportLevel`), tách tính `independentRate (%)`:
    - Nhóm **Trên app (`screen` / `app-assisted`)**
    - Nhóm **Ngoài đời / Đồ thật (`real-objects` / `parent-confirmed`)**
  - Hiển thị chênh lệch giữa hai bối cảnh khi cả hai đều có `>= 1` buổi hợp lệ; không gộp chung che lấp khoảng cách thực tế.
- [ ] **FR-4 (`Session Persistence & Early-Stop` — Độ bền bỉ & Quá tải trong buổi)**:
  - Tính trên tập `ActivitySessionLog` + `PendingActivitySession` trong kỳ:
    - Tỷ lệ buổi hoàn thành trọn vẹn vs buổi dừng sớm (`measurement.stoppedEarly === true` hoặc `outcomeStatus === 'stopped-early'`).
    - Liệt kê các bước hay dừng sớm (`stoppedStepLabel`) nếu có `>= 1`.
    - Với các log `match-pair` có `retryCount`: tính **Tỷ lệ đúng ngay lần đầu (%)** (`retryCount === 0` / tổng buổi `match-pair`).
- [ ] **FR-5 (`Now → Next Transition Smoothness` — Độ êm chuyển việc)**:
  - Ghi nhận nhẹ `NowNextTransitionLog` khi `NowNextPlan` hoàn tất (`completedAt`) hoặc bấm `"Thêm một chút"` (`extendedCount`):
    - Tính `smoothTransitionRate (%)` = số lần chuyển việc có `extendedCount <= 1` và hoàn tất đúng hẹn / tổng số lần chuyển việc đã ghi trong kỳ.

### Pha 2 — Liên thông Luồng Kén ăn 3 Cấp & Theo dõi Tiêu hóa Bristol (`feeding-gi`)

- [ ] **FR-6 (Đánh giá 3 cấp trong luồng chính)**:
  - Khi phụ huynh mở `TaskEvaluationPanel` (từ `ParentTodayView` hoặc `RoadmapView`) cho một nhiệm vụ có `problemId === 'feeding-gi'` (hoặc tại tab chuyên mục Ăn uống tích hợp):
    - Cho phép chọn nhanh **3 cấp độ hiệu quả bữa ăn** (`not-eaten`: _Con chưa ăn_ | `eaten`: _Con đã ăn_ | `liked`: _Con thích ăn_), ngày (`YYYY-MM-DD`) và phương pháp (`sos-6-steps` | `food-chaining` | `tray-80-20-posture` | `bristol-hydration`).
    - Chọn `not-eaten` vẫn ghi nhận 1 lượt tiếp xúc tích cực và cộng `+1 sao` khích lệ (tuyệt đối không trừ sao).
  - Hợp nhất logic tính của [feedingAnalytics.ts](../../src/features/feeding-demo/services/feedingAnalytics.ts) lên `ProgressView` (hỗ trợ lọc `Theo Ngày` | `Theo Tuần` | `Theo Tháng` | `Theo Năm` cho khối Kén ăn, hiển thị % hợp tác `Đã ăn + Thích ăn`, hiệu quả từng phương pháp và 3 trạng thái kết luận: _Cải thiện rõ rệt_ / _Đang tiến triển bước đầu_ / _Chưa cải thiện rõ_).
- [ ] **FR-7 (Theo dõi Số món an toàn & Thang Bristol 3 nhóm)**:
  - Bổ sung card/row nhập 1 chạm (chỉ hiện khi gia đình có `feeding-gi`):
    - **Thang phân Bristol gộp 3 nhóm**: `constipated` (_Cứng / Khó đi — Bristol 1–2_) | `normal` (_Mềm khuôn — Bristol 3–4_) | `loose` (_Lỏng — Bristol 5–7_).
    - **Ước lượng số món con đang ăn được (`safeFoodCount`, tùy chọn)**: mặc định nhập nhanh mốc (`< 10 món`, `10–15 món`, `> 15 món`).
  - Tự động tính số ngày phân cứng trong 14 ngày gần nhất; nếu `constipated` xuất hiện liên tiếp/kéo dài (`>= 3` lần trong 7 ngày hoặc `> 14` ngày) hoặc `safeFoodCount === '<10'`, hiển thị **nhắc cờ đỏ an toàn y khoa** khuyên trao đổi Bác sĩ Nhi tiêu hóa / Dinh dưỡng / OT-SLP.

### Pha 3 — Check-in Giấc ngủ 5 giây, Chip Tác nhân 1 Chạm & Bối cảnh Đồng hành

- [ ] **FR-8 (`SleepCheckIn` — Check-in giấc ngủ 5 giây mỗi sáng)**:
  - Chỉ hiển thị ở `ParentTodayView` khi gia đình có chọn nhóm/mục tiêu `emotion-sleep` và hôm nay chưa ghi `SleepLogEntry`.
  - Gồm 3 trường gọn: Giờ vào giường (`bedTime`, mặc định `21:30`), thời gian trằn trọc vào giấc (`sleepOnsetBracket`: `under-20` | `20-30` | `over-30`), số lần tỉnh đêm (`nightWakings`: `0` | `1` | `2+`), và giờ dậy sáng (`wakeTime`, optional).
  - Trên `ProgressView`: hiển thị **Tỷ lệ đêm vào giấc ≤ 20p (%)**, **Tỷ lệ ngủ liền mạch (0 lần tỉnh đêm) (%)**, **Độ ổn định giờ ngủ (lệch ≤ 30p)**, và thẻ **Tương quan mô tả**: so sánh tỷ lệ ngày có `BehaviorObservation (observed)` sau đêm ngủ kém (`over-30` hoặc `2+`) so với sau đêm ngủ ổn định.
- [ ] **FR-9 (Chip tác nhân 1 chạm & Chuỗi ngày bình an)**:
  - Trong `BehaviorObservationForm` và `SosSafeModal`:
    - Cho phép chọn nhanh **1+ chip tác nhân tiền đề** (`noise-sensory` _Tiếng ồn / Quá tải_, `transition` _Đổi việc đột ngột_, `physical-discomfort` _Mệt / Đau / Đầy bụng_, `denied-request` _Đòi chưa được đáp ứng_, `unknown` _Chưa rõ_), tự điền tóm tắt nếu phụ huynh không muốn gõ văn bản.
    - Nút 1 chạm trên `ParentTodayView`: **"Hôm nay không có sự việc căng thẳng"** (`confirmedNoIncidentDates`).
  - Trên `ProgressView`: hiển thị **Số ngày bình an liên tiếp & tổng ngày bình an trong kỳ**, cùng **Top 3 tác nhân tiền đề** xuất hiện nhiều nhất.
- [ ] **FR-10 (Bối cảnh người đồng hành `CompanionContext`)**:
  - Thêm pill tùy chọn 1 chạm cuối `TaskEvaluationPanel` & `SessionReviewForm`: `with-parents` (_Bố mẹ_) | `with-other-caregiver` (_Ông bà / Cô giáo_) | `outside-home` (_Ngoài nhà_).
  - Trên `ProgressView`, tách tỷ lệ `independentRate (%)` theo bối cảnh đồng hành khi có dữ liệu ở `>= 2` bối cảnh.

---

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **AC-1 (Dịch chuyển Tái đánh giá `Re-assessment Delta`)**:
  - **Given** `assessmentHistory` có snapshot 1 (`comm-speech: 'often'`, `comm-name-eye: 'often'`, `sen-noise: 'not-observed'`) và snapshot 2 (`comm-speech: 'sometimes'`, `comm-name-eye: 'no-issue'`, `sen-noise: 'often'`), **When** tính `computeReassessmentDelta`, **Then** trả về `2` dấu hiệu cải thiện, `0` xấu đi, và câu `sen-noise` từ `not-observed` được tính là mới quan sát thêm (không tính là xấu đi).
- [ ] **AC-2 (Kênh giao tiếp & "Con cần...")**:
  - **Given** có 4 `ActivitySessionLog` trong tuần gồm `2 spoken`, `1 point-real`, `1 touch-card` và 3 `NeedRequest` (`2` đã có `supportedAt`), **When** mở `ProgressView`, **Then** hiển thị `Nói: 50% (2)`, `Chỉ tay: 25% (1)`, `Chạm thẻ: 25% (1)` và `"Con cần...": 3 lượt (67% đã hỗ trợ kịp thời)`.
- [ ] **AC-3 (Tổng quát hóa Màn hình vs Ngoài đời thật & Bền bỉ)**:
  - **Given** log có 2 buổi `screen` đạt 100% tự làm và 2 buổi `real-objects` đạt 50% tự làm (trong đó 1 buổi `stoppedEarly: true`), **When** xem khối Tổng quát hóa & Độ bền bỉ, **Then** hiển thị tách riêng `Trên app: 100%` vs `Đồ thật: 50%` và `Hoàn thành trọn vẹn: 75% (1 buổi dừng sớm)`.
- [ ] **AC-4 (Chuyển việc `Now → Next`)**:
  - **Given** có 4 `NowNextTransitionLog` gồm 3 lần `extendedCount <= 1` hoàn tất và 1 lần `extendedCount: 3`, **When** tổng hợp chỉ số chuyển việc, **Then** tỷ lệ chuyển việc êm đạt `75% (3/4 lượt)`.
- [ ] **AC-5 (Liên thông Kén ăn 3 Cấp & Bristol)**:
  - **Given** nhiệm vụ `feeding-gi` được đánh giá mức `not-eaten`, **When** lưu đánh giá, **Then** tạo bản ghi `DailyFeedingOutcomeRecord`, cộng `+1 sao` khích lệ, và nếu có 3 bản ghi Bristol `constipated` trong 7 ngày hoặc `safeFoodBracket === 'under-10'`, **Then** khối phân tích hiển thị cảnh báo cờ đỏ khám chuyên khoa.
- [ ] **AC-6 (Check-in Giấc ngủ 5 giây & Tương quan)**:
  - **Given** gia đình chọn `emotion-sleep` và có 4 `SleepLogEntry` (2 đêm `over-30` đều có `BehaviorObservation` ngày hôm sau, 2 đêm `under-20` không có), **When** mở `ProgressView`, **Then** hiển thị `Vào giấc <= 20p: 50%`, `Ngủ liền mạch` tương ứng và ghi nhận mô tả tương quan giữa đêm khó vào giấc với hành vi ngày hôm sau.
- [ ] **AC-7 (Chip tác nhân 1 chạm & Ngày bình an)**:
  - **Given** phụ huynh mở `BehaviorObservationForm`, chỉ chọn nhóm `sensory` + chip `Tiếng ồn / Quá tải` (không gõ text dài) và bấm Lưu, **Then** lưu thành công không lỗi validation; **When** bấm _"Hôm nay bình an"_, **Then** cập nhật chuỗi ngày bình an trên `ProgressView`.
- [ ] **AC-8 (Tương thích ngược `localStorage` Schema & Giới hạn rỗng)**:
  - **Given** `localStorage` đang lưu `FamilyState` bản `schemaVersion: 4` cũ chưa có các trường mới (`sleepLogs`, `digestiveLogs`, `feedingOutcomeRecords`, `transitionLogs`, `confirmedNoIncidentDates`) hoặc JSON bị lỗi, **When** tải ứng dụng, **Then** khôi phục mặc định an toàn (`[]`), không trắng màn hình và toàn bộ test cũ không bị vỡ.

---

## 4. Thiết kế kỹ thuật & Ranh giới

### Kiến trúc Feature-Based & Public API

Tuân thủ `AGENTS.md` (chỉ import qua `index.ts`, alias `@/`, strict TypeScript, zero `any` / `TODO`):

- **`src/types/care.ts`**:
  - Mở rộng `BehaviorObservation` thêm `antecedentTags?: BehaviorAntecedentTag[]` (tùy chọn).
  - Thêm types dùng chung: `CompanionContext`, `SleepLogEntry`, `DigestiveLogEntry` (`BristolGroup`), `SafeFoodBracket`, `NowNextTransitionLog`.
- **`src/features/activities/`**:
  - Thêm `companionContext?: CompanionContext` (optional) vào `ActivitySessionLog`.
  - Cập nhật `SessionReviewForm.tsx` thêm pill tùy chọn 1 chạm chọn bối cảnh đồng hành.
- **`src/features/assessment/`**:
  - Giữ nguyên `AssessmentFlow` & `AssessmentSnapshot`; xuất thêm helper thuần `compareSnapshots` nếu cần qua `assessment/index.ts`.
- **`src/features/now-next/`**:
  - Bổ sung callback `onRecordTransition?: (entry: NowNextTransitionLog) => void` khi chuyển việc hoàn tất/hủy.
- **`src/features/feeding-demo/` & `src/features/roadmap/`**:
  - Xuất helper `evaluateFeedingAnalytics` qua `src/features/feeding-demo/index.ts`.
  - Mở rộng `TaskEvaluationPanel.tsx` hỗ trợ chọn nhanh 3 cấp ăn uống + tag `companionContext` khi `task.problemId === 'feeding-gi'`.
- **`src/features/progress/`**:
  - Mở rộng `progressCalculator.ts` (hoặc tách module dịch vụ thuần `behaviorAndSleepAnalytics.ts`, `reassessmentAnalytics.ts`, `sessionTelemetryAnalytics.ts` trong `src/features/progress/services/` để tránh phình to `progressCalculator.ts` và tuân thủ giữ hàm nhỏ gọn).
  - Cập nhật `BehaviorObservationForm.tsx` bổ sung chip tác nhân 1 chạm (`BehaviorAntecedentTag`).
  - Cập nhật `ProgressView.tsx` hiển thị các thẻ mới theo điều kiện (ẩn gọn các khối chưa có dữ liệu hoặc chưa chọn nhóm vấn đề liên quan để giữ UI tinh gọn cho mobile).
- **`src/features/demo-shell/`**:
  - Mở rộng `FamilyState` (`familyState.types.ts`) & runtime sanitizer (`familyStateStorage.ts`) với các mảng optional/mặc định `[]`: `sleepLogs`, `digestiveLogs`, `feedingOutcomeRecords`, `feedingSafeFoodBracket`, `transitionLogs`, `confirmedNoIncidentDates`.
  - Gắn check-in giấc ngủ 5 giây, check-in Bristol nhanh, và nút _"Hôm nay bình an"_ vào `ParentTodayView.tsx`.

### Lưu ý kế hoạch triển khai tiếp theo (`/plan`)

- Nên tách thành **3 PR / Plan nhỏ theo đúng Pha 1 → Pha 2 → Pha 3** để mỗi bước giữ diff gọn, test TDD xanh sạch từng phần và không làm quá tải màn hình `ProgressView` trên mobile.
