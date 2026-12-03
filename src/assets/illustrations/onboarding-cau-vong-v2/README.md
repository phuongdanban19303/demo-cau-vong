# Bộ 4 slide giới thiệu Cầu Vồng — phiên bản 2

Ngày tạo: 03/12/2026. Công cụ: image_gen tích hợp. Bộ ảnh PNG dọc, chữ tiếng Việt đã nằm trong ảnh; màu pastel, nét hoạt hình 2D theo linh vật và gia đình sẵn có của dự án.

| Thứ tự | File                        | Nội dung                                                                     | Tiêu đề trong ảnh         |
| ------ | --------------------------- | ---------------------------------------------------------------------------- | ------------------------- |
| 1      | 01-hieu-pho-tu-ky.png       | Giới thiệu phổ tự kỷ qua sự khác biệt trong giao tiếp, cảm giác và hoạt động | Hiểu con từ hôm nay       |
| 2      | 02-chuyen-gia-y-te.png      | Giới thiệu chuyên gia y tế đồng hành cùng gia đình                           | Chuyên gia y tế đồng hành |
| 3      | 03-tien-bo-cua-con.png      | Nhật ký kỹ năng và ghi nhận nỗ lực của con                                   | Mỗi bước nhỏ đều quý      |
| 4      | 04-lich-tap-va-hoc-lieu.png | Lịch trực quan, video, sách tranh và thẻ học                                 | Lịch rõ ràng, học dễ dàng |

## Gắn bằng Antigravity

Có thể dán yêu cầu sau vào Antigravity:

> Dùng 4 ảnh PNG trong `src/assets/illustrations/onboarding-cau-vong-v2/` làm carousel giới thiệu App Cầu Vồng theo thứ tự 01 → 04. Đây là bộ ảnh hoàn chỉnh có thương hiệu, tiêu đề và mô tả trong ảnh. Hiển thị toàn ảnh theo đúng tỷ lệ gốc, `width: 100%; height: auto` hoặc `object-fit: contain`; giữ nguyên tỷ lệ, giữ rõ chữ và nhân vật. Dùng nền kem #FFF8ED. Thêm chấm điều hướng và nút thật của app phía dưới ảnh, ngoài vùng tranh: “Tiếp tục” ở slide 1–3, “Bắt đầu” ở slide 4. Các nút phải nối vào luồng hiện có. Cho phép vuốt và chuyển bằng nút, có tên truy cập cho các nút, mô tả ảnh bằng tiếng Việt. Chuyển slide theo thao tác của người dùng, hỗ trợ prefers-reduced-motion. Nội dung tiêu đề và mô tả đã có trong PNG; dùng văn bản hỗ trợ trình đọc màn hình khi cần. Áp dụng quy trình Story/Spec, TDD và verify của repo khi triển khai carousel.

Ảnh được tạo để bàn giao cho bước gắn giao diện; phiên này chỉ thêm tài nguyên, chưa sửa luồng ứng dụng.

## Nội dung hỗ trợ truy cập

1. Hiểu con từ hôm nay. Khám phá phổ tự kỷ, tôn trọng nét riêng. Mẹ và các bé giao tiếp, vẽ và chơi theo những cách khác nhau.
2. Chuyên gia y tế đồng hành. Lắng nghe, thấu hiểu và đồng hành cùng con. Ba chuyên gia y tế minh họa trò chuyện cùng mẹ và bé.
3. Mỗi bước nhỏ đều quý. Ghi lại kỹ năng mới, trân trọng nỗ lực. Mẹ cùng bé ghi nhận các hoạt động vào sổ tiến bộ.
4. Lịch rõ ràng, học dễ dàng. Lịch tập và học liệu trong một nơi. Lịch bằng hình ảnh, video, sách tranh và thẻ học bên cạnh mẹ và bé.

## Nguồn và kiểm tra hình

- Tham khảo bố cục từ ảnh Vuihoc do người dùng cung cấp.
- Tham khảo phong cách và nhân vật từ `../hero-rainbow-2d.jpg` và `../rainbow-mascot.jpg`.
- Giữ bản gốc các tài nguyên đã có, lưu bộ mới trong thư mục riêng.
- Đã xem trực tiếp cả 4 kết quả: đúng thứ tự nội dung, chữ tiếng Việt đủ dấu, cùng hệ nhân vật và màu sắc, không có nhãn Vuihoc.
- Đây là tranh giới thiệu; các thẻ, lịch và nhật ký trong tranh mang tính minh họa.
- Prompt gốc dùng để tạo từng ảnh được lưu trong `generation-prompts.txt`.

Banner số 2 đã thay bằng hình giới thiệu chuyên gia y tế theo yêu cầu. Các nhân vật chuyên gia là minh họa, chưa gắn tên hoặc hồ sơ cá nhân thực tế. Slide 1, 3 và 4 giữ nguyên. Ảnh tham chiếu khi chỉnh sửa slide 2 là bản "02-giai-phap-dong-hanh.png" trong bộ v1. Kích thước cả bộ: 941 × 1672 px.
