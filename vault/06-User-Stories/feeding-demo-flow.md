# User Stories: Luồng Demo Can thiệp Kén ăn & Đánh giá Hiệu quả 3 Cấp cho Phụ huynh Lần đầu

- **Trạng thái**: Implemented
- **Ngày tạo**: 2026-12-01
- **Spec liên quan**: [feeding-demo-flow.md](../02-Specs/feeding-demo-flow.md)
- **Tài liệu nguồn**: `docs/nghiên cứu.docx` (Mục 1: _Kén ăn cực độ & Mối liên hệ với táo bón_)

---

## 1. Chân dung người dùng (Persona)

- **Vai trò chính**: Phụ huynh lần đầu sử dụng ứng dụng đồng hành cùng con có biểu hiện kén ăn (ví dụ: chỉ ăn cơm trắng, mì trơn, đồ màu trắng/be; sợ và từ chối rau xanh; dễ táo bón).
- **Bối cảnh & Nhu cầu cốt lõi**: Phụ huynh chưa nắm kiến thức chuyên sâu, cần một quy trình từng bước rõ ràng, ngôn ngữ đời thường, dễ áp dụng ngay trong bữa ăn gia đình và thấy được con có đang tiến bộ thật hay không.

---

## 2. Danh sách User Stories

### US-01: Nhận diện vấn đề kén ăn của con & hiểu nguyên nhân

- **Là một** phụ huynh lần đầu mở ứng dụng,
- **Tôi muốn** tick chọn các biểu hiện ăn uống con đang gặp (chỉ ăn món trắng/be như cơm/mì, từ chối rau xanh, ngại hai món chạm nhau, phản ứng mùi/kết cấu, hay táo bón) hoặc bấm chọn nhanh ví dụ mẫu _“Bé chỉ ăn cơm/mì, kén rau”_,
- **Để** nhận diện đúng vấn đề của con và hiểu lý do giác quan (không tự trách mình hay ép con ăn), đồng thời nắm ranh giới hỗ trợ tại nhà.
- **Điều kiện hoàn thành (DoD)**:
  - Tick chọn được nhiều biểu hiện hoặc áp dụng kịch bản mẫu chỉ với 1 chạm.
  - Có giải thích nguyên nhân bằng ngôn ngữ đời thường và thông báo ranh giới y khoa.
  - Không cho chuyển bước rỗng khi chưa chọn biểu hiện nào.

### US-02: Xem học liệu & video hướng dẫn dựa trên nghiên cứu khoa học

- **Là một** phụ huynh chưa biết cách giúp con ăn thêm rau,
- **Tôi muốn** xem các bài học ngắn kèm video mô phỏng 2 phút, các bước thực hành, bảng _Nên làm / Cần tránh_ và thẻ hình trực quan cho 3 trụ cột từ `docs/nghiên cứu.docx` (_SOS 6 nấc & Khay 80/20 + Bát không cảm ơn_, _Food Chaining nối chuỗi thực phẩm_, _Tư thế 90–90–90, tắt màn hình & Thang Bristol_),
- **Để** hiểu rõ từng bước áp dụng đúng phương pháp tại bàn ăn gia đình.
- **Điều kiện hoàn thành (DoD)**:
  - Mở được từng bài học, xem/tạm dừng video theo mốc chương, nghe thuyết minh tiếng Việt và đọc bảng _Nên làm / Cần tránh_.
  - Hệ thống tự đánh dấu _Đã xem_ để tôi theo dõi đã học bao nhiêu bài.

### US-03: Làm bài kiểm tra kiến thức & Pass để mở khóa lập lộ trình

- **Là một** phụ huynh chuẩn bị áp dụng phương pháp cho con,
- **Tôi muốn** làm một bài kiểm tra nhanh 5 câu tình huống dựa trên học liệu vừa xem và chỉ mở khóa bước Lập lộ trình khi đạt tối thiểu 4/5 câu đúng (kèm giải thích chi tiết câu sai để làm lại ngay, và có lối tắt chế độ Demo tách biệt cho người trình diễn),
- **Để** chắc chắn tôi hiểu đúng nguyên tắc an toàn (không ép ăn, không giấu rau vào món cũ, đổi 1 đặc tính mỗi lần) trước khi lên lịch cho con.
- **Điều kiện hoàn thành (DoD)**:
  - Bước Lập lộ trình bị khóa khi chưa đạt ≥ 4/5 câu đúng.
  - Khi làm sai, thấy giải thích cụ thể và quay lại xem đúng bài học liên quan rồi làm lại không giới hạn.
  - Khi đạt ≥ 4/5 câu đúng (hoặc bấm nút Demo nhanh riêng), mở khóa ngay bước Lập lộ trình và lưu trạng thái Pass.

### US-04: Chọn kế hoạch can thiệp mẫu gợi ý

- **Là một** phụ huynh lần đầu lập lộ trình cho con,
- **Tôi muốn** chọn nhanh một kế hoạch mẫu gợi ý theo thời lượng (1 tuần / 1 tháng / 2 tháng) đã sắp sẵn các hoạt động theo đúng phương pháp vừa học,
- **Để** bắt đầu đồng hành cùng con ngay trong ngày mà không mất thời gian tự soạn từ đầu.
- **Điều kiện hoàn thành (DoD)**:
  - Có sẵn các gói mẫu 1 tuần, 1 tháng, 2 tháng gắn đúng phương pháp từ Bước 2.
  - Chọn gói mẫu là sinh ngay bảng lịch theo ngày (`Thứ 2`–`CN`) và bữa ăn (`Sáng` / `Trưa` / `Tối`).

### US-05: Chỉnh sửa trực tiếp kế hoạch mẫu gợi ý theo lịch của con

- **Là một** phụ huynh có lịch sinh hoạt và khẩu vị riêng của con,
- **Tôi muốn** đổi thứ/bữa ăn, sửa tên món mục tiêu (ví dụ đổi _Cà rốt nướng que_ thành _Bí đỏ hấp cắt vuông_), đổi thời lượng hoặc xóa bớt hoạt động trong kế hoạch mẫu,
- **Để** lịch can thiệp khớp thực tế sinh hoạt của gia đình mà vẫn giữ khung gợi ý chuẩn.
- **Điều kiện hoàn thành (DoD)**:
  - Chỉnh sửa được trực tiếp món, ngày, bữa ăn hoặc xóa hoạt động trên lịch gợi ý.
  - Mọi thay đổi được lưu bền vững vào `localStorage`.

### US-06: Tự lên kế hoạch can thiệp cá nhân hóa từ đầu

- **Là một** phụ huynh muốn chủ động tự sắp xếp hoạt động cho con,
- **Tôi muốn** tự tạo hoạt động mới (nhập tên hoạt động/món làm quen, chọn phương pháp áp dụng, chọn thứ và bữa ăn trong ngày),
- **Để** tự do xây dựng lịch trình cá nhân hóa theo nhịp riêng của con.
- **Điều kiện hoàn thành (DoD)**:
  - Form thêm hoạt động riêng đơn giản, rõ ràng.
  - Hoạt động tự tạo xuất hiện ngay trên lịch đúng ngày/bữa đã chọn và đánh giá được như hoạt động mẫu.

### US-07: Đánh giá hiệu quả cuối mỗi hoạt động theo 3 cấp hằng ngày

- **Là một** phụ huynh vừa hoàn thành một hoạt động cho con làm quen món mới (ví dụ ăn thêm rau vào bữa tối),
- **Tôi muốn** điền ngay form đánh giá 3 cấp độ (**Con chưa ăn** / **Con đã ăn** / **Con thích ăn**) theo ngày thực hiện kèm ghi chú ngắn tùy chọn,
- **Để** ghi lại phản ứng thực tế của con mỗi ngày mà không bị áp lực hay trừ sao khi con chưa ăn.
- **Điều kiện hoàn thành (DoD)**:
  - Bấm _Hoàn thành_ một hoạt động sẽ hiện form chọn 1 trong 3 cấp: `Con chưa ăn`, `Con đã ăn`, `Con thích ăn`.
  - Chọn `Con chưa ăn` vẫn lưu thành công 1 lượt tiếp xúc tích cực và cộng +1 sao khích lệ (không bao giờ trừ sao).
  - Bản ghi lưu đầy đủ ngày (`YYYY-MM-DD`), hoạt động, phương pháp, cấp độ và ghi chú.

### US-08: Xem tổng hợp & phân tích tác động theo Ngày / Tuần / Tháng / Năm

- **Là một** phụ huynh theo dõi hiệu quả can thiệp lâu dài,
- **Tôi muốn** chuyển đổi xem báo cáo theo **Ngày / Tuần / Tháng / Năm** để thấy các chỉ số tác động (% duy trì lịch, % _Đã ăn + Thích ăn_, % _Thích ăn_, số lượt tiếp xúc, hiệu quả theo từng phương pháp) cùng kết luận tổng quan rõ ràng rằng **con đang cải thiện tốt hơn, đang tiến triển hay chưa cải thiện**,
- **Để** biết phương pháp hiện tại có hiệu quả với con không, nên duy trì cách nào và khi nào cần điều chỉnh hoặc gặp chuyên gia.
- **Điều kiện hoàn thành (DoD)**:
  - Bộ lọc 4 chu kỳ (`Ngày` / `Tuần` / `Tháng` / `Năm`) cập nhật chính xác số liệu và biểu đồ.
  - Hiển thị phân tích tổng quan 3 trạng thái (_Cải thiện rõ rệt_ / _Đang tiến triển bước đầu_ / _Chưa cải thiện rõ_) kèm gợi ý bước tiếp theo và nhắc cờ đỏ chuyên khoa khi cần.

---

## 3. Luồng trải nghiệm tổng quan

1. **Bước 1 (`US-01`)**: Nhận diện vấn đề kén ăn / Chọn ví dụ mẫu
2. **Bước 2 (`US-02`)**: Xem 3 học liệu & video hướng dẫn từ nghiên cứu
3. **Bước 3 (`US-03`)**: Làm bài kiểm tra 5 câu → Pass (≥ 4/5) để mở khóa
4. **Bước 4 (`US-04`, `US-05`, `US-06`, `US-07`)**: Chọn mẫu / Sửa mẫu / Tự lập lộ trình → Đánh giá cuối hoạt động 3 cấp theo ngày
5. **Bước 5 (`US-08`)**: Tổng hợp Ngày / Tuần / Tháng / Năm & Phân tích tác động tổng quan

---

## 4. Ràng buộc & Ghi chú UX

- Toàn bộ luồng dùng câu chữ bình dân, hiển thị 1 mục tiêu chính mỗi bước để phụ huynh lần đầu dễ hiểu và dễ thao tác ngay trên điện thoại lẫn máy tính.
- Luôn giữ nguyên tắc khích lệ tích cực (_Token Economy_ chỉ cộng sao, không trừ sao phạt) và ranh giới hỗ trợ giáo dục tại nhà.
