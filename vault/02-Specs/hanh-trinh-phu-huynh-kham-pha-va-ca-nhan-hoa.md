# Spec: Hai hành trình phụ huynh — khám phá đến đồng hành

- **Trạng thái**: Implemented — Code, Verify Harness (`53/53` files, `233/233` tests, `build`) & Live Chrome DevTools E2E (`360x800`, `390x844`, `768x1024`, `1280x800`, `0` console error, 8 screenshots) PASS.
- **Ngày tạo**: 2026-12-03
- **User Stories**: [Khám phá và cá nhân hóa](../06-User-Stories/hanh-trinh-phu-huynh-kham-pha-va-ca-nhan-hoa.md)
- **Plan**: [Kế hoạch triển khai](../05-Plans/plan-hanh-trinh-phu-huynh-kham-pha-va-ca-nhan-hoa.md)
- **ADR**: [Trạng thái hành trình và dữ liệu theo workspace](../03-Decisions/ADR-002-Parent-Journey-And-Local-Workspaces.md)

## 1. Mục tiêu, phạm vi và lựa chọn thiết kế

Cho phụ huynh khám phá và học trước khi quyết định dùng app; thu thập thông tin từng bước; lập lịch sau khi đủ dữ liệu và được phụ huynh xác nhận. Tách ba trục: phiên đăng nhập, hành trình gia đình và mức sẵn sàng lập kế hoạch.

### Đã được xác nhận trong trao đổi

- Khách và người đã đăng nhập nhưng chưa đủ hồ sơ có bộ tab khám phá riêng.
- Học liệu được sử dụng trước khi hoàn thiện hồ sơ.
- Hai hành trình chính: đang tìm hiểu biểu hiện và đã có đánh giá chuyên môn; thêm Chưa rõ như lựa chọn giúp bắt đầu.
- Khách điền nháp trước, đăng nhập sau.
- Chỉ thực hiện demo frontend, đăng nhập demo và lưu trên trình duyệt.

### Phương án đã cân nhắc

| Phương án                                  | Lợi ích / đánh đổi                                                | Kết luận                                          |
| ------------------------------------------ | ----------------------------------------------------------------- | ------------------------------------------------- |
| Trang chủ khám phá + học liệu mở + hỏi dần | Có giá trị trước nhập liệu; cần trạng thái rõ để chuyển giao diện | Hướng đã thống nhất trong trao đổi                |
| Bắt buộc chọn mối quan tâm ngay đầu        | Đi nhanh tới chủ đề nhưng tạo rào cản trước khám phá              | Chọn chủ đề là tùy chọn trong Học liệu / Hiểu con |
| Hội thoại trợ lý làm luồng chính           | Tự nhiên nhưng khó sửa câu trả lời và kiểm thử tính đầy đủ        | Không triển khai trong đợt này                    |

### Mặc định do bản thiết kế đề xuất

- Một hồ sơ bé cho mỗi workspace; hai tài khoản demo trống ban đầu, A và B. Không yêu cầu email, mật khẩu hay OTP; chọn tài khoản trên màn có nhãn Đăng nhập demo.
- Giữ toàn bộ học liệu hiện có mở cho khách; không thêm paywall, CMS, AI chẩn đoán, OCR, tải giấy khám, backend, thông báo đẩy hoặc đồng bộ thiết bị.
- Nội dung hiện tại là bài minh họa động/thuyết minh, không giả là video chuyên gia có nguồn phát thật.
- Giá trị số, quy tắc popup, điều kiện sẵn sàng và migration bên dưới là mặc định bàn giao, không phải kết luận y khoa.

## 2. Hiện trạng và phần tài liệu được thay thế

- `App` → `DemoShell`; Home-first đã có. Home đang render riêng, chưa có bottom nav.
- `ParentMobileShell` có Hôm nay / Học liệu / Lịch tập / Tiến bộ. Cờ `onboardingState.completed` đang ẩn nav và chặn thư viện đầy đủ.
- `AssessmentFlow` chỉ nhập tên/năm sinh tùy chọn. `completed` không thể dùng làm điều kiện đủ thông tin hoặc có kế hoạch.
- Có 22 học liệu trong `solutions`, 7 nhóm `ProblemId`, tìm kiếm/lọc, bài minh họa, thẻ và quiz. `DemoVideoStage` chưa có URL video thật.
- `SolutionsView` có thể suy chủ đề từ việc xem bài/quiz để khởi tạo lịch. Cần thay lối tắt này bằng luồng xác nhận nhu cầu và mục tiêu.
- Chưa có module auth. `FamilyState` schema 4 đang dùng một khóa chung `app-cau-vong-demo-state-v3`; không có chủ sở hữu tài khoản.
- Thay thế quy định bỏ login/Hiểu con trong spec MVP cũ, onboarding hai trường như điều kiện mở app, và lối tạo lịch từ quiz. Giữ Home-first, UI 2D, Góc con, SOS, lịch sử, phần thưởng và các bảo vệ dữ liệu đang có.

## 3. Trạng thái và điều hướng

### 3.1 Ba trục độc lập

| Trục         | Giá trị                                                           | Ý nghĩa                                                      |
| ------------ | ----------------------------------------------------------------- | ------------------------------------------------------------ |
| Phiên        | Khách / Demo A / Demo B                                           | Chọn workspace dữ liệu; không biểu thị tình trạng của bé     |
| Hành trình   | Chưa chọn / Đang tìm hiểu / Đã được đánh giá / Chưa rõ            | Điều chỉnh nội dung và cách hỏi; phụ huynh tự chọn, được sửa |
| Mức sẵn sàng | Khám phá / Có gợi ý học liệu / Đủ dữ liệu xem lịch / Đã kích hoạt | Tính từ dữ liệu thực và hành động xác nhận                   |

Không tự đặt nhãn chẩn đoán hoặc mức độ từ câu trả lời, bài xem, quiz hay lựa chọn hành trình.

### 3.2 Bộ tab

| Trạng thái                                                  | Tab                                         | Điểm vào mặc định                        |
| ----------------------------------------------------------- | ------------------------------------------- | ---------------------------------------- |
| Khách mới; khách điền dở; khách đủ thông tin chưa kích hoạt | Trang chủ / Học liệu / Hiểu con / Tài khoản | Trang chủ                                |
| Đã đăng nhập demo nhưng chưa kích hoạt kế hoạch             | Trang chủ / Học liệu / Hiểu con / Tài khoản | Giữ điểm đang làm; vào mới thì Trang chủ |
| Đã lưu và xác nhận kế hoạch                                 | Hôm nay / Học liệu / Lịch tập / Tiến bộ     | Hôm nay; refresh giữ tab hợp lệ          |

- Đủ hồ sơ hoặc đăng nhập không tự đổi tab. Chỉ đổi sau khi ghi thành công kế hoạch đã xác nhận.
- Khu đồng hành có avatar/header mở Tài khoản, Hiểu con và Trang chủ khám phá. Khám phá có nút Về Hôm nay và vẫn dùng bộ tab đồng hành.
- Hiểu con luôn sửa được qua header khi đã kích hoạt; sửa nháp không tự xóa lịch hoặc hạ giao diện về khám phá.
- Hỗ trợ Góc con qua header như hiện tại. Trong khám phá, đây là trải nghiệm mẫu; không tự khởi tạo lịch cá nhân.
- Giữ lối SOS hiện có; popup thu thập thông tin không xuất hiện trong SOS hay Góc con.
- Khi chưa kích hoạt kế hoạch, Góc con mở trong sandbox chỉ ở bộ nhớ, khởi tạo trống mỗi lần vào. Mọi sao, đổi thưởng, hình vẽ, need request, pending/paused session và log của sandbox không ghi vào guest/account thật và không chuyển sang tài khoản. Hiển thị Trải nghiệm mẫu / Không lưu vào hồ sơ; rời sandbox hủy dữ liệu mẫu, trở lại đúng màn phụ huynh trước đó. Gia đình legacy/đã kích hoạt vẫn dùng Góc con thật như trước.
- Khi tab lưu cũ không thuộc bộ tab hiện tại, chuẩn hóa về Trang chủ hoặc Hôm nay tương ứng.

## 4. Đặc tả giao diện và hành vi từng màn

Luồng màn hình tổng quát:

```mermaid
flowchart TD
  A[Trang chủ khám phá] --> B[Học liệu mở]
  A --> C[Hiểu con]
  B --> C
  C --> D{Gia đình đang ở đâu?}
  D --> E[Đang tìm hiểu: quan sát từng bước]
  D --> F[Đã được đánh giá: dùng thông tin có sẵn]
  D --> G[Chưa rõ: khám phá và bổ sung dần]
  E --> H{Đủ dữ liệu đã xác nhận?}
  F --> H
  G --> H
  H -->|Chưa| C
  H -->|Đủ| I[Xem đủ kế hoạch và chỉnh lịch]
  I --> J{Đã chọn tài khoản demo?}
  J -->|Chưa| K[Đăng nhập và xử lý bản nháp]
  K --> I
  J -->|Rồi| L[Xác nhận lưu và bắt đầu]
  L -->|Ghi thành công| M[Hôm nay / Học liệu / Lịch tập / Tiến bộ]
```

### 4.1 Shell và quy chuẩn chung

- Tái sử dụng palette, font, card, icon và minh họa 2D hiện có. Không dựng một hệ giao diện mới hoặc dùng stock photo lệch phong cách.
- Header: linh vật/tên app, trạng thái tài khoản hoặc avatar; các lối Góc con/SOS có thứ bậc phụ. Không hiển thị sao thưởng như thành tích đã có của khách mới.
- Mobile 360–430 px: một cột, nav 4 mục cố định dưới, nội dung có khoảng đệm đáy gồm safe-area. Tablet từ 768 px: grid hai cột; desktop từ 1024 px: khung tối đa 1200 px, grid tối đa ba cột, cùng cấu trúc điều hướng.
- Thẻ danh sách: một ảnh, tiêu đề tối đa 7 từ và mô tả tối đa 12 từ. Nội dung chi tiết được mở khi chạm. Tên học liệu gốc dài được giữ trong màn chi tiết, có `displayTitle` ngắn cho thẻ.
- Nút chạm tối thiểu 44×44 CSS px; có focus nhìn thấy, label cho input, không chỉ dùng màu báo trạng thái; tôn trọng reduced motion; không tự phát tiếng hoặc tự chạy carousel.
- Bottom sheet/modal có tên truy cập, giữ focus bên trong, Escape/Đóng đóng được và trả focus về điểm mở. Tab chính vẫn hiện khi điền nhóm thông tin; modal không che lối thoát vĩnh viễn.

### 4.2 Trang chủ khám phá

Thứ tự dọc cố định:

1. Hero 2D: **Đồng hành cùng con**; mô tả **Tìm hiểu, học thử, chia sẻ dần**; CTA chính **Khám phá học liệu**, phụ **Chia sẻ về con**.
2. Thẻ theo tiến trình: chưa điền → **Bắt đầu hiểu con**; điền dở → **Tiếp tục chia sẻ** với tên nhóm thiếu tiếp theo; đủ → **Xem kế hoạch gợi ý**. Không hiện % giả hoặc đồng hồ ép thời gian.
3. **Học liệu để bắt đầu**: bốn bài lấy từ catalog thật; Xem tất cả mở tab Học liệu.
4. **Chủ đề bạn quan tâm**: chip theo 7 nhóm hiện có, tên dễ hiểu. Chạm chỉ lọc học liệu, không tự ghi nhận dấu hiệu của trẻ.
5. **Kiến thức cho gia đình**: tối thiểu ba thẻ có nội dung thật, tóm tắt ngắn và nguồn; dành nhãn Tin tức cho bài thực sự có nguồn/ngày công bố. Không ghi Mới nhất nếu không có cơ chế cập nhật.
6. **Tiếp tục học** chỉ xuất hiện khi có lịch sử học. Chưa có thì ẩn thay vì sinh dữ liệu mẫu của người dùng. Xếp bài chưa hoàn thành theo lần mở gần nhất; CTA Mở lại bài mở từ đầu, không hứa resume đúng chương.

Khác biệt theo hành trình: đang tìm hiểu ưu tiên nội dung quan sát và hiểu quy trình đánh giá; đã được đánh giá ưu tiên hướng dẫn sử dụng thông tin sẵn có và học theo mục tiêu; chưa chọn/chưa rõ dùng nội dung tổng quan. Tất cả có thể xem mọi chủ đề.

Phác thảo mobile:

```text
[Linh vật / App Cầu Vồng]       [Tài khoản]
[Minh họa 2D + Đồng hành cùng con]
[Khám phá học liệu] [Chia sẻ về con]
[Tiếp tục chia sẻ → Khả năng hiện tại]
Học liệu để bắt đầu                 [Xem tất cả]
[Ảnh + bài học] [Ảnh + bài học]
Chủ đề bạn quan tâm                 [Các chip]
Kiến thức cho gia đình              [Các thẻ]
------------------------------------------------
Trang chủ | Học liệu | Hiểu con | Tài khoản
```

### 4.3 Học liệu mở

- Mở trực tiếp toàn bộ catalog hiện có, không yêu cầu tên bé, năm sinh, login hoặc quiz để xem bài.
- Bộ lọc: Tất cả / Theo chủ đề / Đã lưu. Có tìm kiếm tiêu đề/chủ đề và trạng thái rỗng với nút Xóa bộ lọc.
- Nhãn theo dữ liệu: **Khám phá** khi chưa có thông tin; **Theo mối quan tâm** khi chỉ có chủ đề do phụ huynh chọn; **Theo thông tin đã chia sẻ** khi có khả năng/quan sát được xác nhận. Không ghi Phù hợp nhất hoặc khẳng định hiệu quả.
- Thẻ: ảnh 2D, tên ngắn, hình thức bài, thời lượng catalog, trạng thái Đã xem/Đang học và nút lưu. Không bịa phần trăm xem.
- Chi tiết: mục đích, nội dung minh họa hiện có, các bước, nên làm/cần tránh, thẻ, ghi chú về điều kiện sử dụng lấy từ nội dung thật. Không tự thêm giới hạn tuổi hay tuyên bố chuyên môn không có nguồn.
- Ghi rõ **Bài minh họa** cho player SVG/TTS. Nếu chưa có video thật thì không đặt nút phát video chuyên gia, ảnh thumbnail giả hoặc thời lượng mô phỏng như độ dài video thực.
- Quiz là câu hỏi củng cố kiến thức của bố mẹ, được bỏ qua; kết quả không đánh giá trẻ và không mở khóa quyền tạo lịch.
- Sau bài có câu hỏi **Nội dung có gần nhu cầu?**: Có / Chưa phù hợp / Chưa rõ; chọn là tùy chọn, sửa được. Chỉ ảnh hưởng gợi ý khám phá, không tự gán concern/khả năng/mục tiêu.
- CTA **Tìm gợi ý cho con** mở đúng nhóm thiếu trong Hiểu con hoặc màn xem kế hoạch nếu đã đủ. Loại bỏ fallback gán communication/repetitive từ lịch sử xem.
- Trang chủ và thư viện mở cùng một component bài và cùng callback lưu tiến trình; tránh một bài có hai lịch sử.
- Lưu `materialLastOpenedAt` theo ID cùng viewed/completed/passed; Đang học nghĩa là đã mở nhưng chưa hoàn thành. Không lưu timestamp/chương giả hoặc suy hoàn thành từ việc đóng sheet. Khi nhập bản nháp, chuyển metadata này cùng workspace.
- Không bật phiên luyện tập ghi thưởng/nhật ký từ bài xem thử. Nếu mở Góc con mẫu, phải ghi rõ Trải nghiệm mẫu, không tạo task/goal cá nhân.

### 4.4 Hiểu con: chọn hành trình và điền dần

Màn tổng quan có năm nhóm; mỗi nhóm Chưa bắt đầu / Đang bổ sung / Đã hoàn thành, CTA tiếp tục phần thiếu. Tiến độ là số nhóm hợp lệ trên 5, không tính nhãn Đã được đánh giá hay giá trị mặc định là câu trả lời.

| Nhóm                   | Dữ liệu / hành vi                                                                                                |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------- |
| 1. Về gia đình và bé   | Chọn hành trình; tên gọi tùy chọn; năm sinh; tháng sinh tùy chọn; người đồng hành tùy chọn                       |
| 2. Điều đang quan tâm  | Chọn một hoặc nhiều `ProblemId`; có Chưa rõ chưa ánh xạ thành concern; mọi chủ đề đều có nội dung để khám phá    |
| 3. Khả năng hiện tại   | Cách giao tiếp, hỗ trợ hình ảnh và mức đồng hành; tái sử dụng options hiện có, có Chưa rõ                        |
| 4. Mục tiêu ưu tiên    | Chọn 1–2 mục tiêu kỹ năng có trong catalog dựa trên nhu cầu đã xác nhận; xem/sửa và xác nhận, không tự chọn ngầm |
| 5. Thời gian đồng hành | Chọn sáng/trưa/chiều/tối, khoảng bắt đầu/kết thúc và xác nhận; tái dùng cấu trúc lịch hiện tại                   |

- Mỗi màn nhóm tối đa ba câu hỏi hiển thị đồng thời. Có Lưu và tiếp tục / Để sau. Chọn chip có phản hồi ngay, giữ IME tiếng Việt.
- Lưu bản nháp sau mỗi thay đổi; chỉ hiển thị Đã lưu khi ghi storage thành công. Lỗi storage giữ trạng thái trong bộ nhớ, thông báo Chưa lưu được trên thiết bị và cho thử lại; không giả đã đồng bộ.
- Năm sinh là số nguyên từ 1900 đến năm hiện tại; không giữ max 2026 hardcode. Đây là kiểm tra dữ liệu, không xác nhận catalog phù hợp mọi độ tuổi. Khi nội dung không có căn cứ điều chỉnh theo tuổi, UI không tuyên bố đã cá nhân hóa theo tuổi.
- Khoảng giờ định dạng HH:mm, bắt đầu trước kết thúc trong cùng ngày; ít nhất một khoảng, không cho trùng/chồng các khoảng đã chọn. Các giá trị mặc định chỉ là gợi ý, phải được phụ huynh xác nhận.
- Chưa rõ và bỏ trống vẫn lưu được, vẫn học được; không coi là đủ để tạo lịch riêng.

**Nhánh đang tìm hiểu / chưa rõ:** giải thích câu hỏi là quan sát để hỗ trợ lựa chọn nội dung. Cho xem các câu quan sát hiện có theo mối quan tâm; có Chưa quan sát/Chưa rõ. Không tạo điểm nguy cơ hoặc kết luận có/không tự kỷ. Dữ liệu quan sát là nguồn bổ sung, không ép làm hết mới được học.

**Nhánh đã được đánh giá:** CTA **Dùng thông tin đã có** mở các trường tương ứng của năm nhóm, cho điền trực tiếp. Có tùy chọn ngày đánh giá, đơn vị/chuyên gia và tóm tắt bố mẹ nhập (tối đa 2000 ký tự); nguồn ghi **Phụ huynh cung cấp**. Mục tiêu đã được chuyên gia trao đổi được phụ huynh ánh xạ và xác nhận với mục tiêu có trong catalog. Không phân tích tự động tóm tắt, không yêu cầu tài liệu xác minh, không hỏi lại câu đã có dữ liệu hợp lệ. Nếu mục tiêu chuyên gia không có trong catalog, giữ ghi chú và báo catalog chưa hỗ trợ; không tự thay bằng mục tiêu khác.

Đổi hành trình chỉ đổi hướng dẫn và câu hỏi gợi ý, giữ dữ liệu đã nhập. Những trường chung phải xem và sửa lại được.

**Tác động của khả năng trong demo:** dùng ba câu trả lời đã xác nhận để hiển thị khối Thông tin đồng hành trong preview, gồm cách giao tiếp, hỗ trợ hình ảnh và mức người lớn cùng tham gia. Các giá trị dùng nhãn từ options hiện có, ghi rõ Phụ huynh cung cấp. Gắn tóm tắt này vào ghi chú task để phụ huynh xem lúc thực hiện. Việc chọn/rank mục tiêu vẫn theo nhu cầu và mục tiêu phụ huynh xác nhận; không tự sáng tác quy tắc độ khó/điều trị từ khả năng hoặc tuổi.

### 4.5 Popup và lời mời theo ngữ cảnh

- Nội dung: **Bạn muốn hỗ trợ con điều gì?**; lựa chọn theo chủ đề và Chưa rõ; CTA Chia sẻ thêm / Để sau. Chủ đề chọn trong popup chỉ lưu thành concern sau khi phụ huynh bấm xác nhận; chuyển sang nhóm tương ứng trong Hiểu con.
- Chỉ xét tự mở sau khi phụ huynh đóng một bài đã hoàn thành, hoặc đóng bài viết đã bấm Đã đọc, và trở về Trang chủ/Học liệu.
- Không mở lúc vào app, không dựa timer đếm giây, không mở trong player/quiz/form/login/SOS/Góc con, không mở chồng modal.
- Tối đa một popup tự động trong một phiên tab trình duyệt; đóng bằng X, Escape hoặc Để sau đều hoãn 72 giờ theo workspace. Việc người dùng tự mở Hiểu con không bị giới hạn này.
- Trả lời rồi ngừng ở bước sau vẫn tính đã mời trong phiên; chuyển sang nhắc tiếp tục bằng thẻ. Tắt popup khi đủ dữ liệu hoặc có kế hoạch; tùy chọn Không nhắc tự động nữa nằm trong Tài khoản.
- Nếu popup được hoãn bởi modal khác, bỏ lượt sự kiện đó, không tự bật bất ngờ sau này. CTA nội tuyến luôn khả dụng.

### 4.6 Tài khoản và lưu bản nháp

- Khách thấy **Đăng nhập demo**, **Chỉ lưu trên trình duyệt này**, trạng thái bản nháp và nút xóa dữ liệu khách có xác nhận.
- Màn đăng nhập có hai nút Demo A / Demo B; mỗi tài khoản một hồ sơ bé, ban đầu trống; không tạo form đăng ký, mật khẩu giả hay thông báo đã lưu lên máy chủ.
- Tài khoản đang đăng nhập thấy tên demo, thông tin lưu cục bộ, mở Hiểu con, tắt lời mời, đăng xuất và xóa dữ liệu workspace đang chọn có xác nhận.
- Khách được xem trước kế hoạch mà chưa login. CTA **Lưu và bắt đầu** yêu cầu chọn tài khoản demo, giải quyết bản nháp rồi quay lại màn xác nhận. Login ở tab Tài khoản chỉ quay về công việc đang làm, không tự kích hoạt kế hoạch.
- Khi tài khoản đích chưa có dữ liệu: hỏi Dùng bản nháp hiện tại / Bắt đầu trống. Khi có dữ liệu: hỏi Tiếp tục hồ sơ tài khoản / Thay bằng bản nháp; thay cần bước xác nhận có tóm tắt và backup trước khi ghi. Không tự trộn hai hồ sơ bé.
- Được coi là đã có dữ liệu khi có câu trả lời/stage/thông tin bé do người dùng nhập, mục tiêu, tóm tắt chuyên môn, lịch sử học/lưu bài/feedback, lịch/log/phiên, tranh, sao/thưởng hoặc thiết lập khác mặc định. Chỉ thay đổi tab, activeMode, schema hay ngày khởi tạo không tạo hồ sơ có dữ liệu. Giá trị mặc định không được xem là nhập liệu.
- Chỉ khi chọn dùng/thay bằng bản nháp mới chuyển toàn bộ workspace khách sang tài khoản: hồ sơ, học liệu, câu trả lời và các dữ liệu cũ thuộc cùng gia đình; giữ ID. Ghi đích thành công rồi mới reset khách; thất bại giữ nguyên nguồn và phiên cũ.
- Giao dịch chuyển dùng journal và một khóa ghi chung cho toàn bộ writer gia đình/session. Backup nguồn/đích/session, ghi journal prepared, ghi đích, ghi session mới, ghi guest trống, rồi đánh dấu journal committed. Lỗi trước committed phục hồi cả ba giá trị ban đầu; nếu phục hồi cũng lỗi, giữ journal và chặn nội dung riêng cho tới khi phục hồi được. Khi khởi động, prepared được rollback; committed được redo idempotent theo bản after rồi dọn journal. Lỗi dọn journal sau committed không biến giao dịch thành thất bại. Không khóa lồng nhau vì fallback IndexedDB có thể deadlock.
- Đăng xuất đưa về workspace khách; không sao chép dữ liệu tài khoản ra khách. Chuyển A sang B không mang dữ liệu A. Xóa dữ liệu không xóa workspace khác hoặc backup của workspace khác.
- Reset guest sau chuyển hoặc xóa dữ liệu phải ghi record schema 5 trống, không `removeItem` khóa workspace; nhờ vậy dữ liệu legacy không được migrate lại. Khi người dùng chủ động xóa guest, dọn cả nguồn/backup legacy thuộc guest sau khi ghi record trống thành công; nếu chưa dọn hết phải báo chưa xóa hoàn toàn. Khôi phục backup chỉ khi được người dùng chủ động yêu cầu, không tự chạy sau reset.
- Một phiên demo dùng chung giữa các tab; sự kiện đăng xuất/chuyển tài khoản phải đóng nội dung riêng đang mở và tải workspace đúng, không tiếp tục ghi bằng khóa tài khoản trước.
- Reader lúc khởi động hoặc nhận storage event phải chờ coordinator và lấy session + dữ liệu workspace thành một snapshot nhất quán trong lock, sau recovery; không publish UI từ các event trung gian của giao dịch prepared. Nếu không đọc/phục hồi được, ẩn nội dung riêng và hiện trạng thái thử lại. Bỏ kết quả đọc cũ nếu đã có session/mutation mới hơn.

### 4.7 Gợi ý và kích hoạt kế hoạch

**Gợi ý học liệu theo mối quan tâm:** cần ít nhất một chủ đề phụ huynh tự chọn; không cần năm sinh, login hoặc hoàn tất quan sát.

**Đủ dữ liệu xem lịch:** tất cả điều kiện sau phải đúng, áp dụng như nhau cho hai hành trình:

1. Đã chọn hành trình, kể cả Chưa rõ.
2. Năm sinh hợp lệ và nhóm Về bé được phụ huynh xác nhận.
3. Có ít nhất một nhu cầu được xác nhận, không lấy từ lịch sử xem.
4. Ba trường khả năng có giá trị cụ thể khác unknown và nhóm này đã được xác nhận.
5. Chọn và xác nhận 1–2 mục tiêu `category: 'skill'` có trong catalog; từng mục tiêu đều phải thuộc một nhu cầu đã xác nhận.
6. Có ít nhất một khoảng giờ hợp lệ và được xác nhận rõ ràng.

Không yêu cầu trả lời mọi câu quan sát hoặc nhập kết luận chuyên môn. Các nhóm có thể lưu tạm nhưng chưa xác nhận; sửa trường của nhóm nào thì bỏ xác nhận của nhóm đó. Đổi concerns hoặc capabilities cũng bỏ xác nhận goals; goal đã chọn được giữ làm nháp nhưng đánh dấu không hợp lệ nếu không còn thuộc concern đã chọn, không tự thay goal. Hiển thị chính xác phần thiếu và đi tới nhóm đó. Nếu chỉ có nhu cầu theo dõi sức khỏe/reference-only, tiếp tục cung cấp tài liệu và ghi chú, không biến thành bài tập kỹ năng hoặc fallback mục tiêu khác.

**Màn xem trước:** nhu cầu, 1–2 mục tiêu, lý do gợi ý dựa trên dữ liệu xác nhận, thông tin đồng hành, học liệu liên quan và kế hoạch bốn tuần lịch (`duration: '1m'`) từ thứ Hai của tuần hiện tại. Mặc định mở tuần đầu, có bộ chọn xem đủ cả bốn tuần trước khi lưu. Chọn lại mục tiêu/giờ mở nhóm tương ứng; đóng không thay lịch thật. Không ghi Đã được chuyên gia cá nhân hóa.

**Hợp đồng lịch:** dựng bốn tuần bằng cùng helper theo các goal đã xác nhận, tối đa một bài mỗi ngày. Loại ngày đã qua và khoảng của hôm nay đã kết thúc, không tạo task bù. Khoảng giờ gắn vào `timeWindow`, hiển thị ngày/giờ thật ở preview và lịch chính; nếu khoảng ngắn hơn thời lượng bài thì báo cần đổi khoảng, không tự rút bài hoặc tràn giờ. Từng task đều thuộc goal được chọn; không gọi lại engine triệu chứng/preset khi lưu. Chỉ commit đúng danh sách đã xem/chỉnh; không sinh tuần 2–4 ẩn ở bước xác nhận. Legacy giữ duration/horizon hiện có.

Sửa/xóa task trong preview được kiểm tra lại trước lưu; task ngoài khung xác nhận hoặc preview trống không kích hoạt được. Đổi dữ liệu nguồn ở form hoặc tab khác làm preview hết hiệu lực và yêu cầu xem lại; kiểm tra fingerprint dữ liệu nguồn trong commit, không chỉ kiểm tra boolean readiness.

**Kích hoạt:** chỉ khi session demo đã chọn, readiness còn hợp lệ và phụ huynh bấm xác nhận. Ghi snapshot, goals, tasks, activation timestamp trong cùng commit workspace; chỉ sau ghi thành công mới đổi shell. Double-click/refresh không tạo hai lịch. Không dùng completedVideoIds, quiz hoặc completed cũ để bypass.

**Sau kích hoạt:** sửa hồ sơ tạo nháp cập nhật; lịch hiện tại giữ nguyên. Bấm Cập nhật kế hoạch để xem trước thay đổi, xác nhận mới áp dụng bằng helper bảo toàn lịch sử; không sửa task đã hoàn thành, không phát lại sao hoặc xóa nhật ký.

## 5. Kiến trúc, dữ liệu và public interfaces

### 5.1 Ranh giới

- `home`: Trang chủ khám phá và nội dung biên tập có nguồn; giữ asset 2D.
- `solutions`: catalog, bài học, lọc, feedback và trạng thái học; một nguồn dữ liệu và player chung.
- `parent-onboarding` mới: Hiểu con, readiness, lời mời, thông tin phụ huynh nhập. Không phục hồi `understanding-profile` cũ vì đó là chức năng hồ sơ chia sẻ gia đình khác.
- `auth` mới: chọn/thoát tài khoản demo và session, không giữ nội dung hồ sơ.
- `demo-shell`: phối hợp workspace, các chế độ, xem trước/kích hoạt kế hoạch; domain logic tách khỏi component lớn.
- Shared storage scope ở `src/services/familyWorkspace.ts`; shared journey types ở `src/types/parentJourney.ts`. Cross-feature chỉ qua `index.ts`, alias `@/`.

### 5.2 Hợp đồng tối thiểu

```ts
type ParentStage = 'exploring' | 'assessed' | 'unsure';
type ProfileSection = 'about' | 'concerns' | 'capabilities' | 'goals' | 'availability';
type FamilyWorkspace =
  | { kind: 'guest' }
  | { kind: 'demo-account'; accountId: 'demo-parent-a' | 'demo-parent-b' };

interface ParentJourneyState {
  version: 1;
  stage: ParentStage | null;
  concernIds: ProblemId[];
  confirmedSections: ProfileSection[];
  externalAssessment: {
    date?: string;
    provider?: string;
    summary: string;
  } | null;
  activatedAt: string | null;
  legacyActivated: boolean;
  prompt: { snoozedUntil: string | null; disabled: boolean };
}

interface JourneyReadinessInput {
  journey: ParentJourneyState;
  onboarding: OnboardingState;
}
interface JourneyReadiness {
  canSuggestMaterials: boolean;
  canPreviewPlan: boolean;
  missingSections: ProfileSection[];
}
getJourneyReadiness(input: JourneyReadinessInput, now: Date): JourneyReadiness;
getFamilyWorkspaceKey(workspace: FamilyWorkspace): string;
```

Các kiểu dùng lại từ `@/types/care`: `ProblemId`, `ChildProfile`, `ChildCapabilities`, `OnboardingState`. Dùng `onboardingState.profileDraft`, `draftCapabilities`, `draftAnswers`, `draftSelectedGoalIds` làm bản nháp duy nhất; không tạo bản sao thứ hai của cùng hồ sơ trong journey. `confirmedSections` là xác nhận nội dung, không phải chẩn đoán.

`FamilyState` lên schema 5, thêm `parentJourney`, `savedMaterialIds`, `materialFeedback: Record<string, 'relevant' | 'not-relevant' | 'unsure'>`, `materialLastOpenedAt: Record<string, string>`; giữ các trường hiện có. Timestamp metadata lấy lúc mở thật. `ParentTab` thêm `understand` và `account`, giữ `home/today/materials/schedule/progress`. Readiness tính lúc cần, không lưu boolean có thể lỗi thời.

`SolutionsViewProps` bổ sung `context: 'discovery' | 'personalized'`, callbacks lưu/feedback và `onRequestPersonalization`; trong discovery không gọi thẳng tạo lịch. Duy trì callback hiện có cho luồng đang dùng tới khi thay call-site; không copy component.

### 5.3 Workspace và migration

- Khóa mới: `app-cau-vong-family-v5:guest`, `app-cau-vong-family-v5:demo-parent-a`, `app-cau-vong-family-v5:demo-parent-b`.
- Session demo: `app-cau-vong-demo-session-v1` trong localStorage, chỉ chứa ID demo/phiên, không chứa hồ sơ.
- Backup theo workspace; migration backup nguồn cũ nguyên vẹn. Thông tin đã mời trong phiên dùng sessionStorage, không lưu chung với hồ sơ; dùng cùng một cờ trong phiên tab để login không bật popup lần hai.
- Đọc dữ liệu cũ chỉ khi khóa guest mới chưa tồn tại: backup, normalize và ghi guest schema 5; giữ nguyên khóa cũ để phục hồi, không xóa backup. Chạy lại không nhân đôi.
- Nếu dữ liệu cũ có task, activity log hoặc phiên pending/paused thực sự: đánh dấu `legacyActivated: true`, giữ quyền vào giao diện đồng hành dù chưa gán tài khoản. Đây là ngoại lệ bảo toàn trải nghiệm cũ, không áp dụng cho hồ sơ mới. Khi gán sang tài khoản phải xác nhận, không tự nhận dữ liệu cũ là của A.
- Nếu cũ chỉ có completed=true sau nhập nhanh: chuyển sang khám phá, giữ thông tin và lịch sử học, không coi là kế hoạch đã kích hoạt.
- Dữ liệu legacy không suy ra hành trình Đã được đánh giá. Các mặc định morning/unknown không trở thành xác nhận người dùng.
- Mọi writer gia đình/session dùng cùng khóa `app-cau-vong-family-write-v5` qua coordinator; đọc/ghi vẫn theo key workspace. Coordinator phục hồi journal trước action và chỉ lấy lock một lần, không lồng lock. Dùng cùng cơ chế Web Locks/fallback IndexedDB hiện có để giữ chống cộng sao hai lần. Hook đổi workspace phải hủy/hoàn tất ghi chờ đúng khóa trước, không để stale closure ghi chéo; giữ optimistic updates cần thiết cho IME. Đổi thưởng trong shell dùng pure helper trong transaction chung, không gọi writer độc lập dùng lock khác.
- JSON hỏng/quota/storage bị chặn: không ghi đè nguồn lỗi, có thông báo và thử lại; không báo login/activation/import thành công khi commit thất bại.

## 6. Nội dung, đo lường và giới hạn phát hành

- Giai đoạn này không thêm dịch vụ analytics. Nghiệm thu bằng các kịch bản và trạng thái local: mở bài, hoàn thành bài, điền nhóm, xem lịch, kích hoạt. Không gửi câu trả lời hoặc dữ liệu bé ra dịch vụ ngoài.
- Ba bài kiến thức ban đầu: hiểu cách dùng app; phân biệt học liệu/quiz của bố mẹ với quan sát con; cách sử dụng thông tin sau đánh giá. Nội dung sức khỏe nếu bổ sung phải có nguồn đáng tin, ngày nguồn và ngày biên tập; không copy toàn văn hoặc tạo tin mới giả.
- Nguồn tham khảo cho biên tập sức khỏe: [WHO — Autism](https://www.who.int/news-room/fact-sheets/detail/autism-spectrum-disorders). Không dùng nguồn này để tự dựng thang chẩn đoán hay cam kết hiệu quả cho từng bé.
- Hành vi modal tham khảo [W3C APG — Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/): focus trong dialog, Escape và khôi phục focus.
- Backend thật, auth thật, đồng bộ, media thật, CMS và đánh giá chuyên môn có xác minh là các dự án sau; không dựng nút hoạt động giả để mô phỏng các khả năng đó.

## 7. Tiêu chí nghiệm thu và test cases

| ID    | Given / When / Then                                                                                                                                                              |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01 | Given storage trống, When mở app, Then thấy Trang chủ và đủ 4 tab khám phá; không form bắt buộc/popup tự mở.                                                                     |
| AC-02 | Given khách chưa có hồ sơ, When vào Học liệu và học một bài, Then xem được nội dung và quiz tùy chọn, lưu tiến trình trong guest; không tạo task/goal.                           |
| AC-03 | Given vào cùng bài từ Home hoặc thư viện, When hoàn thành, Then dùng một lịch sử, không mất/nhân đôi progress.                                                                   |
| AC-04 | Given chưa chọn stage, When chọn từng hành trình hoặc Chưa rõ, Then nội dung/cách hỏi thay đổi, không gán chẩn đoán.                                                             |
| AC-05 | Given đang tìm hiểu, When lưu Chưa rõ và bỏ dở, Then vẫn học được; refresh giữ nháp nhưng canPreviewPlan=false nếu thiếu dữ liệu.                                                |
| AC-06 | Given đã có đánh giá, When nhập và xác nhận trường hợp lệ, Then chỉ hỏi phần thiếu; không bắt quan sát lại hoặc tải hồ sơ khám.                                                  |
| AC-07 | Given cùng một bộ dữ liệu, When đổi stage, Then dữ liệu không bị xóa và readiness không được nâng chỉ vì chọn assessed.                                                          |
| AC-08 | Given chỉ xem/qua quiz hoặc có default morning/unknown, When xét readiness, Then không đủ tạo lịch; không fallback tự chọn vấn đề.                                               |
| AC-09 | Given chọn concern, When lọc/gợi ý học liệu, Then có nhãn theo mối quan tâm, vẫn xem được mọi bài.                                                                               |
| AC-10 | Given chưa đủ dữ liệu, When hoàn thành/đóng bài, Then có thể nhận một lời mời; đóng hoãn 72h; refresh/login cùng phiên không mời lần hai.                                        |
| AC-11 | Given đang ở form/player/quiz/login/SOS/Góc con hoặc có modal khác, When có sự kiện đủ điều kiện, Then không tự mở popup.                                                        |
| AC-12 | Given một nhóm có xác nhận, When sửa dữ liệu nhóm, Then xác nhận nhóm đó mất và danh sách phần thiếu cập nhật.                                                                   |
| AC-13 | Given năm sinh tương lai/giờ sai/giờ chồng, When xác nhận nhóm, Then báo lỗi tại trường và không đánh dấu hoàn thành.                                                            |
| AC-14 | Given đủ dữ liệu cả 5 nhóm, When xem kế hoạch, Then có kế hoạch 4 tuần xem được đầy đủ, chỉ task tương lai/khung hợp lệ, lý do và thông tin đồng hành; tasks thật chưa đổi.      |
| AC-15 | Given chỉ có nhu cầu theo dõi sức khỏe hoặc mục tiêu ngoài catalog, When yêu cầu lịch, Then báo phần chưa hỗ trợ và giữ học liệu, không bịa mục tiêu kỹ năng.                    |
| AC-16 | Given guest đủ dữ liệu, When bấm Lưu và bắt đầu, Then chọn demo account, giải quyết nháp và quay lại xác nhận; login một mình không kích hoạt.                                   |
| AC-17 | Given account đích đã có hồ sơ, When login, Then không tự ghi đè/trộn; thay bằng guest cần xác nhận, backup và commit thành công.                                                |
| AC-18 | Given A có dữ liệu, When logout hoặc chuyển B, Then không nhìn/ghi được dữ liệu A; guest không nhận bản sao A.                                                                   |
| AC-19 | Given xác nhận kế hoạch và storage thành công, When double-click/refresh, Then có đúng một activation và bộ tab đồng hành; thất bại vẫn ở màn xác nhận.                          |
| AC-20 | Given plan đang dùng, When sửa hồ sơ/xem lịch mới rồi hủy, Then giữ task/log/sao cũ; xác nhận cập nhật không nhân thưởng hoặc xóa task hoàn thành.                               |
| AC-21 | Given record schema cũ, When migrate nhiều lần, Then backup và ID được giữ, không mất nhật ký; quick-entry-only không thành active; legacy có lịch vẫn vào được.                 |
| AC-22 | Given storage hỏng/quota/ghi lỗi, When save/import/migrate, Then không ghi đè dữ liệu nguồn và không báo thành công giả.                                                         |
| AC-23 | Given hai tab, When tab kia chuyển tài khoản hoặc xác nhận activity, Then scope được tải đúng và transaction không cộng sao hai lần.                                             |
| AC-24 | Given keyboard/reduced-motion/mobile 360px, When điều hướng, điền tiếng Việt và đóng sheet, Then focus/IME/nav hoạt động, không tràn ngang hoặc nội dung bị nav che.             |
| AC-25 | Given gia đình cũ vào Góc con, SOS, rewards, pending session, When dùng như trước, Then các bảo vệ parental gate, pause/resume và nhật ký vẫn đúng.                              |
| AC-26 | Given khách/chưa kích hoạt mở Góc con mẫu, When chơi/đổi sao/vẽ/tạo need request rồi thoát, Then chỉ bộ nhớ mẫu đổi, không có dữ liệu đó trong guest/account hoặc bản nháp nhập. |
| AC-27 | Given chuyển bản nháp lỗi/crash ở từng phase, When tải lại, Then journal rollback/redo đúng quyết định committed, không merge/nhập hai lần hoặc lộ tài khoản khác.               |
| AC-28 | Given reset/xóa guest sau migration, When refresh, Then workspace vẫn trống và dữ liệu legacy không tự sống lại.                                                                 |
| AC-29 | Given mở bài từ Home/thư viện rồi refresh, When chọn Tiếp tục học, Then mở lại bài chưa xong gần nhất từ đầu với metadata thật.                                                  |
| AC-30 | Given bấm lưu lịch, When so sánh với preview, Then goals/task IDs/ngày/giờ/thời lượng đúng danh sách đã xác nhận; preview trống/giờ thiếu/stale không kích hoạt.                 |

## 8. Điều kiện hoàn tất bàn giao triển khai

- AC-01…AC-30 có test/kiểm tra UI tương ứng; toàn bộ `npm run verify` phải pass sau triển khai.
- Chạy baseline trước sửa; lỗi có sẵn được ghi riêng và xử lý có nguyên nhân, không xóa test chỉ để xanh.
- Cập nhật User Story/Spec/Plan/checkpoint theo kết quả thực; chỉ chuyển Implemented khi đã có bằng chứng. Supermemory chỉ ghi nếu tool được kết nối.
