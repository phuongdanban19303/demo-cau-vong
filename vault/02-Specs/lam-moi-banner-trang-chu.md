# Spec: Làm mới banner Trang chủ

- **Trạng thái**: Implemented
- **Ngày tạo**: 2026-12-03
- **User Story**: [Làm mới banner Trang chủ](../06-User-Stories/lam-moi-banner-trang-chu.md)

## 1. Mục tiêu và ngữ cảnh

Đưa năm banner minh họa 2D đồng bộ và chữ tiếng Việt có tương phản cao vào đầu Trang chủ. Tiêu đề và tóm tắt giới thiệu ba mục Kiến thức cốt lõi cùng hai phần tiếp theo trên trang.

## 2. Yêu cầu

| Tiêu đề              | Tóm tắt                                    | Minh họa                                   |
| :------------------- | :----------------------------------------- | :----------------------------------------- |
| Hiểu hành vi của con | Yếu tố khởi phát, biểu hiện và cách hỗ trợ | Mẹ lắng nghe con ở góc yên tĩnh            |
| Hỗ trợ giao tiếp     | Chơi tương tác, cử chỉ và thẻ hình AAC     | Mẹ và con cùng chơi với thẻ hình           |
| Chăm sóc sức khỏe    | Giấc ngủ, dinh dưỡng và thăm khám          | Bác sĩ trò chuyện với phụ huynh và trẻ     |
| Hiểu về phổ tự kỷ    | Hiểu khác biệt, lắng nghe và đồng hành     | Hai trẻ chơi theo cách riêng bên phụ huynh |
| Đồng hành cùng con   | Học liệu theo độ tuổi và nhu cầu của con   | Bố và con cùng xem học liệu                |

- Dùng ảnh ngang 5:2, một tiêu đề và một tóm tắt ngắn nằm trong ảnh. Chữ đậm, có đủ dấu, đặt ở vùng nền sáng ít chi tiết.
- Giữ vùng banner trong khoảng một phần ba chiều cao màn hình. Hiển thị đủ ảnh, kể cả chữ và dấu.
- Ba banner đầu mở chi tiết chủ đề. Banner 4 và 5 cuộn đến phần Hiểu đúng về phổ tự kỷ và phần Đồng hành cùng con, đồng thời chuyển tiêu điểm đến phần tương ứng.
- Khi banner cuộn đến một phần, popup cuối trang chờ người dùng cuộn tiếp để phần vừa chọn vẫn hiển thị.
- Giữ thao tác vuốt, dấu chấm chọn chủ đề, tự chuyển và hỗ trợ giảm chuyển động cho cả năm banner.

## 3. Tiêu chí nghiệm thu

- Khi chọn từng banner, app tải ảnh mới và đọc đúng tóm tắt. Chạm ba banner đầu mở chi tiết tương ứng. Chạm hai banner cuối đưa đến đúng phần trên trang.
- Khi xem ở 360 × 640, 390 × 844 và trên desktop, toàn bộ tiêu đề, tóm tắt và minh họa đều vừa khung.
- Năm hình có chung phong cách minh họa và khác màu theo chủ đề.

## 4. Kỹ thuật

- Đặt ảnh WebP trong `src/assets/illustrations/home-guidance-v3/` và cập nhật `HomeGuidanceBanners`.
- Tái sử dụng carousel, điều hướng và mô tả tiếp cận đang có. Kết nối hai banner cuối với các khu vực hiện có của `HomePage`.
