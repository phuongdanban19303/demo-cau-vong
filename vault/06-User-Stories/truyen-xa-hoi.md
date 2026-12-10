# User Stories — Tính năng 2/3: Truyện Xã Hội (Social Stories 4–6 tranh)

- **Ngày tạo:** 2026-12-10
- **Trạng thái:** Approved
- **Liên kết Spec:** [[02-Specs/truyen-xa-hoi]]
- **Liên kết Plan:** [[05-Plans/plan-truyen-xa-hoi]]

---

## US-01: Bố mẹ chọn Truyện Xã Hội phù hợp tình huống sắp diễn ra

- **Là** phụ huynh có con thuộc phổ tự kỷ,
- **Tôi muốn** mở nhanh kho Truyện Xã Hội ngắn (4–5 tranh/truyện) trong Góc Học Tập, lọc theo nhóm tình huống (`Giác quan`, `Sinh hoạt`, `Xã hội`),
- **Để** chuẩn bị tâm lý trước cho con 15–30 phút trước những tình huống dễ gây quá tải như đi cắt tóc, đến giờ đi ngủ, gặp tiếng ồn lớn hay chờ đến lượt.

### Tiêu chí chấp nhận

1. Trong tab **Góc Học Tập**, có thanh chuyển 2 phân mục rõ ràng: **`Bài học bố mẹ`** và **`Truyện Xã Hội`**.
2. Phụ huynh có thể mở và đọc **`Truyện Xã Hội`** ngay cả khi chưa hoàn tất hồ sơ 5 câu hỏi (giữ nguyên khóa đối với `Bài học bố mẹ`).
3. Kho truyện gồm 4 truyện chuẩn Carol Gray: _Khi con đi cắt tóc_, _Đến giờ đi ngủ_, _Khi nghe tiếng ồn lớn_, _Chờ đến lượt chơi_; có bộ lọc chủ đề và hiển thị trạng thái **Đã đọc cùng con**.

---

## US-02: Chế độ “Đọc cùng con” toàn màn hình dịu giác quan & đọc to tiếng Việt

- **Là** phụ huynh ngồi cạnh con xem chung trên điện thoại hoặc máy tính bảng,
- **Tôi muốn** mở chế độ **Đọc cùng con** toàn màn hình với tranh lớn, chữ ngắn to rõ, tên thật của con trong câu chuyện và nút đọc to tiếng Việt,
- **Để** con dễ tập trung vào từng bước mà không bị rối mắt bởi nút điều hướng hay quảng cáo.

### Tiêu chí chấp nhận

1. Mỗi trang hiển thị 1 tranh minh họa lớn, 1 tiêu đề ngắn, 1–2 câu văn tích cực (đã thay tên thật của bé), và thanh chấm tiến độ trang.
2. Có nút **Đọc to** (dùng `speakVietnamese`, tự dừng khi chuyển trang hoặc đóng) và nút **Trang trước** / **Trang tiếp** (hỗ trợ phím mũi tên và `Escape`).
3. Trang cuối có nút **Hoàn thành truyện**, lưu dấu vết đã đọc vào `FamilyState` (bền vững sau khi tải lại trang) và hiển thị lời khen nhẹ nhàng.

---

## US-03: Sẵn sàng tái sử dụng ở Góc của con & Lối vào nhanh trên Trang chủ

- **Là** phụ huynh sử dụng Cầu Vồng Ổn hằng ngày,
- **Tôi muốn** có một lối vào gọn nhẹ tới Truyện Xã Hội và trình đọc độc lập sạch sẽ,
- **Để** dễ mở nhanh khi cần và sau này có thể dùng lại trực tiếp trong Góc của con mà không phải viết lại.

### Tiêu chí chấp nhận

1. Toàn bộ logic, dữ liệu và component nằm gọn trong feature slice độc lập `src/features/social-stories/` (chỉ export qua `index.ts`).
2. `SocialStoryReader` không phụ thuộc vào shell của bố mẹ, chỉ nhận props (`story`, `childName`, `onClose`, `onComplete`).
