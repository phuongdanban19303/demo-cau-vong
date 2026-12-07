# User Stories: Tối ưu Góc Học Tập 1 trang, hiển thị đúng độ tuổi bé & giao diện 3D pastel

- **Trạng thái**: Linked to Spec
- **Ngày tạo**: 2026-12-07
- **Spec liên quan**: [toi-uu-goc-hoc-tap-1-trang-3d-pastel.md](../02-Specs/toi-uu-goc-hoc-tap-1-trang-3d-pastel.md)
- **Tài liệu nguồn**: Yêu cầu trực tiếp từ phụ huynh/chủ sản phẩm (tối ưu từ [goc-hoc-tap-16-bai.md](./goc-hoc-tap-16-bai.md) và [toi-uu-ui-hoc-lieu.md](../02-Specs/toi-uu-ui-hoc-lieu.md))

---

## 1. Chân dung người dùng (Persona)

- **Vai trò chính**: Phụ huynh có con nhỏ trong phổ tự kỷ sử dụng App Cầu Vồng trên điện thoại.
- **Bối cảnh & Nhu cầu cốt lõi**: Khi mở tab **Góc Học Tập**, phụ huynh muốn thấy toàn bộ học liệu hiện có trên **một trang duy nhất** dễ hiểu, biết ngay phần nào dành cho nhu cầu của con và phần nào là bài học giao tiếp đúng **độ tuổi thật của con**, không phải tự chọn lại độ tuổi hay bấm qua lại giữa hai màn hình tách rời, đồng thời giao diện dịu mắt với màu pastel, chiều sâu 3D và icon sinh động.

---

## 2. Danh sách User Stories

### US-01: Xem toàn bộ học liệu trong 1 bộ lọc thống nhất, không dài lan man

- **Là một** phụ huynh,
- **Tôi muốn** mở **Góc Học Tập** và dùng 1 thanh bộ lọc chủ đề duy nhất để xem toàn bộ học liệu (bao gồm học liệu thực hành, bài học giao tiếp theo tuổi trong nhóm _Giao tiếp & Xã hội_ và đầy đủ 40 bài tập từ sheet _Bài tập_),
- **Để** không phải cuộn qua nhiều mục tách rời hay bị lặp thông tin.
- **Điều kiện hoàn thành (DoD)**:
  - Chỉ có 1 thanh bộ lọc duy nhất trên trang gồm `Phù hợp với [Tên bé]`, `Tất cả`, `Đã lưu`, 7 chủ đề hiện có và 2 chủ đề mới (`Hiểu lời & Làm theo`, `Tập nói & Diễn đạt`).
  - Các bài học giao tiếp theo tuổi nằm gọn trong `Giao tiếp & Xã hội` (và `Tất cả`) trên cùng 1 lưới thẻ.
  - Tổng hợp đủ 40 bài tập `BT01`–`BT40` từ sheet `Bài tập`.

### US-02: Tự động hiển thị đúng độ tuổi của bé, không cho chọn độ tuổi

- **Là một** phụ huynh đã khai báo thông tin của bé trong hồ sơ,
- **Tôi muốn** phần độ tuổi ở **Góc Học Tập** hiển thị tự động đúng theo ngày sinh/nhóm tuổi của con thay vì hộp chọn dropdown,
- **Để** các bài học giao tiếp được lọc sẵn đúng lứa tuổi của bé mà không gây thao tác thừa hoặc nhầm lẫn.
- **Điều kiện hoàn thành (DoD)**:
  - Loại bỏ hoàn toàn ô chọn `<select>` độ tuổi.
  - Hiển thị thẻ/nhãn độ tuổi chỉ đọc đúng với hồ sơ bé (ví dụ: `Bé Bông · 3 tuổi 5 tháng · Từ 2 đến dưới 4 tuổi`, hoặc theo `ageGroup` đã lưu).
  - Các bài học giao tiếp tự động lọc theo nhóm tuổi tương ứng của bé.

### US-03: Giao diện 3D pastel dịu mắt và icon đẹp hơn

- **Là một** phụ huynh đồng hành cùng con,
- **Tôi muốn** **Góc Học Tập** có màu sắc pastel dịu giác quan, thẻ nổi 3D mềm mại và bộ icon 3D đẹp mắt,
- **Để** việc tìm và đọc học liệu mỗi ngày nhẹ nhàng, thân thiện và đồng bộ với toàn bộ ứng dụng.
- **Điều kiện hoàn thành (DoD)**:
  - Biểu tượng chính ở đầu trang dùng `ZdogIcon3D` (`study-corner`) kèm fallback SVG 3D.
  - Các nhóm kỹ năng và thẻ học liệu dùng icon màu pastel phong cách 3D clay/glossy, thẻ card có chiều sâu nhẹ, tuân thủ `prefers-reduced-motion: reduce`.

---

## 3. Luồng trải nghiệm tổng quan

1. Phụ huynh bấm tab **Góc Học Tập** → mở 1 trang thống nhất hiển thị Hero 3D pastel, nhãn **Độ tuổi của bé** (khóa theo hồ sơ), thẻ tóm tắt 2 loại học liệu, thanh tìm kiếm và bộ lọc phạm vi.
2. Phụ huynh xem ngay **Học liệu theo nhu cầu của bé** (22 bài thực hành) và **Bài học giao tiếp theo độ tuổi của bé** (lọc tự động theo tuổi bé, phân theo 6 nhóm kỹ năng kèm số lượng).
3. Chạm **Mở học liệu** mở modal hướng dẫn chi tiết + video minh họa + trắc nghiệm; chạm vào một **Bài học giao tiếp** mở trang bài học (`?bai=...`) với Video demo, Bài đọc, Trắc nghiệm và quay lại đúng vị trí trên trang Góc Học Tập.

---

## 4. Ràng buộc & Ghi chú UX

- Tuân thủ Quy chuẩn 2D/3D pastel dịu giác quan (`prefers-reduced-motion: reduce`), tối giản chữ trên thẻ (`<= 7` từ tiêu đề, `<= 12` từ mô tả ngắn).
- Không để tràn ngang ở các mốc `320px`, `360px`, `390px`, `430px`, `768px`.
