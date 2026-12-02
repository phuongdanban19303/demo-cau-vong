# Spec: Luồng Demo Can thiệp Kén ăn & Đánh giá Hiệu quả 3 Cấp cho Phụ huynh Lần đầu

- **Trạng thái**: Implemented
- **Ngày tạo**: 2026-12-01
- **User Stories liên quan**: [feeding-demo-flow.md](../06-User-Stories/feeding-demo-flow.md) (`US-01` → `US-08`)
- **Tài liệu nguồn**: `docs/nghiên cứu.docx` (Mục 1: _Kén ăn cực độ & Mối liên hệ với táo bón_)
- **Phạm vi**: Front-End Demo tập trung trọn vẹn 1 luồng mẫu chuyên sâu về **Kén ăn theo màu trắng/be & từ chối rau củ** (giữ luồng dễ hiểu để bất kỳ phụ huynh nào lần đầu cũng áp dụng được ngay).

---

## 1. Mục tiêu & Ngữ cảnh

Xây dựng một **luồng demo khép kín, trực quan và dễ hiểu cho phụ huynh lần đầu** đi từ lúc nhận diện tình trạng kén ăn của con → xem học liệu dựa trên nghiên cứu khoa học → làm bài kiểm tra nắm chắc phương pháp (Pass) → tự chọn/chỉnh sửa/lên lộ trình thực hành hằng ngày → đánh giá hiệu quả cuối mỗi bữa ăn theo 3 cấp (`Con chưa ăn` / `Con đã ăn` / `Con thích ăn`) → tổng hợp & phân tích tác động theo **Ngày / Tuần / Tháng / Năm**.

### Nguyên tắc trải nghiệm & Chuyên môn

1. **Dễ dùng cho phụ huynh lần đầu**:
   - Giao diện dẫn dắt tuyến tính 5 bước đánh số rõ ràng: **1. Vấn đề của con** → **2. Học liệu & Video** → **3. Kiểm tra hiểu biết** → **4. Lộ trình & Đánh giá bữa ăn** → **5. Phân tích hiệu quả**.
   - Mỗi bước chỉ có 1 nhiệm vụ chính, câu chữ đời thường (mọi thuật ngữ như _SOS 6 nấc_, _Food Chaining_, _90–90–90_, _Thang Bristol_ đều đi kèm giải thích 1 câu ngắn gọn), có nút **“Dùng kịch bản mẫu: Bé kén ăn cơm/mì, từ chối rau”** để trải nghiệm nhanh.
2. **Bám sát cơ sở khoa học (`docs/nghiên cứu.docx`)**:
   - Số liệu nền: ~70,4% trẻ tự kỷ có hành vi ăn uống bất thường, 92% ưu tiên nhóm tinh bột/màu be trắng (_Beige Diet_ như cơm, mì, bánh mì, khoai chiên, gà viên), nguy cơ táo bón cao gấp 3,9 lần.
   - Giải pháp chuẩn: Giải mẫn cảm giác quan (_SOS Approach to Feeding_ 6 nấc), Nối chuỗi thực phẩm (_Food Chaining_ — mỗi lần đổi 1 đặc tính nhỏ), Cấu trúc khay 80% món an toàn + 20% món làm quen + _"bát không cảm ơn"_, Tư thế ngồi 90–90–90, tắt màn hình khi ăn và theo dõi tiêu hóa (_Thang Bristol_).
3. **Khích lệ tích cực & Ranh giới y khoa**:
   - Tuyệt đối không ép ăn, không trừ sao phạt; ngay cả khi đánh giá `Con chưa ăn`, hệ thống vẫn ghi nhận nỗ lực tiếp xúc lặp lại (nguyên tắc 10–15 lần tiếp xúc).
   - Ứng dụng mang tính hỗ trợ giáo dục và thói quen tại nhà, không thay thế chẩn đoán y khoa; có nhắc **Cờ đỏ cần gặp bác sĩ Nhi tiêu hóa / Dinh dưỡng / chuyên viên OT-SLP** (ăn < 10–15 món, bỏ hoàn toàn 1 nhóm chất, sụt cân, nôn ói hoặc táo bón > 2 tuần).

---

## 2. Yêu cầu chức năng (Functional Requirements)

### Bước 1: Nhận diện Vấn đề Kén ăn của Con

- [ ] Hiển thị các biểu hiện kén ăn cụ thể để phụ huynh đối chiếu & tick chọn:
  - Chỉ ăn món màu trắng/be (_Beige Diet_: cơm trắng, mì/nui trơn, bánh mì, đồ chiên giòn).
  - Từ chối mạnh rau xanh, trái cây, món trộn nhiều nguyên liệu.
  - Khó chịu nếu hai món chạm nhau hoặc đổi hình dáng/hãng quen thuộc.
  - Phản ứng nôn ọe, quay mặt, khóc khi thấy hoặc ngửi món mới.
  - Kèm dấu hiệu tiêu hóa: táo bón, đi tiêu khó, đầy bụng.
- [ ] Có nút **“Chọn nhanh ví dụ: Bé chỉ ăn cơm/mì, kén rau”** để điền sẵn tình huống mẫu cho người xem demo lần đầu.
- [ ] Hiển thị thẻ giải thích ngắn _“Vì sao con lại như vậy?”_ (quá tải 5 giác quan cùng lúc, nhu cầu dự đoán được, vận động nhai nuốt) + thông báo ranh giới y khoa.
- [ ] Yêu cầu chọn ít nhất 1 biểu hiện trước khi sang Bước 2.

### Bước 2: Học liệu & Video Hướng dẫn (theo Nghiên cứu)

- [ ] Hiển thị bộ **3 học liệu trọng tâm** phù hợp với tình trạng vừa chọn ở Bước 1, mỗi học liệu gồm đủ:
  1. **Video hướng dẫn mô phỏng (~2 phút)**: Nút Phát/Tạm dừng, thanh tiến độ, mốc chương (`chapters`), phụ đề hướng dẫn và nghe thuyết minh tiếng Việt.
  2. **Tài liệu hướng dẫn từng bước** (đánh số 1–2–3–4 súc tích).
  3. **Bảng Nên làm / Cần tránh** (ví dụ: nên dùng khay chia 80/20 + _"bát không cảm ơn"_, tránh giấu rau vào cơm hoặc vừa ăn vừa xem điện thoại).
  4. **Thẻ hình ảnh trực quan dùng cùng con** (ví dụ: _Ngửi thử_, _Chạm đầu lưỡi_, _Bát không cảm ơn_).
- [ ] Nội dung 3 học liệu bám sát `docs/nghiên cứu.docx`:
  - **Bài 1**: _Làm quen 6 nấc không ép ăn (SOS Feeding) & Khay 80/20_ (Nhìn → Thìa/dĩa → Ngửi → Chạm → Nếm vào _"bát học hỏi"_ → Nhai nuốt).
  - **Bài 2**: _Nối chuỗi thực phẩm (Food Chaining) từ cơm/mì/đồ giòn sang rau củ_ (Giữ kết cấu quen, đổi mỗi lần 1 đặc tính: khoai tây chiên → khoai lang que → cà rốt/bí đỏ nướng giòn; cơm/mì trắng → rắc màu/chất xơ ẩn mịn → tách riêng 1 miếng rau nhỏ).
  - **Bài 3**: _Tư thế 90–90–90, Bữa ăn không màn hình & Phòng táo bón (Thang Bristol)_ (Kê chân vững, tắt TV/điện thoại, chơi thổi bong bóng luyện cơ hàm, uống nước & chất xơ ẩn).
- [ ] Đánh dấu tự động **“Đã xem”** khi phụ huynh mở học liệu (hiển thị tiến độ `Đã xem X/3`).

### Bước 3: Bài Kiểm tra Kiến thức Phụ huynh (Bắt buộc Pass để Mở khóa Lộ trình)

- [ ] Cung cấp **bài test 5 câu trắc nghiệm tình huống** kiểm tra đúng những phương pháp vừa học ở Bước 2 (VD: xử trí khi con nhè rau, cách thiết kế khay ăn 80/20, nguyên tắc đổi 1 đặc tính của Food Chaining, xử lý màn hình khi ăn, dấu hiệu cờ đỏ cần khám chuyên khoa).
- [ ] **Quy tắc Pass & Mở khóa**:
  - Ngưỡng đạt (**Pass**): Đúng tối thiểu **4/5 câu (≥ 80%)**.
  - Trạng thái **Chưa đạt (< 4/5)**: Bước 4 vẫn ở trạng thái **khóa**; hệ thống hiển thị số điểm, **giải thích ngắn gọn từng câu làm sai** kèm gợi ý mở lại đúng bài học liệu tương ứng, và nút **“Làm lại bài kiểm tra”** (không giới hạn số lần).
  - Trạng thái **Đã đạt (Pass ≥ 4/5)**: Hiển thị huy hiệu chúc mừng **“Đã vượt qua bài kiểm tra!”**, lưu trạng thái Pass vào `localStorage`, và **mở khóa nút “Lên lộ trình can thiệp cùng con”**.
  - **Nút Demo nhanh (tách biệt rõ)**: Có một nút phụ nhỏ cho người trình diễn/kiểm thử (ví dụ _“Mở khóa nhanh (Chế độ Demo)”_) kèm mô tả rõ đây là lối tắt trình diễn, nhằm giữ nguyên tính bắt buộc Pass cho luồng phụ huynh chuẩn mà không gây tắc khi test nhanh.

### Bước 4: Lập Kế hoạch Can thiệp & Form Đánh giá Hiệu quả 3 Cấp Hằng ngày

- [ ] **3 chế độ lập lộ trình linh hoạt**:
  1. **Chọn kế hoạch mẫu gợi ý**: Chọn nhanh khung mẫu theo thời lượng (**1 tuần / 1 tháng / 2 tháng**) gắn sẵn các hoạt động theo phương pháp đã học (SOS 6 nấc, Food Chaining rau củ, Khay 80/20, Luyện cơ miệng & uống nước).
  2. **Chỉnh sửa trực tiếp lịch trình mẫu**: Đổi ngày (`Thứ 2`–`CN`) hoặc buổi ăn (`Sáng` / `Trưa` / `Tối`), sửa tên món mục tiêu (VD: đổi _Cà rốt nướng que_ thành _Bí đỏ hấp cắt vuông_), đổi phương pháp, điều chỉnh thời lượng hoặc xóa bớt hoạt động không phù hợp.
  3. **Tự tạo lịch trình cá nhân cho con**: Nút **“+ Thêm hoạt động riêng”** cho phép phụ huynh tự nhập tên hoạt động/món ăn, chọn phương pháp áp dụng (`SOS 6 nấc`, `Food Chaining`, `Khay 80/20 & 90-90-90`, `Tiêu hóa & Chất xơ`), chọn thứ/ngày và buổi (`Sáng` / `Trưa` / `Tối`).
- [ ] **Form Đánh giá Mức độ Hiệu quả cuối mỗi hoạt động (3 cấp theo từng ngày)**:
  - Khi phụ huynh bấm **“Hoàn thành”** một hoạt động can thiệp (ví dụ: _Cho con làm quen cà rốt/rau xanh bữa tối_), hệ thống mở ngay **Form Đánh giá Hiệu quả Sau Hoạt động** (Modal / Drawer gọn) gồm:
    - **Ngày đánh giá** (mặc định là ngày của lịch hoặc hôm nay, cho phép chọn ngày khi ghi nhận bổ sung).
    - **3 mức độ hiệu quả trực quan (bắt buộc chọn 1)**:
      1. **Con chưa ăn** — _Con mới nhìn, ngửi, chạm hoặc đặt vào bát không cảm ơn (vẫn tính 1 lượt tiếp xúc tích cực)._
      2. **Con đã ăn** — _Con đã chịu nếm thử, liếm hoặc ăn được 1–2 miếng nhỏ._
      3. **Con thích ăn** — _Con hợp tác vui vẻ, ăn hết phần làm quen hoặc chủ động ăn thêm._
    - **Ghi chú nhanh (tùy chọn)**: VD _"Con chịu cầm miếng cà rốt ngửi thử, chưa cắn"_.
    - **Dữ liệu ghi nhận**: Mỗi lần lưu tạo 1 bản ghi đánh giá gắn `date` (YYYY-MM-DD), `activityTitle`, `methodTag`, `rating` (`not-eaten` | `eaten` | `liked`), `note` và cộng **+1 Sao khích lệ** (tuyệt đối không trừ sao khi chọn `Con chưa ăn`).
- [ ] Có nút tiện ích **“Tạo dữ liệu mẫu 14 ngày”** (dành cho demo) giúp tạo sẵn chuỗi đánh giá tiến triển qua các ngày để kiểm chứng ngay biểu đồ Tuần/Tháng/Năm ở Bước 5.

### Bước 5: Tổng hợp & Phân tích Tổng quan Theo Ngày / Tuần / Tháng / Năm

- [ ] **Bộ lọc chu kỳ 4 mức**: **Theo Ngày** | **Theo Tuần** | **Theo Tháng** | **Theo Năm** (kèm chọn ngày/kỳ đang xem hoặc mặc định kỳ hiện tại).
- [ ] **Các chỉ số đánh giá tác động (Impact Metrics)**:
  1. **Tỷ lệ thực hành đúng lịch (%)**: `Số hoạt động đã hoàn thành / Tổng hoạt động lên lịch trong kỳ`.
  2. **Tỷ lệ con hợp tác ăn (`Đã ăn` + `Thích ăn`) (%)**: Kèm chênh lệch so với đầu kỳ hoặc kỳ trước (VD: `65% (+35%)`).
  3. **Tỷ lệ `Con thích ăn` (%)** và phân bố số lượt theo 3 cấp (`Chưa ăn` / `Đã ăn` / `Thích ăn`).
  4. **Tổng số lượt tiếp xúc tích cực** (đối chiếu với mốc làm quen 10–15 lần từ nghiên cứu).
- [ ] **Biểu đồ trực quan theo đúng chu kỳ đang chọn**:
  - **Theo Ngày**: Chi tiết từng hoạt động trong ngày (Sáng / Trưa / Tối), cấp độ đạt được và tỷ lệ phân bố trong ngày.
  - **Theo Tuần / Tháng / Năm**: Biểu đồ cột xếp chồng hoặc xu hướng thể hiện số lượt `Con chưa ăn` vs `Con đã ăn` vs `Con thích ăn` qua các mốc (`T2–CN` / `Tuần 1–4` / `Tháng 1–12`), kèm bảng hiệu quả theo từng phương pháp (_SOS 6 nấc_, _Food Chaining_, _Khay 80/20_...).
- [ ] **Khối Phân tích Tổng quan (“Con cải thiện tốt hơn hay chưa cải thiện?”)**:
  - Tự động tính toán từ dữ liệu đánh giá thật trong kỳ và kết luận rõ ràng 1 trong 3 trạng thái:
    - **Cải thiện rõ rệt**: Tỷ lệ `(Đã ăn + Thích ăn) ≥ 50%` và có xu hướng tăng giữa nửa sau so với nửa đầu kỳ (hoặc tăng `≥ 15 điểm %`), số lượt `Thích ăn` tăng.
    - **Đang tiến triển bước đầu / Ổn định**: Tỷ lệ `(Đã ăn + Thích ăn)` trong khoảng `20%–49%` hoặc mới tích lũy `< 5` lượt làm quen (nhắc phụ huynh tiếp tục nguyên tắc 10–15 lần tiếp xúc).
    - **Chưa cải thiện rõ**: Tỷ lệ `Con chưa ăn > 80%` sau `≥ 5` lượt thực hành hoặc tỷ lệ duy trì lịch `< 30%`.
  - Hiển thị **3 thẻ nhận xét dễ hiểu**:
    1. _Điểm tích cực của con_ (con số thực tế đạt được).
    2. _Phương pháp phù hợp nhất & Gợi ý điều chỉnh_ (VD: nếu `Food Chaining` cho tỷ lệ `Đã ăn/Thích ăn` cao hơn → gợi ý duy trì; nếu chưa cải thiện → gợi ý lùi về bước chạm-ngửi hoặc kiểm tra táo bón).
    3. _Cảnh báo an toàn y khoa (nếu cần)_: Nhắc gặp bác sĩ Nhi tiêu hóa / Dinh dưỡng / chuyên gia OT nếu kéo dài chưa cải thiện hoặc có dấu hiệu cờ đỏ.

---

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [x] **AC-1 (Nhận diện vấn đề & Giải thích dễ hiểu)**:
  - **Given** phụ huynh lần đầu mở Bước 1, **When** bấm nút chọn nhanh ví dụ _“Bé chỉ ăn cơm/mì, kén rau”_ hoặc tự tick biểu hiện kén ăn, **Then** các biểu hiện được chọn nổi bật, hiển thị giải thích nguyên nhân giác quan dễ hiểu kèm lưu ý y khoa; nếu chưa chọn biểu hiện nào mà bấm Tiếp tục thì hiện nhắc nhở tiếng Việt và không chuyển bước.
- [x] **AC-2 (Học liệu & Video hướng dẫn theo nghiên cứu)**:
  - **Given** phụ huynh chuyển sang Bước 2, **When** xem danh sách học liệu, **Then** thấy đủ 3 bài học gắn phương pháp từ `nghiên cứu.docx` (_SOS 6 nấc_, _Food Chaining_, _90-90-90 & Thang Bristol_); **When** mở chi tiết 1 bài, **Then** thấy video mô phỏng có Phát/Tạm dừng + các mốc chương, hướng dẫn từng bước, Nên làm/Cần tránh, thẻ hình trực quan, và trạng thái bài học cập nhật thành _Đã xem_.
- [x] **AC-3 (Bài test & Quy tắc Pass mở khóa Lộ trình)**:
  - **Given** phụ huynh ở Bước 3 chưa Pass bài kiểm tra, **When** kiểm tra điều hướng sang Bước 4, **Then** Bước 4 bị khóa và hiển thị hướng dẫn hoàn thành bài test ≥ 4/5 câu đúng; **When** nộp bài với `< 4/5` câu đúng, **Then** hiển thị giải thích cho các câu sai, cho phép làm lại ngay và Bước 4 vẫn khóa; **When** nộp bài đạt `≥ 4/5` câu đúng, **Then** hiển thị trạng thái **Pass** và mở khóa Bước 4 (và có nút tắt Demo nhanh riêng biệt hoạt động khi bấm).
- [x] **AC-4 (Lập/Chỉnh sửa Lộ trình & Tự thêm lịch cá nhân)**:
  - **Given** phụ huynh đã mở khóa Bước 4, **When** chọn gói lộ trình mẫu (`1 tuần` / `1 tháng` / `2 tháng`), **Then** bảng lịch theo buổi ăn (`Sáng` / `Trưa` / `Tối`) cập nhật đúng phương pháp đã học; **When** chỉnh sửa tên món/ngày/buổi hoặc xóa một hoạt động hoặc tự thêm hoạt động cá nhân mới, **Then** lịch cập nhật ngay và lưu bền vững vào `localStorage`.
- [x] **AC-5 (Form Đánh giá 3 Cấp cuối hoạt động hằng ngày)**:
  - **Given** phụ huynh bấm **“Hoàn thành”** một hoạt động trên lộ trình, **When** form đánh giá hiện ra, **Then** thấy đủ 3 lựa chọn **Con chưa ăn**, **Con đã ăn**, **Con thích ăn** và ô ghi chú tùy chọn; **When** chọn **Con chưa ăn** rồi lưu, **Then** hoạt động được đánh dấu đã ghi nhận theo ngày, lưu bản ghi `not-eaten`, và số sao vẫn tăng **+1 sao** (không trừ sao).
- [x] **AC-6 (Tổng hợp Ngày / Tuần / Tháng / Năm & Phân tích Tổng quan)**:
  - **Given** đã có các bản ghi đánh giá 3 cấp qua nhiều ngày, **When** phụ huynh mở Bước 5 và chuyển qua lại giữa **Theo Ngày**, **Theo Tuần**, **Theo Tháng**, **Theo Năm**, **Then** các chỉ số tác động (% duy trì, % Đã ăn + Thích ăn, % Thích ăn, số lượt tiếp xúc) và biểu đồ phân bố 3 cấp cập nhật khớp chính xác theo kỳ; **When** chuỗi đánh giá cải thiện từ `Con chưa ăn` sang `Con đã ăn` / `Con thích ăn`, **Then** khối phân tích tổng quan kết luận **“Cải thiện rõ rệt”** kèm thống kê phương pháp hiệu quả; ngược lại khi đa số là `Con chưa ăn` sau nhiều lượt, kết luận **“Chưa cải thiện rõ”** kèm gợi ý điều chỉnh phù hợp.
- [x] **AC-7 (Khả năng chịu lỗi & Lưu trữ bền vững)**:
  - **Given** dữ liệu trong `localStorage` bị xóa hoặc sai định dạng JSON, **When** tải lại ứng dụng, **Then** ứng dụng khôi phục về trạng thái mặc định an toàn mà không bị lỗi màn hình trắng.

---

## 4. Thiết kế kỹ thuật & Ranh giới

### Kiến trúc Feature-Based (`src/features/`)

Để giữ ranh giới sạch theo `AGENTS.md` (chỉ import qua `index.ts`, dùng `@/` alias, strict TypeScript, zero placeholder):

- **`src/features/assessment/`** (Bước 1): Mở rộng danh mục biểu hiện kén ăn thực phẩm theo màu/kết cấu/rau củ và preset mẫu 1 chạm cho luồng demo kén ăn.
- **`src/features/solutions/`** (Bước 2): Bộ 3 học liệu chuẩn hóa từ `docs/nghiên cứu.docx` (SOS 6 nấc, Food Chaining, 90-90-90 & Thang Bristol) kèm video demo + thẻ trực quan.
- **`src/features/parent-quiz/`** (hoặc nằm trong `solutions/` — Bước 3): Bộ 5 câu hỏi tình huống, chấm điểm, giải thích đáp án sai, trạng thái Pass (`passedQuiz`), mở khóa Bước 4 và nút Demo nhanh tách biệt.
- **`src/features/roadmap/`** (Bước 4): Kế hoạch mẫu (`1w` / `1m` / `2m`), trình chỉnh sửa lịch (đổi thứ/buổi/món, xóa) + form tự tạo hoạt động cá nhân + **Modal Đánh giá Hiệu quả 3 cấp (`Con chưa ăn` / `Con đã ăn` / `Con thích ăn`)** lưu theo ngày (`DailyOutcomeRecord`).
- **`src/features/progress/`** (Bước 5): Bộ tổng hợp đa chu kỳ (`day` | `week` | `month` | `year`), tính Impact Metrics, biểu đồ 3 cấp độ + hiệu quả theo phương pháp, và engine phân tích tổng quan (_Cải thiện rõ rệt_ / _Đang tiến triển bước đầu_ / _Chưa cải thiện rõ_).
- **`src/features/demo-shell/`**: Điều phối thanh 5 bước cho phụ huynh lần đầu, lưu/tải trạng thái bền vững trên `localStorage`, nút tạo dữ liệu mẫu 14 ngày & nút Reset Demo.

### Public API & Ranh giới lưu trữ

- Mọi dữ liệu người dùng nhập (biểu hiện đã chọn, học liệu đã xem, kết quả test `passed`, lộ trình đã chỉnh/tạo mới, danh sách `DailyOutcomeRecord`) chạy hoàn toàn trên client (`localStorage`) với runtime schema guard an toàn.
- Không pha trộn vào mã nguồn trong pha `/spec`; chờ người dùng duyệt đặc tả này trước khi chuyển sang `/plan` và xác nhận cách xử lý nhánh codebase hiện tại.
