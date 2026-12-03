# Checkpoint: Spec và plan banner ngang

- Yêu cầu: Ba banner trên cùng Trang chủ, nằm trong khoảng 1/3 màn hình phía trên; phần chi tiết đang có bên dưới. Người dùng bổ sung yêu cầu chữ nằm trực tiếp trong ảnh.
- Story, spec và plan đã lưu theo slug `banner-ngang-dong-hanh`.
- Baseline `npm.cmd run verify` exit 0, 245 test đạt và build thành công; log `output/verify-home-banners-baseline.log`.
- Đã tạo ba nền tranh và ba banner chữ lớn; chỉnh riêng các ký hiệu để các lựa chọn giao tiếp và chăm sóc sức khỏe không thể hiện thành chuỗi bắt buộc. Không dùng biểu tượng mảnh ghép.
- Điều chỉnh thiết kế theo yêu cầu bổ sung: ảnh cuối tỷ lệ 5:2 và có chữ; cung cấp mô tả alt đầy đủ, không chồng thêm chữ giao diện lên ảnh. Vùng banner đặt trước phần hero chữ/nút hiện có, bỏ tranh hero cũ để giữ trang gọn.
- Triển khai trực tiếp tại workspace hiện có vì cần tích hợp cùng các thay đổi app đang có; giới hạn chỉnh sửa vào feature home và các file mới, không commit hoặc ghi đè thay đổi của người dùng.
- Nguồn nội dung: NICE CG170 và ASHA AAC đã tra cứu; không có công cụ Supermemory trong phiên.
