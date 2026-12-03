# Ba banner ngang có chữ — Cầu Vồng

Bộ ảnh hoàn chỉnh đã có tiêu đề và ý chính bằng tiếng Việt, sinh bằng image_gen tích hợp. Phong cách hoạt hình 2D pastel, tỷ lệ khoảng 5:2, 1983 × 793 px.

| File                     | Tiêu đề              | Các ý chính                                           |
| ------------------------ | -------------------- | ----------------------------------------------------- |
| 01-hieu-hanh-vi.png      | Hiểu hành vi của con | Yếu tố khởi phát → Biểu hiện của trẻ → Nhu cầu hỗ trợ |
| 02-ho-tro-giao-tiep.png  | Hỗ trợ giao tiếp     | Chơi tương tác, Cử chỉ, Thẻ hình AAC                  |
| 03-cham-soc-suc-khoe.png | Chăm sóc sức khỏe    | Giấc ngủ, Dinh dưỡng, Khám sức khỏe                   |

## Tích hợp

Đã dùng trong `HomeGuidanceBanners.tsx` ở đầu Trang chủ, trước phần chữ/nút hero. Mỗi lần hiện một banner; vuốt ngang hoặc chọn chấm để đổi. Giữ phần học liệu và nội dung chi tiết bên dưới. Khung banner tối đa 33svh, ảnh `object-fit: contain`, không cắt chữ hoặc kéo méo ảnh. Không chồng thêm chữ lên ảnh.

Chạm banner hành vi mở Hiểu con; banner giao tiếp mở chủ đề giao tiếp; banner sức khỏe mở học liệu. Mô tả alt đọc đầy đủ tiêu đề và ý chính của từng ảnh. Carousel không tự chuyển.

Bản nền chưa có chữ ở thư mục `home-guidance-v1` là tài nguyên tham khảo; ứng dụng dùng bộ v2 có chữ này.

## Cơ sở nội dung

- [NICE CG170: hỗ trợ và quản lý tự kỷ ở trẻ em](https://www.nice.org.uk/guidance/cg170/chapter/Recommendations): mục 1.3.1 về hỗ trợ giao tiếp qua chơi cùng người chăm sóc; 1.4 về xem xét yếu tố sức khỏe, giao tiếp và môi trường liên quan hành vi; 1.7 về giấc ngủ, ăn uống và sức khỏe đồng diễn.
- [ASHA: Giao tiếp tăng cường và thay thế (AAC)](https://www.asha.org/practice-portal/professional-issues/augmentative-and-alternative-communication/): cử chỉ, bảng/thẻ hình và phương tiện khác hỗ trợ bày tỏ nhu cầu, lựa chọn.

Các banner là tóm tắt giáo dục để dẫn vào nội dung chi tiết. “Yếu tố khởi phát” nói về bối cảnh hành vi, không khẳng định nguyên nhân của tự kỷ. Nhân vật y tế là minh họa. Không có tên bác sĩ, chứng nhận hoặc cam kết điều trị.

## Nguồn tạo ảnh

`generation-prompts.txt` lưu prompt nền, prompt thêm chữ và các lần chỉnh cuối. Giữ bản tạo gốc trong Codex; ảnh cuối đã được sao chép vào dự án.
