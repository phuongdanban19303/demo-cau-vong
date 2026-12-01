# Plan: MVP mobile phụ huynh và bé — Implementation Plan

> **For agentic workers:** Implement task-by-task using the repository's build/test/review workflow. If available, use `superpowers:executing-plans` or `superpowers:subagent-driven-development`. Every task follows Red → Green → Refactor and checkbox tracking below.

- **Trạng thái**: Approved for implementation — chưa triển khai; người thực hiện tiếp theo: Antigravity.
- **Ngày lập**: 2026-12-01.
- **Goal**: Thiết kế lại toàn bộ trải nghiệm mobile quanh đánh giá → bài phù hợp → lịch → thực hành → ghi nhận → tiến bộ, giữ Góc con và sao đổi giải trí.
- **Architecture**: Giữ React/TypeScript/Vite và engine activities/rewards hiện có. Tách state storage, điều hướng và màn hình khỏi DemoShell; registry minh bạch nối dấu hiệu với mục tiêu/học liệu/bài. Giữ nguyên document và lock lưu gia đình để không phá giao dịch thưởng.
- **Tech Stack**: React 19, TypeScript strict, Vite, Vitest, Testing Library, CSS hiện có; không thêm backend hoặc thư viện UI/router trong bản này.
- **Spec**: [mvp-mobile-phu-huynh-va-be.md](../02-Specs/mvp-mobile-phu-huynh-va-be.md).
- **Handoff**: [Prompt và trạng thái chuyển giao](./handoff-antigravity-mvp-mobile.md).

## 1. Ràng buộc và quyết định đã chốt

- Tuân thủ `AGENTS.md`: spec-first, TDD, alias `@/`, chỉ import feature qua `index.ts`, không placeholder, verify và checkpoint sau pha lớn. Đổi kiến trúc đáng kể phải có ADR.
- Người dùng đã chấp thuận plan bằng “Please implement the plan.” rồi yêu cầu Antigravity thực hiện. Không mở lại vòng hỏi duyệt thiết kế hoặc lựa chọn đã chốt nếu không có mâu thuẫn thực tế mới.
- Nhiều độ tuổi; điều chỉnh chữ/hình, số lựa chọn và sự đồng hành theo khả năng, dùng tuổi để chọn cách thể hiện phù hợp.
- Giữ đánh giá quan sát ban đầu và đánh giá lại; 5 nhóm dấu hiệu hiện có. Không dùng bảng hỏi tự xây để chẩn đoán hoặc tự cho mức độ bệnh.
- Bố mẹ ghi nhanh sau buổi; phép đo theo số lượt hoặc từng bước. Không yêu cầu thao tác mỗi lượt khi đang chơi.
- Giữ 16 hoạt động tương tác và 10 trò tự chơi; thêm ba bài chạy được trên màn hình cho giác quan, ăn uống và cảm xúc/giấc ngủ.
- Bỏ đăng nhập/đăng ký, vai trò chuyên gia/giáo viên, Hiểu con, ABC, giao diện ông bà và công cụ trình diễn khỏi flow chính. Không bỏ phần thưởng, cấu hình giải trí, thẻ nhu cầu, nghỉ và báo trước hết giờ.
- Một bé trên trình duyệt/thiết bị, lưu cục bộ; không đồng bộ tài khoản, camera hoặc AI phân tích hành vi. Phát hiện mẫu từ câu trả lời/ghi nhận và sự kiện thực sự đo được.
- Giữ thay đổi đang có trong workspace; không reset, checkout đè hoặc tự sửa lỗi ngoài phạm vi để làm xanh harness.

## 2. Flow và giao diện cần bàn giao

### 2.1. Phụ huynh mới

1. **Thông tin ban đầu**: tên gọi, tháng/năm sinh, người đồng hành, khung giờ thuận tiện; lưu nháp theo bước.
2. **Đánh giá**: dấu hiệu đang gặp, cách giao tiếp, khả năng thao tác/hình ảnh, hỗ trợ cần. Có Chưa rõ/Chưa quan sát; không điền sẵn kết quả thành công.
3. **Kết quả**: giải thích dấu hiệu → mục tiêu; chọn 1–2 mục tiêu ưu tiên. Giữ mục tiêu sức khỏe cần theo dõi riêng với mục tiêu kỹ năng có thể luyện.
4. **Học liệu**: bài phù hợp, Vì sao gợi ý, chuẩn bị và cách ghi kết quả; không buộc xem hết mới được lập lịch.
5. **Lịch xem trước**: 7 ngày, tối đa một bài/ngày mặc định, luân phiên mục tiêu; dùng thời lượng preset của bài và cho sửa ngày/buổi/thời lượng trước khi áp dụng. Không gán lịch vào các khung giờ bố mẹ chưa chọn.
6. **Buổi đầu**: chuẩn bị → tập → ghi nhận. Buổi xác nhận đầu tiên có dữ liệu hợp lệ của cùng phiên bản mục tiêu là mốc buổi đầu tạm thời.

### 2.2. Phụ huynh quay lại

- Bốn tab: **Hôm nay / Học liệu / Lịch tập / Tiến bộ**. Đánh giá lại trong Tiến bộ; sửa thông tin ban đầu và cấu hình giải trí trong menu phụ huynh, không tái tạo Hiểu con.
- Hôm nay ưu tiên buổi đang dở, bài tiếp theo, hàng chờ ghi nhận; có Góc con và Ghi nhận dấu hiệu. Không bắt phụ huynh đánh giá lại khi mở app.
- Học liệu ưu tiên nội dung phù hợp nhưng cho xem thêm; phân biệt tài liệu tham khảo với bài thực hành có thể bắt đầu.
- Lịch mặc định chọn ngày và danh sách theo buổi; thêm/đổi/xóa bằng nút, không phụ thuộc kéo thả hoặc bảng bảy cột.
- Tiến bộ tách duy trì lịch, kết quả theo mục tiêu và dấu hiệu/hành vi. Xem được từng bản ghi làm căn cứ, ngày thực hành và ngày xác nhận muộn.
- Ghi nhận dấu hiệu ngắn: điều quan sát, thời điểm/phạm vi quan sát, số lần hoặc thời lượng khi phù hợp. Có xuất hiện / đã quan sát nhưng không xuất hiện / chưa quan sát là ba trạng thái khác nhau. Không biểu mẫu tiền đề–hành vi–hậu quả.
- Khôi phục chế độ dùng gần nhất; chế độ phụ huynh mở Hôm nay. Buổi dang dở được đề nghị tiếp tục, không tự chạy.

### 2.3. Góc con và bài mới

- Màn đầu: Bài bây giờ, Tiếp theo, Chọn bài khác phù hợp, Ví sao/đổi giải trí. Thẻ nhu cầu và nghỉ luôn dễ tìm; giữ hộp xác nhận khi về Góc bố mẹ.
- Luồng: chuẩn bị cùng bố mẹ → bài → hoàn tất/nghỉ → trở về Góc con. Buổi cần xác nhận vào hàng chờ, không buộc trẻ điền form người lớn.
- Nhóm giao tiếp giữ bài lựa chọn/tương tác hiện có. Nhóm chuyển hoạt động dùng Bây giờ–Tiếp theo cùng hoạt động sinh hoạt, không suy diễn ghép tất là can thiệp hành vi lặp lại.

| ID bài mới                 | Nội dung tương tác                                                                      | Phép đo và thưởng                                                                                                           |
| -------------------------- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `sensory-rest-choice`      | Con chọn cách nghỉ: hình nghỉ, cần giúp, góc yên tĩnh; kết nối thẻ nhu cầu hiện có      | Số cơ hội con bày tỏ nhu cầu, tự làm/có gợi ý; bố mẹ xác nhận trước cộng sao                                                |
| `feeding-meal-needs`       | Trong bữa ăn con muốn nói gì: tiếp tục, nghỉ, cần giúp; phản hồi tôn trọng mọi lựa chọn | Đo bày tỏ nhu cầu, không chấm ăn nhiều hay hết đau; bố mẹ xác nhận trước cộng sao                                           |
| `emotion-bedtime-sequence` | Chuẩn bị đi ngủ: sắp xếp chuỗi hình và đi qua từng bước sinh hoạt                       | Tách kết quả sắp xếp trên màn hình và bước thực tế bố mẹ quan sát; tập màn hình ban ngày, lịch tối nhắc thực hành ngoài đời |

- Bài nhu cầu không có nhu cầu đúng/sai và không thưởng tức thời mỗi lần chạm. Bài mới có hướng dẫn bố mẹ, hình ảnh, nghỉ/tiếp tục và kết quả đầy đủ; không chỉ tạo thẻ minh họa.
- Giữ quy tắc sao: buổi bố mẹ xác nhận đủ điều kiện cộng một lần; trò tự chơi giữ cách cộng hiện hành; không trừ sao phạt; % tự làm không phải điều kiện duy nhất để khích lệ.
- Giữ đổi sao, không đủ sao, cấu hình giá/thời lượng, báo trước hết giờ, tiếp tục lượt đang chạy, kết thúc và giữ tranh vẽ.
- Mobile một cột; xanh dịu cho thao tác, vàng cho sao, minh họa cầu vồng. Chữ nội dung từ 16 px; nút phụ huynh tối thiểu 48 px, nút con tối thiểu 64 px. Mỗi màn một hành động chính; không cuộn ngang toàn trang/che nút bởi bottom bar; âm thanh có điều khiển và không tự phát.

## 3. Hợp đồng dữ liệu, phép đo và tương thích

Đặt hợp đồng dùng chung tại `src/types/care.ts` để tránh vòng import giữa assessment, activities, roadmap và progress. Mọi feature mới/cập nhật xuất API qua `index.ts`.

| Type/API                                                                    | Trách nhiệm                                                                                                                                                           |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AssessmentSnapshot`                                                        | ID, phiên bản bộ câu hỏi, câu trả lời, khả năng, dấu hiệu, thời điểm; giữ lịch sử                                                                                     |
| `GoalDefinition`, `GoalSelection`                                           | Mục tiêu, tiêu chí đạt, đơn vị đo, phiên bản, điều kiện hỗ trợ, dấu hiệu nguồn                                                                                        |
| `RecommendationRule`                                                        | Registry dấu hiệu/khả năng → goal IDs → material IDs và activity IDs; không suy ra từ thứ tự mảng                                                                     |
| `SessionMeasurement`                                                        | Discriminated union theo `mode: 'counts' \| 'steps'`; counts gồm `independent`, `supported`, `notYet`; steps có ID và trạng thái tự làm/hỗ trợ/chưa đạt/chưa quan sát |
| `MeasurementSummary`                                                        | Số đơn vị hợp lệ, tỷ lệ độc lập, tỷ lệ đạt gồm hỗ trợ hoặc `null` nếu chưa có dữ liệu                                                                                 |
| `BehaviorObservation`                                                       | Dấu hiệu, trạng thái quan sát, ngày/thời điểm, đơn vị và giá trị nếu có, phạm vi/bối cảnh; không trường ABC                                                           |
| `OnboardingState`                                                           | Bước hiện tại, dữ liệu nháp và trạng thái hoàn tất                                                                                                                    |
| `calculateMeasurement(measurement: SessionMeasurement): MeasurementSummary` | Tính từ đơn vị thực sự có cơ hội và được ghi; loại chưa quan sát, không loại lượt đã thử nhưng chưa đạt                                                               |

- `ActivitySessionLog` và `PendingActivitySession` thêm tham chiếu mục tiêu/phiên bản và measurement tùy chọn để đọc log cũ. Giữ ID và tách ngày thực hành khỏi ngày xác nhận.
- `ActivityDefinition` có metadata bài, phép đo và hỗ trợ phù hợp; hoạt động mới dùng hình lựa chọn/chuỗi hình. Giữ cách phân nhóm kỹ năng riêng với nhóm dấu hiệu; registry nối nhiều–nhiều.
- `TimetableTask` giữ tương thích các trường cũ, bổ sung mục tiêu/phiên bản và `activityId` rõ cho bài thực hành. Tài liệu chỉ tham khảo không được có nút bắt đầu bị cụt.
- Tỷ lệ độc lập = I/N; tỷ lệ đạt gồm hỗ trợ = (I + S)/N. N = 0 trả `null`; không tự chọn mức độc lập cho field trống. Ghi rõ dữ liệu một phần khi dừng sớm.
- Chỉ so cùng mục tiêu/phiên bản/độ khó/điều kiện. Tổng hợp dùng tổng tử số chia tổng mẫu số, không trung bình các tỷ lệ và không trộn mục tiêu khác đơn vị. Hiển thị tối đa một chữ số thập phân khi cần.
- Không có mốc hoặc đổi phiên bản đo thì thông báo đúng và giữ lịch sử; không suy ra hiệu quả điều trị, mức độ tự kỷ hoặc tự tuyên bố tiến bộ sau mọi buổi.
- Đánh giá lại chỉ thay lịch tương lai chưa bắt đầu sau bước xem trước và áp dụng; không xóa task hoàn thành, pending hoặc buổi đang dở.
- Giữ key `app-cau-vong-demo-state-v3`, thêm `schemaVersion: 4`, giữ các trường rewards ở root để `redeemRewardAtomically` tiếp tục đọc/ghi toàn document dưới cùng `withStorageLock`. Giữ `storage` event sync.
- Trước migration lưu snapshot một lần tại `app-cau-vong-pre-mobile-backup-v1`. Nếu đang ở showcase, phục hồi family backup trước; không lấy sao/lịch mẫu làm dữ liệu thật. Không xóa hay ghi đè bản sao đã có.
- Backup/migration thất bại thì giữ nguyên document cũ và báo chưa lưu được; không âm thầm khởi tạo state trắng. Migration idempotent. Hiểu con/ABC cũ chỉ ở snapshot; auth cũ không còn được đọc để điều hướng.
- Giữ sao, giao dịch, redemption, grant đang chạy, cấu hình, tranh vẽ, task/log/session ID, pending/resume và lịch cũ. Log cũ thiếu mẫu số chỉ là lịch sử, không tự biến thành N lượt hoặc phần trăm kỹ năng.

## 4. Các task triển khai và TDD

Với từng task: viết test Red theo assertions dưới → chạy đúng file để thấy fail vì hành vi chưa có → triển khai Green → chạy lại → refactor. Chỉ format file đã sửa. Sau pha lớn chạy `npm.cmd run verify`, ghi checkpoint rồi mới chuyển pha. Các test cũ ràng buộc UI bị loại bỏ được thay bằng hành vi mới; không xóa regression dữ liệu/thưởng để làm xanh kết quả.

### Task 1 — Hợp đồng, registry và toán kết quả

- **Files**: tạo `src/types/care.ts`, `src/features/assessment/data/recommendations.data.ts`, `src/features/activities/services/sessionMeasurement.ts`; cập nhật các type activity/roadmap và barrel exports liên quan.
- **Tests**: tạo `src/features/activities/services/sessionMeasurement.test.ts`, `src/features/assessment/recommendations.test.ts`.
- **Assertions**: 6/3/1 → 60%/90%; N=0 → null; bước chưa quan sát không thành thất bại; counts nguyên không âm; không nhận NaN/số lẻ/âm; 1/2 và 9/10 → 10/12; mọi registry ID tồn tại; dữ liệu chỉ tham khảo không giả là executable activity.
- [ ] Red: `npm.cmd run test -- src/features/activities/services/sessionMeasurement.test.ts src/features/assessment/recommendations.test.ts`.
- [ ] Green: implement `calculateMeasurement` và registry cho bài đang tồn tại. Nhóm chưa có activity chỉ trả học liệu tham khảo ở bước này; Task 3 bổ sung ba bài và ánh xạ của chúng trong cùng thay đổi, không đăng ký ID ma hoặc tạo stub rỗng.
- [ ] Refactor và kiểm tra type/public exports. Không để task ở trạng thái pass giả bằng bỏ kiểm tra ID.

### Task 2 — Storage/migration và giao dịch xác nhận

- **Files**: tạo `src/features/demo-shell/types/familyState.types.ts`, `src/features/demo-shell/services/familyStateStorage.ts`, `src/features/demo-shell/hooks/useFamilyState.ts`; cập nhật `src/features/demo-shell/components/DemoShell.tsx`.
- **Interfaces**: storage chịu trách nhiệm đọc/migrate/validate/persist document; hook là điểm dùng state thống nhất, mọi writer dùng cùng khóa. Không tạo một store sao riêng.
- **Tests**: `src/features/demo-shell/services/familyStateStorage.test.ts`; mở rộng FamilyPrivacy/FamilySchedule tests và rewards transaction tests hiện có.
- **Assertions**: dữ liệu v3, JSON hỏng, quota/backup lỗi, chạy migration hai lần, active showcase, active grant, pending/resume, hai tab ghi đồng thời; không mất field, không cộng/trừ sao lúc migrate; lỗi không ghi đè dữ liệu cũ.
- [ ] Viết/chạy Red cho migration; triển khai storage/hook; rerun Green; verify và checkpoint trước nối UI mới.

### Task 3 — Catalog hoàn chỉnh và ba bài tương tác mới

- **Files**: cập nhật `src/features/activities/data/activities.data.ts`, `types/activity.types.ts`, `components/ActivitySession.tsx`; thêm `components/NeedChoiceChildStage.tsx`, `components/VisualSequenceChildStage.tsx`; registry task 1 nối tới các ID thật.
- **Tests**: mở rộng `src/features/activities/components/ActivitySession.test.tsx`; tạo `src/features/activities/components/InteractiveLessons.test.tsx`.
- **Assertions**: ba bài có hướng dẫn, thực sự tương tác, pause/resume/reload, nhu cầu nào cũng hợp lệ, không thưởng mỗi chạm, không auto xác nhận ngoài đời; bài ngủ phân biệt mô phỏng/thực tế; catalog cũ còn đủ 16 hoạt động và 10 trò.
- [ ] Red cho các bài và referential integrity; Green cho stage/catalog; giữ engine và audio hiện có; chạy lại tests Task 1 và Task 3.

### Task 4 — Shell mobile và loại bỏ UI ngoài MVP

- **Files**: tạo `src/features/demo-shell/components/ParentMobileShell.tsx`, `src/features/demo-shell/components/ParentTodayView.tsx`; cập nhật DemoShell, `src/app/providers.tsx`, `src/styles/index.css` và App tests.
- **Interfaces**: `ParentTab = 'today' | 'materials' | 'schedule' | 'progress'`; điều hướng và active session tách khỏi dữ liệu gia đình; reuse hộp xác nhận đổi chế độ.
- **Tests**: cập nhật `src/App.test.tsx`, thêm `src/features/demo-shell/components/ParentMobileShell.test.tsx`.
- **Assertions**: bốn tab đúng nhãn, parent vào Hôm nay, không login/teacher/specialist/Hiểu con/ABC/ông bà/demo controls; auth session cũ không dựng lại workspace vai trò; giải trí và thẻ nhu cầu vẫn truy cập được.
- [ ] Red cho shell mới; Green; dọn auth provider/consumers và routes cũ chỉ khi không còn dependency cần giữ; không xóa dữ liệu để dọn màn hình.

### Task 5 — Thiết lập, đánh giá, học liệu và lịch xem trước

- **Files**: thêm `src/features/assessment/components/AssessmentFlow.tsx`, `AssessmentResultView.tsx`, `data/assessmentQuestions.data.ts`; cập nhật ProblemSelector/SolutionsView và roadmap services; tạo `src/features/roadmap/components/SchedulePreview.tsx`.
- **Interfaces**: hoàn tất đánh giá tạo snapshot bất biến và GoalSelection; registry trả danh sách đề xuất có giải thích. Chỉ nút Áp dụng lịch mới cập nhật tasks.
- **Tests**: tạo `src/features/assessment/assessmentFlow.test.tsx`, `src/features/roadmap/schedulePreview.test.tsx`; cập nhật SolutionsView tests.
- **Assertions**: lưu nháp/reload, Chưa quan sát, dấu hiệu không tự thành chẩn đoán; 1–2 mục tiêu; lịch 7 ngày tối đa một bài/ngày mặc định, đúng khung giờ đã chọn; sửa rồi áp dụng; không reset lịch cũ hoặc gán giao tiếp/lộ trình mẫu mặc định khi chưa đánh giá.
- [ ] Red → Green → Refactor; đánh giá lại giữ snapshot cũ và task đã thực hiện; verify và checkpoint.

### Task 6 — Nối Hôm nay/Lịch/Học liệu/Góc con

- **Files**: cập nhật `src/features/roadmap/components/RoadmapView.tsx`, `src/features/solutions/components/SolutionsView.tsx`, `src/features/activities/components/ChildHomeView.tsx` và parent views ở Task 4.
- **Interfaces**: cùng activity/task/goal IDs đi từ mọi điểm vào tới ActivitySession; truyền đầy đủ callback bắt đầu trong DemoShell. Lọc bài phù hợp từ registry, không ba danh mục lặp nhau trên màn con.
- **Tests**: cập nhật FamilySchedule, RoadmapView, SolutionsView và App flow tests.
- **Assertions**: bài từ cả Hôm nay, Học liệu, Lịch đều chạy; lịch bố mẹ và bài ưu tiên của con thống nhất; không bài phù hợp hiển thị empty state, không tự bịa bài; giữ pause/resume và thông báo nhu cầu trong lúc tập/giải trí.
- [ ] Red → Green; bài tham khảo có hành động xem rõ ràng, không nút tập chết; kiểm tra màn con không có form/hướng dẫn quản trị của phụ huynh.

### Task 7 — Ghi nhanh, quan sát dấu hiệu và Tiến bộ

- **Files**: tạo `src/features/activities/components/SessionReviewForm.tsx`, `src/features/progress/components/BehaviorObservationForm.tsx`; cập nhật ActivitySession, `src/features/progress/services/progressCalculator.ts`, ProgressView và store ở Task 2.
- **Interfaces**: xác nhận session dưới lock ghi measurement/log, cập nhật task, xóa pending và cộng sao một lần; sửa log cùng ID không thưởng lại. Không lấy số lần nhấp làm số lượt độc lập ngoài đời.
- **Tests**: thêm `SessionReviewForm.test.tsx`, `BehaviorObservationForm.test.tsx`, `src/features/progress/services/progressCalculator.test.ts`; cập nhật App/reward/pending regression.
- **Assertions**: 4/10 → 6/10 = +20 điểm phần trăm; mẫu số thay đổi tổng hợp đúng; thiếu mốc, N=0, dừng sớm, đổi phiên bản, log legacy; phân biệt ngày thực hành/xác nhận; nguồn quan sát; không coi ngày không ghi là không có hành vi; chỉnh bản ghi cập nhật số liệu không nhân đôi sao.
- [ ] Red → Green → Refactor; verify/checkpoint; mở từng điểm biểu đồ thấy được bản ghi nguồn và cỡ dữ liệu.

### Task 8 — Mobile QA, review và bàn giao

- **Files**: chỉnh các component/CSS thuộc flow trên; cập nhật integration tests và tài liệu checkpoint. Không tạo test mirror implementation hoặc hạ ngưỡng để né regression.
- **Tests**: `npm.cmd run verify`; kiểm tra browser thực tế tại 360/390/430 px và dùng được từ 320 px; desktop vẫn dùng được. Test toàn chuỗi người mới, người quay lại, đổi chế độ, xác nhận muộn, đổi sao, cảnh báo hết giờ và reload.
- [ ] Kiểm tra tương phản/nhãn/nút, bottom safe area, nội dung dài, trạng thái rỗng và chưa lưu được; không overflow ngang.
- [ ] Rà soát alias/barrel, type safety, feature isolation, placeholder, các đường dẫn còn sót tới auth/Hiểu con/ABC. Giữ nội dung an toàn cần thiết trong học liệu.
- [ ] Verify cuối, checkpoint đầy đủ, lưu Supermemory nếu kết nối thực sự khả dụng; báo không khả dụng nếu không có, không làm việc đó thành blocker.
- [ ] Báo cáo thay đổi, file chính, test/browser evidence và giới hạn thật. Không tuyên bố MVP đã được thẩm định lâm sàng.

## 5. Review focus và tổ chức thực thi

| Điều dễ sai                                                                          | Test/task phải bảo vệ                                                    |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| Vào/thoát showcase hoặc migrate khi đang đổi thưởng                                  | Task 2: phục hồi gia đình, backup, cùng lock/document, giữ hạn grant     |
| Ghi số lượt trống/âm/NaN hoặc tự chọn independent                                    | Task 1 và 7: validate, null, không prefill thành công                    |
| Reload/chuyển chế độ khi có buổi đang dở hoặc chờ xác nhận                           | Task 2/3/6/7: giữ session ID, snapshot, pending, reward dedup            |
| Đổi câu hỏi/mục tiêu/độ khó và xác nhận buổi cũ muộn                                 | Task 5/7: snapshot/version, ngày thực hành, không so sai hoặc reset lịch |
| Quan sát ít hơn tạo cảm giác hành vi giảm, hoặc kết quả màn hình giả thành ngoài đời | Task 7: phạm vi, trạng thái thiếu dữ liệu, provenance và nhãn rõ         |

- Thực thi Task 1–3 theo hợp đồng liên quan; không giữ test referential integrity đỏ qua checkpoint. Task 3 mới đăng ký bài mới vào registry khi các bài thực sự chạy được.
- Sau khi hợp đồng/state ổn định, có thể giao việc UI độc lập cho agent riêng với ownership file rõ; một agent giữ DemoShell/store để tránh xung đột.
- `research` khảo sát dependency/call-sites; `browser` kiểm thử mobile; `test-runner` chạy harness và tóm tắt; `code-reviewer` rà diff. Dùng khả năng có thật của Antigravity, không phụ thuộc tên tool Codex.
- Giữ tiếng Việt trong sản phẩm. Không bổ sung chức năng ngoài plan. Không hỏi lại các lựa chọn đã chốt, chỉ nêu blocker mới có bằng chứng và tiếp tục các task không bị ảnh hưởng.
