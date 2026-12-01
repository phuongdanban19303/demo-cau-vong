# Spec: Gói An toàn SOS & 6 Chức năng Hỗ trợ Trẻ Tự kỷ và Gia đình

- **Trạng thái**: Implemented (Đã hoàn thành tích hợp và kiểm thử)
- **Ngày tạo**: 2026-11-28

## 1. Mục tiêu & Ngữ cảnh

Mở rộng bản demo **App Cầu Vồng** tại `E:\Code\demo-cau-vong` thành một hệ thống đồng hành toàn diện trên cùng một thiết bị cho **Trẻ em**, **Bố mẹ** và **Ông bà**, phục vụ trình diễn trực tiếp 3 tình huống thực tế cùng luồng chuyển tiếp hoạt động ngoài đời (`Xem tivi → Đi tắm`), đồng thời chuẩn hóa toàn bộ nội dung an toàn trước khi mở rộng SOS.

### Ranh giới hệ thống

- Chạy hoàn toàn trên frontend (`localStorage` + `withStorageLock`), giữ tương thích ngược với dữ liệu `app-cau-vong-demo-state-v3` đã lưu từ phiên bản trước.
- Không cần tài khoản ông bà, backend, micro/AI phân tích âm thanh hay đồng bộ đám mây; chế độ **Cho ông bà xem** và **Bản in** thực hiện ngay trên trình duyệt.
- Không gán nhãn y khoa, không suy diễn ý định trẻ, không chấm điểm mức độ tự kỷ và không trừ sao phạt.

---

## 2. Sửa nội dung an toàn (Bắt buộc trước SOS)

1. **Thống nhất hướng dẫn SOS** tại `src/features/solutions/data/solutions.data.ts`, `src/features/roadmap/data/roadmaps.data.ts`, `src/utils/vietnameseAudioManifest.ts`, `src/features/safety-sos/`:
   - Xóa bỏ ngoại lệ _"trừ khi trẻ tự làm đau"_ khỏi chỉ dẫn ghì chặt trẻ (`sol-emo-1`).
   - Hướng dẫn người lớn ưu tiên an toàn: dọn vật sắc nhọn/nguy hiểm nếu có thể làm an toàn, giảm tiếng ồn và ánh sáng, dùng ít lời, giữ giọng trầm và cho trẻ không gian.
   - Luôn hiển thị nổi bật chỉ dẫn tìm trợ giúp khẩn cấp tại địa phương (ví dụ: _Nếu có nguy cơ chấn thương nghiêm trọng hoặc người chăm sóc không thể giữ an toàn, hãy gọi ngay cấp cứu/y tế địa phương `115` hoặc liên hệ người hỗ trợ gần nhất_).
2. **Loại bỏ quấn / cuộn chăn**:
   - Xóa hướng dẫn _"Trò chơi cuộn bánh mì bằng chăn"_, _"Cuộn nhẹ trẻ trong chăn mềm..."_ khỏi `sol-sen-2`, đổi thành bài tập an toàn (như _Đẩy tường 10 giây_, _Ôm gối mềm hoặc bóp bóng cảm giác_ nếu trẻ thoải mái).
   - Loại bỏ blueprint `'Cuộn chăn thư giãn cơ thể'` khỏi `roadmaps.data.ts` (thay bằng bài tập điều hòa cảm giác an toàn không dùng chăn quấn).
   - Thêm bước chuẩn hóa dữ liệu cũ trong `loadSavedState` (`DemoShell.tsx`) để tự lọc/cập nhật mọi task cuộn chăn đã lưu từ phiên bản trước.
   - Rà soát `vietnameseAudioManifest.ts` và lời đọc video chương để đồng bộ chính xác với nội dung mới (và cập nhật khớp nối câu đọc theo từng bước).
3. **Ngôn ngữ tôn trọng, dựa trên quan sát**:
   - Không dùng cụm _"nhại lời vô nghĩa"_, không cam kết giảm cơn theo `%` cố định, không hướng dẫn phớt lờ trẻ dựa trên suy đoán, không hứa vận động nặng làm hành vi biến mất.
   - Dùng cách diễn đạt mô tả điều quan sát được và tôn trọng khác biệt của từng trẻ.

---

## 3. Yêu cầu chức năng & Tiêu chí nghiệm thu (TDD Acceptance Criteria)

### Chức năng 1 — Bảng giao tiếp nhanh "Con cần…" (`src/features/quick-need/`)

- **Yêu cầu**:
  - Mở bằng 1 chạm từ mọi màn hình Góc con (Trang chính, đang chơi tương tác/bài tập `ActivitySession`, đang chơi 10 game tự lập `KidGameSession`, đang xem ứng dụng giải trí `EntertainmentAppView`, đang xem `Bây giờ → Tiếp theo`). Không đòi sao, không hỏi PIN bố mẹ.
  - Gồm 5 thẻ cố định có hình minh họa phân biệt rõ và chữ tiếng Việt: **`Nghỉ`**, **`Dừng`**, **`Giúp con`**, **`Đau`**, **`Ồn quá`**.
  - Bố mẹ chọn được **1–2 thẻ ưu tiên** hiển thị trước (ở hàng đầu nổi bật); các thẻ còn lại vẫn dễ mở bên dưới.
  - Âm thanh đọc tên thẻ là **tùy chọn** (mặc định tắt hoặc bật theo cài đặt người lớn).
  - Tác dụng thực tế:
    - **`Nghỉ`** trong buổi tập: tạm dừng nội dung & âm thanh ngay lập tức, giữ bước/lượt đang làm và cho phép con quay lại tiếp tục (`Tiếp tục chơi`).
    - **`Dừng`** trong buổi tập: kết thúc buổi mà vẫn giữ/ghi nhận phần con đã tham gia.
    - **`Đau`**: hiện màn hình dịu nhẹ báo người lớn kiểm tra xem con đau/khó chịu ở đâu, **tuyệt đối không sinh kết luận y khoa**.
    - **`Ồn quá`** / **`Giúp con`**: hiện hướng dẫn ngắn để trẻ chọn nghỉ tại chỗ hoặc sang góc yên tĩnh / gọi người lớn hỗ trợ, giữ ghi nhận trạng thái dễ dùng cho người lớn.
  - Có **Bản in thẻ** (`In bộ thẻ Con cần…`) ngay tại Góc bố mẹ để in dùng ngoài đời không cần màn hình.
- **Tiêu chí nghiệm thu**:
  - _Given_ trẻ đang ở màn hình chơi game hoặc buổi tập _When_ chạm nút `Con cần…` _Then_ mở ngay 5 thẻ với 1–2 thẻ ưu tiên đứng đầu mà không cần PIN hay sao.
  - _Given_ trẻ đang ở bước 2 của buổi tập `Cất giày` _When_ mở `Con cần…` và chọn `Nghỉ` _Then_ buổi tập chuyển trạng thái tạm dừng, tắt tiếng, giữ nguyên bước 2 và cho phép quay lại tiếp tục; _When_ chọn `Dừng` _Then_ buổi kết thúc có ghi nhận phần đã tham gia.
  - _Given_ trẻ chọn `Đau` _When_ bảng phản hồi hiển thị _Then_ có nút báo người lớn và không hiển thị chẩn đoán hay kết luận y khoa.

### Chức năng 2 — SOS ngay trên trang đầu Góc bố mẹ (`src/features/safety-sos/`)

- **Yêu cầu**:
  - Đặt nút **SOS** nổi bật ngay đầu trang Góc bố mẹ (ở header chung hoặc ngay vùng ưu tiên trên cùng, trên màn hình mobile 375px vẫn thấy ngay hành động đầu tiên mà không phải cuộn qua phần giới thiệu).
  - Bấm mở modal/màn hình SOS trong 1 chạm: ít chữ, tương phản cao, **không tự phát âm thanh hoặc hiệu ứng chuyển động mạnh**.
  - Hiển thị thống nhất các bước an toàn từ nguồn dùng chung với nút SOS trong Lộ trình (`RoadmapView`), **tối đa 1 lưu ý riêng** đã được gia đình chọn từ Hồ sơ "Hiểu Con" (ví dụ: _"Khi bịt tai, con thường thích người lớn lùi lại"_), và thông tin tìm trợ giúp khẩn cấp tại địa phương luôn dễ thấy.
  - Nút **`Con đã an toàn`**: chỉ khi bấm nút này mới hiện lời mời **`Ghi nhật ký ABC`** (với nút **`Bỏ qua`** rõ ràng). Mở rồi đóng SOS không tự tạo sự việc ABC và không ép điền biểu mẫu.
- **Tiêu chí nghiệm thu**:
  - _Given_ phụ huynh ở tab đầu Góc bố mẹ _When_ bấm nút `SOS` rồi bấm `Đóng` _Then_ không có sự việc ABC nào tự tạo trong Nhật ký và không có âm thanh nào tự phát.
  - _Given_ gia đình đã chọn 1 lưu ý riêng cho SOS _When_ mở SOS từ trang đầu Góc bố mẹ hoặc từ Lộ trình _Then_ cả 2 điểm vào hiển thị cùng bộ bước an toàn, cảnh báo khẩn cấp địa phương và đúng 1 lưu ý riêng đó.
  - _Given_ phụ huynh đang ở màn hình SOS _When_ bấm `Con đã an toàn` _Then_ hiện tùy chọn `Ghi sự việc ABC` và `Bỏ qua`.

### Chức năng 3 — Nhật ký ABC cho sự việc ngoài buổi tập (`src/features/progress/` & `src/features/abc-journal/`)

- **Yêu cầu**:
  - Thêm nút **`Ghi sự việc (ABC)`** ngay trong Nhật ký (và tại cuối luồng SOS sau `Con đã an toàn`), ghi được dù hôm đó không có lịch tập.
  - Biểu mẫu gồm: Thời điểm xảy ra sự việc (có thể sửa), Bối cảnh, 3 câu hỏi **"Trước đó có gì?"**, **"Con đã làm gì?"**, **"Sau đó xảy ra gì?"** (cho phép chọn/ghi **`Chưa rõ`**), chỗ ghi **Người lớn đã phản hồi ra sao**, quan sát thể chất tùy chọn (`Đau`, `Mệt`, `Thiếu ngủ`), và tùy chọn đánh dấu _"Con chủ động xin hỗ trợ thành công"_.
  - Tách bạch rõ 2 phần hiển thị & nhập liệu: **"Điều đã quan sát"** vs. **"Gia đình nghĩ có thể do…"**.
  - Cho phép xem lại, **sửa** và **xóa** từng bản ghi ABC; bấm `Lưu` hai lần hoặc reload trang không tạo bản sao; phân biệt rõ sự việc ABC với buổi tập; mở SOS + trẻ chạm thẻ + lưu ABC không nhân thành 3 sự việc.
  - Trong Tiến bộ / Nhật ký, giữ nguyên số buổi tập và lượt chơi đúng; phân biệt rõ **"Ngày chưa ghi dữ liệu"** với **"Ngày gia đình xác nhận không có sự việc"**.
- **Tiêu chí nghiệm thu**:
  - _Given_ không có lịch tập hôm nay _When_ bố mẹ ghi sự việc ABC qua 3 câu hỏi + chọn yếu tố quan sát `Đau` và lưu 2 lần _Then_ Nhật ký lưu đúng 1 bản ghi ABC, tách biệt `"Điều đã quan sát"` và `"Gia đình nghĩ có thể do…"`, sửa và xóa được.
  - _Given_ trẻ mở `Con cần…`, bố mẹ mở SOS rồi bấm `Con đã an toàn` và lưu 1 bản ghi ABC _Then_ Nhật ký chỉ ghi 1 sự việc ABC, không biến thành 3 sự việc và không làm sai lệch số buổi tập / lượt chơi đúng ở `ProgressView`.
  - _Given_ một ngày chưa ghi ABC _When_ gia đình bấm `Xác nhận hôm nay không có sự việc` _Then_ thống kê phân biệt rõ ngày đã xác nhận không có sự việc với ngày chưa ghi.

### Chức năng 4 — "Âm và lời của con" (`src/features/vocal-notes/`)

- **Yêu cầu**:
  - Thêm mục/mẫu ghi **"Âm và lời của con"** ngay trong Nhật ký (dùng text thuần, không cần micro/AI).
  - Trường nhập: mô tả âm thanh trẻ tạo ra hoặc câu nguyên văn trẻ nhắc lại; hoàn cảnh; nét mặt hoặc cử chỉ kèm theo; cách người lớn đáp lại; điều xảy ra sau đó.
  - Bố mẹ tự chọn & sửa được nhãn quan sát: **`Con có vẻ vui`**, **`Có thể con đang tự điều hòa`**, **`Có thể con đang giao tiếp`**, hoặc **`Chưa rõ ý`**.
  - Cho phép chọn 1 chi tiết từ ghi chú để đưa vào Hồ sơ **"Hiểu Con"** (ví dụ âm ngân nga khi vui → **Sở thích**; câu nhắc lại → **Ví dụ giao tiếp**), có màn xem trước và sửa câu chữ trước khi lưu vào hồ sơ.
  - Cho phép **liên kết hoặc bổ sung ngay** thông tin âm/lời vào một bản ghi ABC đã có (và ngược lại) để tránh nhập lại thông tin cùng một sự việc.
  - Không tự suy ra ý định, không kích hoạt SOS, không chấm điểm mức độ tự kỷ, và **không** lấy số lần lặp âm giảm làm thước đo tiến bộ.
- **Tiêu chí nghiệm thu**:
  - _Given_ bố mẹ tạo ghi chú `"Âm và lời của con"` _When_ chọn nhãn `Con có vẻ vui` hoặc `Chưa rõ ý` _Then_ không kích hoạt SOS, không gán quy tắc cố định và có thể sửa lại nhãn sau đó.
  - _Given_ một ghi chú âm khi vui hoặc câu nhắc lại _When_ bấm đưa vào Hồ sơ "Hiểu Con" -> xem trước & chỉnh câu chữ -> xác nhận _Then_ Hồ sơ "Hiểu Con" hiển thị đúng mục mới ở `Sở thích` hoặc `Cách con giao tiếp`.
  - _Given_ 1 sự việc ABC đã có _When_ bổ sung ghi chú "Âm và lời của con" gắn với sự việc đó _Then_ hai phần liên kết trên cùng bản ghi sự việc mà không cần nhập lại bối cảnh.

### Chức năng 5 — Chuyển hoạt động ngoài đời bằng "Bây giờ → Tiếp theo" (`src/features/now-next/`)

- **Yêu cầu**:
  - Bố mẹ chọn hoạt động từ lịch hiện có hoặc nhãn/hình quen thuộc để tạo cặp **`Bây giờ → Tiếp theo`** (mặc định có mẫu sẵn như **`Xem tivi → Đi tắm`**), đổi được hoạt động `Tiếp theo` bất cứ lúc nào khi kế hoạch thay đổi.
  - Bố mẹ chọn thời lượng đếm ngược (ví dụ 1–30 phút), mốc báo trước (hình hoặc thêm tiếng nếu con thích). Khi thay đổi giờ/hẹn giờ mới, hủy sạch timer/cảnh báo cũ để không phát hai lần.
  - Trên **Góc của con**, hiển thị nổi bật hai thẻ lớn theo thứ tự **`Bây giờ`** → **`Tiếp theo`** kèm đồng hồ trực quan, thẻ báo trước dịu nhẹ và 2 nút cho trẻ: **`Thêm một chút`** và **`Cần giúp`**.
  - Khi trẻ xin thêm giờ hoặc cần giúp, người lớn có bảng thao tác xác nhận cộng thêm thời gian (ví dụ +2 phút / +5 phút), giữ nguyên quy tắc hết giờ/đổi sao phần giải trí, hoặc bấm **"Cùng con chuyển sang việc Tiếp theo"** và ghi nhanh cách báo nào đã giúp lần này.
- **Tiêu chí nghiệm thu**:
  - _Given_ bố mẹ thiết lập cặp `Xem tivi → Đi tắm` và hẹn giờ _When_ mở Góc của con _Then_ thấy 2 thẻ lớn theo đúng thứ tự `Bây giờ: Xem tivi` → `Tiếp theo: Đi tắm`.
  - _Given_ trẻ bấm `Thêm một chút` _When_ bố mẹ xác nhận gia hạn giờ và mốc báo thay đổi _Then_ bộ đếm cập nhật thời gian mới và không phát cảnh báo trùng từ lịch cũ.
  - _Given_ hết giờ hoặc bấm hoàn tất _When_ người lớn chọn chuyển sang việc tiếp theo và ghi lại cách báo hữu ích _Then_ thẻ `Tiếp theo` chuyển thành `Bây giờ` (hoặc đánh dấu đã chuyển xong) và lưu ghi chú hữu ích.

### Chức năng 6 — Hồ sơ "Hiểu Con" một trang (`src/features/understanding-profile/`)

- **Yêu cầu**:
  - Bố mẹ tạo và sửa được 1 trang hồ sơ gồm đủ 7 mục: **Điểm mạnh**, **Sở thích**, **Cách con giao tiếp hoặc từ chối**, **Dấu hiệu con cần nghỉ**, **Yếu tố dễ gây khó chịu**, **Điều từng giúp**, **Điều người lớn nên tránh**.
  - Cho phép lấy 1 ghi chú từ "Âm và lời của con" hoặc bản ghi ABC, xem trước & sửa câu chữ (bao gồm chọn cờ **chia sẻ cho ông bà**) trước khi đưa vào hồ sơ.
  - Chọn được **tối đa 1 lưu ý riêng** hiển thị trong màn **SOS** (ví dụ: _"Khi bịt tai, con thường thích người lớn lùi lại"_).
  - Chế độ **"Cho ông bà xem"** và **Bản in một trang** (bố cục in `@media print` sạch sẽ, ẩn thanh điều hướng & công cụ quản trị):
    - **Chỉ hiển thị** các mục/dòng bố mẹ chủ động chọn chia sẻ.
    - **Tuyệt đối không hiển thị** nhật ký ABC, ghi chú đau thực thể hay lịch sử khủng hoảng chi tiết ở chế độ Cho ông bà xem và trong bản in một trang.
    - Khi bố mẹ sửa hoặc bỏ chia sẻ một mục, chế độ Cho ông bà xem và bản in sau đó phản ánh ngay tức thì.
- **Tiêu chí nghiệm thu**:
  - _Given_ bố mẹ đánh dấu chia sẻ đúng 1 câu `"Trước khi bật máy hút bụi, báo cho con và cho con chọn sang phòng bên."` và có 1 bản ghi ABC chứa từ khóa đau/khủng hoảng _When_ chuyển sang `Cho ông bà xem` hoặc xem bản in _Then_ câu được chia sẻ hiển thị rõ và không có bất kỳ chi tiết ABC hay ghi chú đau nào lọt vào màn hình/bản in.
  - _Given_ bố mẹ bỏ chọn chia sẻ hoặc sửa nội dung mục _When_ quay lại `Cho ông bà xem` _Then_ nội dung cập nhật ngay theo thay đổi.

### Chức năng trình diễn — 3 Tình huống bắt buộc + Luồng Xem tivi → Đi tắm (`src/features/demo-showcase/`)

- Cung cấp bảng/thanh **"Kịch bản trình diễn (Dữ liệu minh họa)"** dễ mở từ trang đầu, dán nhãn rõ ràng **`Dữ liệu minh họa`** và **không ghi đè dữ liệu gia đình thật** (chạy trong trạng thái trình diễn riêng hoặc lưu snapshot dữ liệu gia đình để khôi phục 1 chạm!).
  - **Tình huống A — Con ngân nga khi vui**: đi qua `Âm và lời của con` (chọn `"Con có vẻ vui"`), thêm `"Con thích ngân nga khi chơi xe"` vào `Sở thích` trên Hồ sơ `Hiểu Con`; không có cảnh báo hay yêu cầu ngừng phát âm.
  - **Tình huống B — Con bịt tai khi máy hút bụi bật**: từ Góc con chọn `Con cần… → Ồn quá`, chọn ở lại/sang góc yên tĩnh; ở Góc bố mẹ mở `SOS` → `Con đã an toàn` → ghi ABC → chia sẻ đúng câu `"Trước khi bật máy hút bụi, báo cho con và cho con chọn sang phòng bên."` → kiểm tra chế độ `Cho ông bà xem` thấy câu này và không thấy bản ghi ABC; không phát âm thanh máy hút bụi giả lập.
  - **Tình huống C — Con nhắc lại "Con uống nước không?"**: ghi nguyên văn + cử chỉ nhìn cốc, chọn phản ứng thực tế (hỗ trợ cả `Trẻ từ chối` hoặc `Chưa rõ ý`), không tự đóng khung thành quy tắc cứng _"lần nào nói câu này cũng nghĩa là khát"_.
  - **Luồng nghiệm thu Bây giờ → Tiếp theo**: nạp nhanh hoặc chạy cặp `Xem tivi → Đi tắm`.

---

## 4. Kiến trúc kỹ thuật & Kế hoạch triển khai (Feature-Based)

- `src/features/safety-sos/` — Dữ liệu an toàn SOS chuẩn hóa (`SOS_SAFE_STEPS`, `SOS_EMERGENCY_NOTE`), modal SOS dùng chung (`SosSafeModal`).
- `src/features/quick-need/` — Dữ liệu 5 thẻ (`Nghỉ`, `Dừng`, `Giúp con`, `Đau`, `Ồn quá`), nút nổi/topbar + `QuickNeedOverlay`, `QuickNeedPrintSheet`, cấu hình ưu tiên 1–2 thẻ và tắt/bật âm thanh.
- `src/features/understanding-profile/` — Kiểu dữ liệu, kho lưu 7 mục Hồ sơ "Hiểu Con", màn chỉnh sửa, chọn câu cho SOS, `GrandparentProfileView` ("Cho ông bà xem") + bản in 1 trang.
- `src/features/abc-journal/` (hoặc nhóm `abc` + `vocal` trong `src/features/family-records/`) — Tách sạch slice `src/features/family-records/` quản lý `AbcIncident`, `VocalNote`, `NoIncidentDay`, đồng bộ/liên kết ABC ↔ Âm và lời, tích hợp vào `ActivityJournalView` & `ProgressView` mà không làm sai lệch `sessions`/`wins`.
- `src/features/now-next/` — Lập cặp `Bây giờ → Tiếp theo`, đồng hồ đếm ngược ngoài đời không lặp cảnh báo, hành động trẻ (`Thêm một chút`, `Cần giúp`) và điều chỉnh của người lớn.
- `src/features/demo-showcase/` — Gói 3 tình huống minh họa (`Tình huống A/B/C`) + luồng `Xem tivi → Đi tắm` có chế độ **"Đang trình diễn (Dữ liệu minh họa)"** tách biệt dữ liệu gia đình thật và có nút thoát khôi phục nguyên trạng.
- `src/features/demo-shell/` — Hợp nhất điều hướng Góc bố mẹ (nút SOS ngay đầu trang, tab/lối vào Hồ sơ "Hiểu Con", Bây giờ → Tiếp theo, Bản in, Trình diễn 3 vai), Góc con (nút `Con cần…` luôn hiện diện, thẻ `Bây giờ → Tiếp theo`), và migration `app-cau-vong-demo-state-v3`.
