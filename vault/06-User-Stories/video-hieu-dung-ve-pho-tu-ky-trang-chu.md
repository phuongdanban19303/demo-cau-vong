# User Stories: Xem Video “Hiểu đúng về phổ tự kỷ” trên Trang chủ Bố mẹ

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-09
- **Spec liên quan**: [video-hieu-dung-ve-pho-tu-ky-trang-chu.md](../02-Specs/video-hieu-dung-ve-pho-tu-ky-trang-chu.md)
- **Tài liệu nguồn**: Yêu cầu cập nhật Trang chủ bố mẹ Cầu Vồng Ổn, video `videos/hieu-ve-pho-tu-ky/renders/hieu-ve-pho-tu-ky.mp4`, ảnh bìa `src/assets/illustrations/hieu-dung-ve-pho-tu-ky-video-cover.png`.

---

## 1. Chân dung người dùng (Persona)

- **Vai trò chính**: Phụ huynh có con nhỏ đang tìm hiểu về phổ tự kỷ trên điện thoại di động.
- **Bối cảnh & Nhu cầu cốt lõi**: Phụ huynh thường mở ứng dụng trên điện thoại trong thời gian ngắn, cần xem nhanh một video giải thích dễ hiểu ngay tại khối “Hiểu đúng về phổ tự kỷ” trên Trang chủ, đồng thời vẫn giữ nguyên quyền chủ động bật/dừng video và có thể mở cẩm nang đọc thêm khi cần.

---

## 2. Danh sách User Stories

### US-01: Nhìn rõ ảnh bìa video 16:9 trên điện thoại

- **Là một** phụ huynh sử dụng Cầu Vồng Ổn trên điện thoại,
- **Tôi muốn** thấy trọn vẹn ảnh bìa 16:9 của video “Hiểu đúng về phổ tự kỷ” ngay trong khối cùng tên dưới mục “Khám phá thêm”,
- **Để** đọc rõ tiêu đề trên ảnh mà không bị cắt chữ và nhận ra ngay nội dung video.
- **Điều kiện hoàn thành (DoD)**:
  - Khối “Hiểu đúng về phổ tự kỷ” hiển thị ảnh `src/assets/illustrations/hieu-dung-ve-pho-tu-ky-video-cover.png` trọn khung ngang `16:9`.
  - Không cắt xén chữ trên ảnh ở màn hình di động (`390px`).
  - Nút “Xem video” là hành động chính, nút “Đọc cẩm nang” là hành động phụ.

### US-02: Mở và điều khiển video trong hộp thoại trên Trang chủ

- **Là một** phụ huynh,
- **Tôi muốn** chạm vào ảnh bìa hoặc nút “Xem video” để mở trình phát video ngay trong hộp thoại trên Trang chủ,
- **Để** xem video mà không bị mất vị trí đang đọc và chủ động điều khiển phát/dừng.
- **Điều kiện hoàn thành (DoD)**:
  - Chạm ảnh bìa hoặc nút “Xem video” mở hộp thoại phát video trên Trang chủ.
  - Video không tự động phát trước khi có thao tác của phụ huynh.
  - Trình phát có đầy đủ nút điều khiển (`controls`), hỗ trợ phát/tạm dừng/tua.
  - Khi đóng hộp thoại (nút Đóng, bấm nền ngoài hoặc phím `Escape`), video dừng ngay (`pause()`) và trả lại tiêu điểm hợp lý.

### US-03: Giữ nguyên điều hướng banner và cẩm nang hiện có

- **Là một** phụ huynh đã quen giao diện Trang chủ,
- **Tôi muốn** banner “Hiểu về phổ tự kỷ” vẫn dẫn tới đúng khối này và nút “Đọc cẩm nang” vẫn mở cẩm nang lật trang như cũ,
- **Để** mọi luồng trải nghiệm khác trên Trang chủ không bị xáo trộn.
- **Điều kiện hoàn thành (DoD)**:
  - Chạm banner “Hiểu về phổ tự kỷ” trong mục “Khám phá thêm” cuộn và focus đúng khối “Hiểu đúng về phổ tự kỷ”.
  - Chạm nút “Đọc cẩm nang” mở hộp thoại `AutismFlipBookDialog` hiện có.
  - Không thay đổi vị trí hoặc giao diện các mục khác ngoài khối này.

---

## 3. Luồng trải nghiệm tổng quan

1. Phụ huynh vào Trang chủ bố mẹ → xem mục “Khám phá thêm” hoặc chọn banner “Hiểu về phổ tự kỷ” để cuộn tới khối “Hiểu đúng về phổ tự kỷ”.
2. Trong khối “Hiểu đúng về phổ tự kỷ”, phụ huynh thấy ảnh bìa 16:9 rõ chữ, nút chính “Xem video” và nút phụ “Đọc cẩm nang”.
3. Chạm ảnh bìa hoặc “Xem video” → mở hộp thoại trình phát video; video chờ phụ huynh nhấn phát, có thanh điều khiển và tự dừng khi đóng hộp thoại.
4. Chạm “Đọc cẩm nang” → mở hộp thoại cẩm nang lật trang như hiện tại.

---

## 4. Ràng buộc & Ghi chú UX

- Tuân thủ dịu giác quan (`prefers-reduced-motion`), tối giản chữ và giữ nguyên toàn bộ bố cục không liên quan trên Trang chủ.
- Khi hộp thoại video đang mở, không bật các popup cuộn cuối trang (`hasAnyModalOpen`).
