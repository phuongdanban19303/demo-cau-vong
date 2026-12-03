# Checkpoint: Thay banner 2 bằng chuyên gia y tế

- Yêu cầu: Thay hình thứ 2 trong bộ slide bằng banner giới thiệu chuyên gia y tế.
- Tạo ảnh bằng image_gen tích hợp, chỉnh từ slide 2 cũ. Tiêu đề: “Chuyên gia y tế đồng hành”. Mô tả: “Lắng nghe, thấu hiểu và đồng hành cùng con.” Ba nhân vật chuyên gia minh họa bên mẹ và bé; giữ thương hiệu, linh vật, nét 2D và màu pastel.
- Bàn giao ảnh mới tại `src/assets/illustrations/onboarding-cau-vong-v2/02-chuyen-gia-y-te.png`, kích thước 941 × 1672 px. Bộ v2 gồm ảnh 1, 3, 4 giữ nguyên, README cập nhật và prompt chính xác. Gói tải: `output/cau-vong-4-slide-v2.zip`. Giữ bộ v1 để đối chiếu.
- Phạm vi phiên: Bàn giao tài nguyên ảnh cho Antigravity, chưa đổi import hay giao diện ứng dụng. Mã hiện tại vẫn đang tham chiếu bộ v1; dùng bộ v2 khi tích hợp thay thế.
- Đã xem ảnh mới, kiểm tra chữ Việt và kích thước. `npm.cmd run verify` exit 0: typecheck, lint, format, 245 test và build đạt; log tại `output/verify-banner-v2.log`. Có cảnh báo act và chunk size trong dự án hiện tại.
- Không có công cụ Supermemory trong phiên; lưu checkpoint cục bộ.
