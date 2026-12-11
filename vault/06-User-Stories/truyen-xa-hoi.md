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

---

## US-04: Video hoạt hình 3D tương tác 2 chiều cho “Khi nghe tiếng ồn lớn” (`loud-noise`)

- **Là** phụ huynh chuẩn bị giúp con ứng phó tiếng ồn bất ngờ (còi xe, máy xay...),
- **Tôi muốn** mở chế độ **Xem video thực hành** (`Video thực hành • 2–3 phút`) cho truyện _“Khi nghe tiếng ồn lớn”_ với sân khấu 3D êm dịu và 4 nút ngôi sao tua nhanh (`🔊 Nghe ồn`, `🎧 Che tai`, `✋ Báo bố mẹ`, `🌬️ Thở êm`),
- **Để** tập tương tác 2 chiều qua lại trực tiếp cùng con (hỏi–đáp, cùng che tai/đeo tai nghe, trò chơi _“Nắm tay là dừng ồn!”_, và đồng điều hòa thở bong bóng 2 nhịp).

### Tiêu chí chấp nhận

1. Thẻ _“Khi nghe tiếng ồn lớn”_ hiển thị nhãn `Video thực hành • 2–3 phút` và nút `Xem video thực hành` (bỏ trình đọc trang tĩnh).
2. Hộp thoại phát video có nền sân khấu 3D `loud-noise-stage-bg.webp`, dải **4 nút ngôi sao 3D nổi** tua chính xác tới 4 vòng tương tác, nhãn và màn hình hoàn thành hiển thị đúng `4 ngôi sao`.
3. Modal _“Mẹo bố mẹ”_ hiển thị gợi ý thực hành 2 chiều riêng cho tình huống tiếng ồn lớn (không nhầm sang mẹo cắt tóc).
4. Tôn trọng `prefers-reduced-motion` và giữ bền vững trạng thái hoàn thành trong `FamilyState`.

---

## US-05: Video hoạt hình 3D tương tác 2 chiều cho “Chờ đến lượt chơi” (`wait-turn`)

- **Là** phụ huynh chuẩn bị giúp con chơi cầu trượt và luân phiên vui vẻ ở sân chơi,
- **Tôi muốn** mở chế độ **Xem video thực hành** (`Video thực hành • 2–3 phút`) cho truyện _“Chờ đến lượt chơi”_ với nền sân khấu 3D sân chơi nắng dịu và 4 nút ngôi sao tua nhanh (`🛝 Quan sát`, `👣 Đứng chờ`, `🖐️ Đếm 1-2-3`, `🎉 Đến lượt`),
- **Để** tập tương tác 2 chiều qua lại trực tiếp cùng con (hỏi gọi tên lượt chơi, cùng đứng gọn ở điểm chờ 5 giây, chạm từng ngón tay đếm chậm 1–2–3, và trao lượt + đập tay ăn mừng ngay sau tiếng “Ba!”).

### Tiêu chí chấp nhận

1. Thẻ _“Chờ đến lượt chơi”_ hiển thị nhãn `Video thực hành • 2–3 phút` và nút `Xem video thực hành` (bỏ trình đọc trang tĩnh).
2. Hộp thoại phát video có nền sân khấu 3D `wait-turn-stage-bg.webp`, dải **4 nút ngôi sao 3D nổi** tua chính xác tới 4 vòng tương tác, nhãn và màn hình hoàn thành hiển thị đúng `4 ngôi sao`.
3. Modal _“Mẹo bố mẹ”_ hiển thị gợi ý thực hành 2 chiều riêng cho tình huống chờ đến lượt chơi.
4. Tôn trọng `prefers-reduced-motion` và giữ bền vững trạng thái hoàn thành trong `FamilyState`.
