# Đặc tả: Thời khóa biểu Đồng hành thông minh (Kéo–Thả, Tự điều chỉnh nhịp & Lịch hình ảnh cho con)

## 1. Mục tiêu

Nâng cấp toàn diện **Bước 3: Thời khóa biểu Đồng hành** để thực sự khoa học, nhẹ nhàng với trẻ đặc biệt và tiện lợi tối đa cho phụ huynh:

1. **Làm nổi bật “Hôm nay” & quản lý trực tiếp từng ô**:
   - Đánh dấu rõ cột **Hôm nay** trên lưới 7 ngày (`Thứ 2 .. CN`).
   - Cho phép phụ huynh chọn bài (bao gồm đầy đủ 16 hoạt động tương tác), chọn thứ trong tuần (`Thứ 2..CN`, mặc định Hôm nay) và buổi (`Sáng / Chiều / Tối`) để thêm vào lịch.
   - Hỗ trợ **đổi thứ / đổi buổi** và **xóa bớt bài** trực tiếp trên thẻ hoặc trong modal chi tiết.
2. **Kéo & Thả (Drag & Drop) trực quan giữa các ngày & buổi**:
   - Mỗi thẻ bài trên Thời khóa biểu hỗ trợ kéo (`draggable`) và thả vào bất kỳ ô `(dayIndex, slot)` nào trong tuần để dời lịch tức thì theo lịch sinh hoạt thật của gia đình, kèm phản hồi viền vùng thả rõ ràng.
3. **Tự điều chỉnh nhịp độ theo phản hồi của trẻ (`Còn khó khăn / Bình thường / Hợp tác tốt`)**:
   - Bấm **`Còn khó khăn`**: tự động giảm tải tuần đang xem (rút gọn thời lượng còn 5–10 phút/buổi và chèn thêm 1 buổi điều hòa nhẹ như _Thư giãn Góc yên tĩnh_) kèm thông báo rõ cho bố mẹ.
   - Bấm **`Hợp tác tốt`**: giữ nhịp chuẩn và mở rộng thêm gợi ý tương tác tích cực.
4. **Tách Nếp sinh hoạt cố định hằng ngày (TEACCH)**:
   - Hiển thị dải nhắc 3 **Nếp sinh hoạt lặp đều mỗi ngày** (_Cất giày khi về nhà_, _Rửa tay sạch trước khi ăn_, _Tắt màn hình 45p trước ngủ_) giúp trẻ có điểm tựa ổn định bên cạnh 3–4 buổi chơi kỹ năng/tuần.
5. **Lịch trình trực quan bằng hình bên Góc của con (`Sáng → Chiều → Tối`)**:
   - Bên `ChildHomeView`, hiển thị dải 3 khung **Sáng – Chiều – Tối** của hôm nay với sticker quen thuộc và trạng thái đã xong / sẵn sàng chơi.

---

## 2. Tiêu chí nghiệm thu

1. Kéo một nhiệm vụ từ ô nguồn thả vào ô `(dayIndex, slot)` đích cập nhật ngay vị trí thứ và buổi của nhiệm vụ đó trên bảng và lưu bền vững vào `localStorage`.
2. Đổi buổi / xóa nhiệm vụ trực tiếp từ modal/thẻ cập nhật đúng danh sách nhiệm vụ.
3. Bấm **Còn khó khăn** tự động điều chỉnh giảm tải (thời lượng ngắn hơn & thêm buổi thư giãn nếu chưa có).
4. Cột **Hôm nay** hiển thị nhãn `Hôm nay` rõ ràng; dải **Nếp sinh hoạt cố định hằng ngày** hiển thị trên Bước 3; Góc của con hiển thị khung **Sáng / Chiều / Tối** hôm nay.
5. Toàn bộ test hiện có, test mới, `typecheck`, `lint`, Prettier và `vite build` đều PASS.
