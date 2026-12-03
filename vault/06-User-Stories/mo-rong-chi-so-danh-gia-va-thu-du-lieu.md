# User Stories: Mở rộng Chỉ số Đánh giá Toàn diện & Chuỗi Thu thập Dữ liệu Ít Thao tác

- **Trạng thái**: Draft
- **Ngày tạo**: 2026-12-02
- **Spec liên quan**: [mo-rong-chi-so-danh-gia-va-thu-du-lieu.md](../02-Specs/mo-rong-chi-so-danh-gia-va-thu-du-lieu.md)
- **Tài liệu nguồn**: `docs/nghiên cứu.docx`, [progressCalculator.ts](../../src/features/progress/services/progressCalculator.ts), [feedingAnalytics.ts](../../src/features/feeding-demo/services/feedingAnalytics.ts), [care.ts](../../src/types/care.ts)

---

## 1. Chân dung người dùng (Persona)

- **Vai trò chính**: Phụ huynh lần đầu hoặc gia đình bận rộn đang đồng hành cùng trẻ tự kỷ tại nhà (qua `ParentMobileShell`).
- **Bối cảnh & Nhu cầu cốt lõi**: Hệ thống hiện đã đo rất tốt tỷ lệ **Con tự làm (%)** theo buổi tập và **Duy trì lịch (%)**, nhưng nhiều dữ liệu quan trọng đã có sẵn (loại phương thức giao tiếp, chơi trên app vs đồ thật, bỏ dở giữa chừng, tái đánh giá trước/sau) lại chưa được tổng hợp; đồng thời các mảng cốt lõi như **Ăn uống 3 cấp & Tiêu hóa Bristol**, **Giấc ngủ**, **Chuyển việc**, **Tiền đề cơn quá tải** cần cách thu nhập cực nhanh (chỉ vài giây hoặc tự động) để bố mẹ nhìn thấy bức tranh tiến bộ thật của con.

---

## 2. Danh sách User Stories

### US-01: Xem dịch chuyển trước & sau khi Tái đánh giá (0 thao tác nhập thêm)

- **Là một** phụ huynh đã làm đánh giá ban đầu và bấm _"Đánh giá lại dấu hiệu & mục tiêu"_ sau 2–4 tuần,
- **Tôi muốn** xem bảng so sánh giữa lần đánh giá đầu tiên và lần gần nhất (những dấu hiệu nào giảm từ _Thường xuyên_ xuống _Thỉnh thoảng/Không thấy khó khăn_, mức giao tiếp/hình ảnh/hỗ trợ có nâng lên không),
- **Để** thấy bức tranh thay đổi tổng thể của con qua từng giai đoạn mà không phải tự lật lại ghi chép cũ.
- **Điều kiện hoàn thành (DoD)**:
  - Khi có `>= 2` `AssessmentSnapshot` trong `assessmentHistory`, tab `Tiến bộ` tự hiển thị thẻ so sánh `Lần đầu` vs `Gần nhất` theo 8 câu quan sát và 3 mức `ChildCapabilities`.
  - Câu trả lời `Chưa quan sát` / `Chưa rõ` được tách riêng, không tính sai thành "giảm hay tăng".

### US-02: Theo dõi chuyển dịch kênh giao tiếp & mức độ chủ động dùng thẻ "Con cần..."

- **Là một** phụ huynh tập giao tiếp cho con,
- **Tôi muốn** biết trong các buổi thực hành con đang dùng kênh nào nhiều hơn (_Chạm thẻ_, _Cử chỉ_, _Chỉ tay đồ thật_, hay _Tự nói_) và con đã chủ động bấm thẻ _"Con cần..."_ bao nhiêu lần kèm tỷ lệ được người lớn hỗ trợ kịp thời,
- **Để** nhận ra con có đang tiến dần từ chạm thẻ thụ động sang chỉ tay/nói thật hay không.
- **Điều kiện hoàn thành (DoD)**:
  - Tổng hợp tự động từ trường `modality` trong `ActivitySessionLog` và danh sách `needRequests` sẵn có.
  - Hiển thị biểu đồ/thanh tỷ lệ 4 kênh giao tiếp và thống kê thẻ `Con cần...` theo chu kỳ đang chọn.

### US-03: Phân biệt tiến bộ trên màn hình và khi thực hành ngoài đời thật (Tổng quát hóa)

- **Là một** phụ huynh lo con chỉ làm đúng trên điện thoại mà không áp dụng được ngoài đời,
- **Tôi muốn** xem tỷ lệ _Con tự làm (%)_ được tách rõ giữa lượt chơi trên màn hình (`screen` / `app-assisted`) với lượt thực hành đồ thật (`real-objects` / `parent-confirmed`) và theo người đồng hành (_Bố mẹ_ / _Ông bà, cô giáo_ / _Ngoài nhà_),
- **Để** đánh giá đúng mức độ tổng quát hóa kỹ năng của con ở đời thực.
- **Điều kiện hoàn thành (DoD)**:
  - Khi có log đủ 2 loại `playMode` hoặc `companionContext`, hiển thị đối chiếu % tự làm giữa _Trên app_ vs _Đồ thật / Ngoài đời_ và theo bối cảnh đồng hành.
  - Chọn bối cảnh đồng hành là pill tùy chọn 1 chạm trong form đánh giá buổi tập, không bắt buộc.

### US-04: Phát hiện bài tập quá sức qua tỷ lệ bỏ dở và số lần thử lại

- **Là một** phụ huynh chỉnh nhịp lịch tập cho con,
- **Tôi muốn** thấy tỷ lệ buổi con hoàn thành trọn vẹn vs buổi phải dừng sớm (`stoppedEarly` / bước hay dừng) và tỷ lệ trả lời đúng ngay lần đầu trong ghép cặp (`retryCount === 0`),
- **Để** kịp thời hạ độ khó hoặc chia nhỏ bước nếu con hay bị quá tải.
- **Điều kiện hoàn thành (DoD)**:
  - Hệ thống tự lấy từ `measurement.stoppedEarly`, `stoppedStepLabel` và `retryCount` — phụ huynh không cần nhập thêm.
  - Chỉ hiển thị cảnh báo gợi ý nhẹ nhàng mang tính mô tả khi tỷ lệ dừng sớm cao.

### US-05: Đo độ êm khi chuyển hoạt động ("Bây giờ → Tiếp theo")

- **Là một** phụ huynh dùng bảng _Bây giờ → Tiếp theo_ cho con hay căng thẳng khi đổi việc,
- **Tôi muốn** biết tuần này con chuyển việc êm bao nhiêu lần (chuyển ngay hoặc chỉ cần 1 lần _"Thêm một chút"_) so với số lần kéo dài/từ chối,
- **Để** kiểm chứng phương pháp TEACCH & báo trước thực sự giúp con chuyển việc nhẹ hơn.
- **Điều kiện hoàn thành (DoD)**:
  - Tự động ghi nhận sự kiện hoàn tất hoặc bấm _"Thêm một chút"_ từ `NowNextChildCard` / `NowNextParentManager`.
  - Hiển thị tỷ lệ chuyển việc êm trên tab `Tiến bộ`.

### US-06: Theo dõi Kén ăn 3 cấp & Tiêu hóa Bristol ngay trong luồng chính

- **Là một** phụ huynh có con chọn lọc món ăn hoặc hay táo bón (`feeding-gi`),
- **Tôi muốn** khi đánh giá buổi ăn uống ngay trên tab `Hôm nay` / `Lịch tập`, tôi chạm nhanh 1 trong 3 cấp (**Con chưa ăn** / **Con đã ăn** / **Con thích ăn**) kèm chọn nhanh tình trạng đi tiêu Bristol 3 nhóm và xem báo cáo hiệu quả ngay ở tab `Tiến bộ`,
- **Để** không bị tách rời giữa luồng học demo và lịch tập hằng ngày của con, đồng thời phát hiện sớm cờ đỏ táo bón `> 2 tuần` hoặc thực đơn `< 10–15 món`.
- **Điều kiện hoàn thành (DoD)**:
  - Kết nối công thức từ `feedingAnalytics` vào `ProgressView` khi gia đình có nhóm `feeding-gi` hoặc có dữ liệu ăn uống.
  - Chọn `Con chưa ăn` vẫn tính 1 lượt tiếp xúc tích cực và cộng `+1 sao` (không trừ sao).
  - Bổ sung ghi nhận phân Bristol 1 chạm (`Cứng/Táo bón 1–2` | `Bình thường 3–4` | `Lỏng 5–7`) và số món an toàn ước lượng.

### US-07: Check-in giấc ngủ 5 giây buổi sáng & xem tương quan hành vi ban ngày

- **Là một** phụ huynh có con khó ngủ / hay bùng nổ khi mệt (`emotion-sleep`),
- **Tôi muốn** mỗi sáng trên tab `Hôm nay` chỉ mất ~5 giây chạm chọn 3 thông tin (giờ ngủ, vào giấc nhanh hay `> 30 phút`, số lần tỉnh đêm `0` / `1` / `2+`),
- **Để** theo dõi độ ổn định giờ ngủ và thấy ngày nào mất ngủ có đi kèm nhiều cơn căng thẳng hơn vào ban ngày không.
- **Điều kiện hoàn thành (DoD)**:
  - Thẻ check-in giấc ngủ chỉ xuất hiện khi gia đình có chọn nhóm/mục tiêu `emotion-sleep` (mỗi ngày 1 bản ghi, ẩn gọn sau khi lưu).
  - Tab `Tiến bộ` tổng hợp tỷ lệ đêm vào giấc `<= 20 phút`, tỷ lệ ngủ liền mạch (0 lần tỉnh đêm), độ lệch giờ ngủ, và mô tả tương quan trung thực (không suy diễn chẩn đoán).

### US-08: Ghi nhanh tác nhân cơn căng thẳng bằng chip 1 chạm & theo dõi chuỗi ngày bình an

- **Là một** phụ huynh vừa xử lý xong tình huống con căng thẳng hoặc có một ngày bình yên,
- **Tôi muốn** chọn nhanh **chip tác nhân** (_Tiếng ồn_, _Đổi việc đột ngột_, _Mệt/Đau bụng_, _Đòi không được_) ngay trong modal `SOS khẩn cấp` hoặc form quan sát — hoặc bấm 1 nút **"Hôm nay không có sự việc bùng nổ"**,
- **Để** không phải gõ văn bản dài lúc đang mệt nhưng vẫn thống kê được top tác nhân và chuỗi ngày bình an của con.
- **Điều kiện hoàn thành (DoD)**:
  - Cho phép lưu quan sát chỉ bằng chọn chip tác nhân (không ép gõ mô tả dài) và ghi nhận ngày không sự việc từ tab `Hôm nay`.
  - Tab `Tiến bộ` hiển thị chuỗi ngày bình an và top 3 tác nhân thường gặp nhất trong kỳ.

---

## 3. Luồng trải nghiệm tổng quan (3 Pha triển khai)

1. **Pha 1 (0 thao tác thêm)**: Tổng hợp dữ liệu có sẵn (`assessmentHistory`, `modality`, `NeedRequest`, `playMode`, `stoppedEarly`, `retryCount`, `NowNext`) lên `ProgressView`.
2. **Pha 2 (Ăn uống & Tiêu hóa)**: Liên thông `feedingAnalytics` (3 cấp + Bristol + số món an toàn) vào `TaskEvaluationPanel` / `ParentTodayView` / `ProgressView`.
3. **Pha 3 (Giấc ngủ & Tiền đề nhanh)**: Thêm check-in giấc ngủ 5 giây, chip tác nhân 1 chạm (`SOS` & `BehaviorObservationForm`), ngày bình an và tag người đồng hành.

---

## 4. Ràng buộc & Ghi chú UX

- Không biến ứng dụng thành bài thi chấm điểm trẻ: luôn tôn trọng phản ứng của con, không trừ sao phạt, giữ tùy chọn `"Chưa quan sát"` / `"Chưa rõ"` tách khỏi mẫu số %.
- Bảo toàn 100% dữ liệu `FamilyState` cũ trong `localStorage` (mọi trường mới đều tùy chọn/tự nâng cấp an toàn).
- Ghi rõ ranh giới hỗ trợ giáo dục tại nhà, có nhắc cờ đỏ chuyên khoa khi có dấu hiệu kéo dài.
