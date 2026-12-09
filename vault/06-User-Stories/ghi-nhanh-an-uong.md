# User Stories: Ghi nhanh theo độ tuổi cho bốn hạng mục

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-09
- **Spec liên quan**: [ghi-nhanh-an-uong.md](../02-Specs/ghi-nhanh-an-uong.md)
- **Tài liệu nguồn**: [Kế hoạch Ghi nhanh theo độ tuổi cho bốn hạng mục](../05-Plans/plan-ghi-nhanh-an-uong.md)

---

## 1. Chân dung người dùng (Persona)

- **Vai trò chính**: Phụ huynh có con từ đủ 2 tuổi đến trước sinh nhật 9 tuổi (2–8 tuổi tròn).
- **Bối cảnh & Nhu cầu cốt lõi**: Cần ghi nhanh sinh hoạt hằng ngày ngay trên Trang chủ cho bốn hạng mục (**Ăn uống**, **Giấc ngủ**, **Đi tiểu**, **Tâm trạng**) với trường cấu trúc rõ nghĩa, gợi ý ưu tiên theo tuổi tròn (`2–3`, `4–5`, `6–8`), tham khảo chuẩn nguồn y khoa, và tổng hợp 7 ngày chính xác để trao đổi với bác sĩ hoặc giáo viên.

---

## 2. Danh sách User Stories

### US-01: Ghi nhận bữa ăn chuẩn hóa theo phần đã dọn

- **Là một** phụ huynh có con 2–8 tuổi,
- **Tôi muốn** ghi nhận bữa ăn bằng 3 thao tác (chọn **Loại bữa**, chọn **Lượng đã ăn**, nhấn **Lưu ghi nhận**) cùng tùy chọn **Thêm chi tiết**,
- **Để** lưu chính xác mức ăn thực tế trên phần đã dọn (kể cả **0%**, **Chưa rõ**, **Hết** và **Ăn thêm**) mà không tốn nhiều thời gian.
- **Điều kiện hoàn thành (DoD)**:
  - Có đủ 4 loại bữa (`Sáng`, `Trưa`, `Tối`, `Bữa phụ`) và 7 mức lượng ăn (`0%`, `Vài miếng đến ¼`, `Khoảng ½`, `Khoảng ¾`, `Gần hết`, `Hết`, `Chưa rõ`).
  - Nút **Lưu ghi nhận** chỉ bật khi chọn đủ loại bữa và lượng ăn; các trường tùy chọn thu gọn mặc định trong **Thêm chi tiết**.
  - Lưu thành công giữ nguyên bản ghi cấu trúc sau khi tải lại trang và tách biệt giữa các workspace.

### US-02: Nhận gợi ý và tham khảo theo tuổi tròn tại ngày ghi

- **Là một** phụ huynh,
- **Tôi muốn** cả bốn form **Ăn uống**, **Giấc ngủ**, **Đi tiểu**, **Tâm trạng** tự ưu tiên trường chi tiết phù hợp nhóm tuổi (`2–3`, `4–5`, `6–8`) và hiển thị mục **Tham khảo theo tuổi** đúng mốc của tài liệu gốc,
- **Để** nhập nhanh ngữ cảnh phù hợp mà vẫn có thể chọn mọi trường cần thiết cho con (bỉm, nhắc nhở, thẻ hình hay tự nói).
- **Điều kiện hoàn thành (DoD)**:
  - Đăng ký và chỉnh sửa hồ sơ chấp nhận trẻ từ đủ 2 tuổi đến trước sinh nhật 9 tuổi (bao gồm trẻ đã tròn 8 tuổi) mà giữ nguyên phân nhóm lộ trình luyện tập hiện có (`2-4`, `4-6`, `6-8`).
  - Mỗi form tính tuổi tròn theo ngày địa phương tại `recordedAt`, ưu tiên gợi ý theo `2–3`, `4–5`, `6–8`, và giữ đúng mốc nguồn trong **Tham khảo theo tuổi** (ví dụ trẻ 2 tuổi vs 3 tuổi cho Ăn uống, Giấc ngủ và Tâm trạng).
  - Hồ sơ cũ thiếu ngày sinh dùng form chung và vẫn lưu được; trẻ ngoài phạm vi 2–8 tuổi vẫn xem được lịch sử 7 ngày.

### US-03: Ghi nhận Giấc ngủ qua đêm và tổng 24 giờ

- **Là một** phụ huynh,
- **Tôi muốn** phân biệt **Giấc đêm**, **Giấc ngày** và **Tổng 24 giờ**, ghi được giấc qua đêm (ví dụ 21:00 đến 06:00 hôm sau) và tổng thời gian thực ngủ,
- **Để** theo dõi chất lượng giấc ngủ và chỉ đối chiếu với khoảng tham khảo AASM theo tuổi khi đã ghi nhận tổng 24 giờ hợp lệ.
- **Điều kiện hoàn thành (DoD)**:
  - Chọn `Giấc đêm` hoặc `Giấc ngày` yêu cầu tình hình (`Ngủ dễ`, `Khó vào giấc`, `Thức giữa giấc`, `Chưa rõ`); chọn `Tổng 24 giờ` thay bằng `Tổng thời gian thực ngủ` (`giờ`/`phút` nguyên 1–1.440 phút hoặc `Chưa rõ`).
  - Tổng hợp 7 ngày lấy tối đa một bản tổng 24 giờ mới nhất mỗi ngày địa phương, chỉ đưa bản tổng đã biết và có tuổi hợp lệ vào mẫu số `n/N`, và đếm ngày `Chưa rõ` riêng.

### US-04: Ghi nhận Đi tiểu theo từng quan sát và bảo toàn Đi tiêu cũ

- **Là một** phụ huynh,
- **Tôi muốn** ô trên Trang chủ hiển thị **Đi tiểu** với ba trạng thái (`Đã đi tiểu`, `Chưa đi tiểu trong khoảng quan sát`, `Chưa rõ`), yêu cầu nhập thời lượng theo dõi khi chọn trạng thái thứ hai, và giữ nguyên **Đi tiêu** cũ trong lịch sử,
- **Để** theo dõi thói quen vệ sinh theo đúng bối cảnh (ở nhà, ở trường, dùng bỉm/bô/bồn cầu) mà không mất dữ liệu trước đây.
- **Điều kiện hoàn thành (DoD)**:
  - Trạng thái `Chưa đi tiểu trong khoảng quan sát` yêu cầu nhập `Đã theo dõi trong bao lâu` (giờ/phút dương) mới bật nút lưu.
  - Bỉm ướt lưu như một quan sát (`Cách biết: Thấy bỉm ướt`); bản ghi `bowel` cũ giữ nguyên nhãn `Đi tiêu` trong bộ lọc `Tất cả`.
  - Xem 7 ngày đếm riêng ba trạng thái: có đi tiểu, khoảng theo dõi chưa đi tiểu và chưa rõ.

### US-05: Ghi nhận Tâm trạng kèm nguồn thông tin

- **Là một** phụ huynh,
- **Tôi muốn** chọn nhãn cảm xúc trung tính (`Vui vẻ`, `Bình tĩnh`, `Buồn`, `Lo lắng`, `Khó chịu`, `Chưa rõ`) và tùy chọn ghi **Bố mẹ biết qua** (`Con nói/chọn thẻ`, `Người lớn quan sát`, `Chưa rõ`) cùng chi tiết tình huống,
- **Để** tôn trọng cách tự biểu đạt của trẻ ở mọi mức giao tiếp và tổng hợp chính xác số lần từng cảm xúc trong 7 ngày.
- **Điều kiện hoàn thành (DoD)**:
  - Chỉ yêu cầu chọn một nhãn cảm xúc để bật **Lưu ghi nhận**; **Bố mẹ biết qua** là tùy chọn ngay trên form.
  - Xem 7 ngày hiển thị số lần theo từng nhãn (đếm `Chưa rõ` riêng) và gắn nhãn nguồn ghi nhận trong danh sách theo ngày.

### US-06: Xem 7 ngày, tương thích lịch sử cũ và thử lại không trùng bản ghi

- **Là một** phụ huynh,
- **Tôi muốn** lọc lịch sử 7 ngày theo từng hạng mục để xem tổng hợp riêng của từng loại và thử lại khi lưu lỗi mà không bị ghi trùng,
- **Để** dữ liệu gia đình luôn chính xác và tách biệt giữa các workspace.
- **Điều kiện hoàn thành (DoD)**:
  - Bản ghi cũ chỉ có `observation` vẫn hiển thị nguyên văn ở lịch sử và nằm ngoài các tổng hợp định lượng mới.
  - Khi lưu lỗi, toàn bộ dữ liệu đang nhập được giữ nguyên và nút **Thử lại** gửi lại cùng ID và `recordedAt` ban đầu.

### US-07: Nhập "Ý kiến khác" cho các trường lựa chọn ở cả bốn hạng mục

- **Là một** phụ huynh có con gặp tình huống đa dạng trong sinh hoạt hằng ngày,
- **Tôi muốn** mọi nhóm lựa chọn chi tiết và nguồn thông tin trên bốn form Ghi nhanh (**Cách trẻ ăn**, **Địa điểm**, **Cách hỗ trợ vào giấc**, **Nơi ngủ**, **Hôm sau con thấy thế nào**, **Cách biết** đi tiểu, **Bỉm / Bô / Bồn cầu**, **Con báo / Được nhắc / Có hỗ trợ**, **Bố mẹ biết qua**, **Bối cảnh**) đều có nút **Khác** và mở ô nhập chữ **Ý kiến khác** ngay bên dưới khi chọn **Khác**,
- **Để** ghi lại đúng thực tế riêng của gia đình mà vẫn giữ gọn giao diện trên điện thoại và giữ nguyên các mốc tính toán 7 ngày.
- **Điều kiện hoàn thành (DoD)**:
  - Chạm **Khác** ở bất kỳ nhóm lựa chọn chi tiết/nguồn nào sẽ hiển thị ô nhập chữ tùy chọn (tối đa 120 ký tự) ngay dưới nhóm đó; không chọn **Khác** thì ô ẩn gọn.
  - Nội dung đã nhập được lưu vào payload (cắt khoảng trắng thừa, tối đa 120 ký tự), giữ nguyên qua tải lại trang, giữ nguyên bản nháp khi lưu lỗi/Thử lại và hiển thị rõ trong **Xem 7 ngày**.

### US-08: Chỉnh sửa và xóa có xác nhận sau khi ghi nhanh

- **Là một** phụ huynh,
- **Tôi muốn** thấy ngay nút **Chỉnh sửa** (mở modal chỉnh sửa riêng đồng bộ với giao diện form) và nút **Xóa** (mở hộp thoại xác nhận trước khi xóa) cho bản ghi vừa lưu trên Trang chủ cũng như từng mục trong **Xem 7 ngày**,
- **Để** sửa nhanh thông tin nhập nhầm hoặc xóa bản ghi dư mà vẫn giữ đúng ID, thời điểm ghi nhận ban đầu và không xóa nhầm.
- **Điều kiện hoàn thành (DoD)**:
  - Trên thẻ **Ghi nhanh hôm nay** (với bản ghi gần nhất hôm nay) và từng bản ghi trong **Xem 7 ngày** đều có nút **Chỉnh sửa** và **Xóa**.
  - Cả modal **Ghi nhận** và **Chỉnh sửa** đều có chiều cao cố định đồng nhất (không bị nhảy/co giãn khi mở rộng **Thêm chi tiết** hay **Tham khảo theo tuổi**), có dải tiêu đề 3D/2D đồng bộ ở trên, vùng cuộn mượt ở giữa và nút lưu ghim cố định bên dưới.
  - Chạm **Chỉnh sửa** mở modal riêng (`Chỉnh sửa <hạng mục>`) điền sẵn toàn bộ lựa chọn, trường chi tiết, **Ý kiến khác** và ghi chú hiện có; khi lưu giữ nguyên `id` và `recordedAt`.
  - Chạm **Xóa** mở modal xác nhận hiển thị tóm tắt bản ghi cần xóa và hai nút **Hủy** / **Xác nhận xóa**; xác nhận thành công cập nhật ngay tổng hợp 7 ngày và lưu bền qua tải lại trang.

### US-09: Điều hướng lịch sử 7 ngày và bộ chọn lịch theo tuần

- **Là một** phụ huynh,
- **Tôi muốn** xem mặc định hôm nay và 6 ngày trước trong **Xem 7 ngày**, lùi/tiến từng 7 ngày bằng hai nút **‹ 7 ngày trước** và **7 ngày sau ›**, hoặc bấm biểu tượng lịch (**Chọn ngày**) để nhảy thẳng đến tuần từ thứ Hai đến Chủ nhật chứa ngày bất kỳ trong quá khứ/hôm nay,
- **Để** đối chiếu nhanh từng giai đoạn ăn uống, giấc ngủ, đi tiểu, tâm trạng (kể cả khi tuần trống hay giao tháng/năm) mà không bị mất bộ lọc đang chọn.
- **Điều kiện hoàn thành (DoD)**:
  - Mặc định mở `Xem 7 ngày` hiển thị đủ `[hôm nay - 6 .. hôm nay]` theo giờ địa phương khi checkbox **Chỉ hiện ngày có ghi nhanh** chưa tích (ngày chưa có dữ liệu hiện **Chưa có ghi nhận**, chỉ giữ hộp chào trống khi chưa có bản ghi nào toàn lịch sử ở màn mở đầu); bấm **Chọn ngày** mở bộ chọn lịch chỉ cho chọn đến hôm nay, chọn ngày xong tự đóng và hiển thị đủ 7 ngày Thứ Hai → Chủ Nhật của tuần đó.
  - Hai nút **‹ 7 ngày trước** / **7 ngày sau ›** dịch theo từng tuần sau khi đã chọn lịch, và **7 ngày sau ›** bị vô hiệu hóa khi đang ở khoảng mới nhất; giữ nguyên bộ lọc hạng mục và loại bữa khi đổi khoảng ngày.
  - Trong tuần được chọn, đánh dấu nhẹ ngày đã chọn; ngày đã qua chưa có bản ghi hiện **Chưa có ghi nhận**; ngày tương lai trong tuần hiện tại hiện **Chưa đến ngày này**.
  - Chỉ khi phụ huynh tích vào checkbox **Chỉ hiện ngày có ghi nhanh** mới lọc ẩn các ngày trống/tương lai (áp dụng nhất quán ở cả chế độ 7 ngày trượt mặc định và chế độ tuần Thứ Hai → Chủ Nhật), đồng thời bộ chọn lịch hiển thị dạng bảng nổi cố định không làm co giãn chiều cao modal **Xem 7 ngày**.

---

## 3. Luồng trải nghiệm tổng quan

1. Trang chủ → Chạm một trong bốn ô **Ăn uống**, **Giấc ngủ**, **Đi tiểu**, **Tâm trạng** trên thẻ **Ghi nhanh hôm nay**.
2. Chọn trường bắt buộc của hạng mục (tùy chọn mở **Thêm chi tiết** hoặc **Tham khảo theo tuổi**) → Nhấn **Lưu ghi nhận**.
3. Nếu lưu lỗi → giữ nguyên dữ liệu, nhấn **Thử lại** cùng ID & thời điểm; nếu lưu thành công → đóng bảng, cập nhật số lần hôm nay và hiển thị xác nhận.
4. Chạm **Xem 7 ngày** → lọc theo hạng mục (và **Loại bữa** khi xem Ăn uống) để xem tóm tắt theo quy tắc riêng của từng hạng mục và danh sách từng ngày.

---

## 4. Ràng buộc & Ghi chú UX

- Phong cách hoạt hình 2D pastel dịu giác quan, tối giản chữ, nhãn trung tính, hỗ trợ `prefers-reduced-motion`, phục hồi focus khi đóng modal.
- Giao diện tối ưu cho màn hình điện thoại (nút chạm >= 44px, có thể cuộn nội dung, nút **Lưu ghi nhận** dễ chạm).
