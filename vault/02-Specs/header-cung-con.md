# Spec: Header Cùng Con

- **Ngày tạo**: 2026-12-03
- **Trạng thái**: Implemented

## 1. Mục tiêu

Đổi tên hiển thị ở header phụ huynh thành “Cùng Con”. Tăng độ rõ của tên và nút chính trên màn hình điện thoại.

## 2. Yêu cầu

- Đặt linh vật và tên ở bên trái, nút thao tác ở bên phải. Dùng nền pastel nhẹ và vùng chạm nút cao ít nhất 44 px.
- Đặt tuổi và số sao ở hàng phụ trên màn hình hẹp. Giữ nội dung cá nhân hóa theo tên của bé khi có dữ liệu.
- Cập nhật `ParentMobileShell` và các style header liên quan. Phạm vi đổi tên là header khu vực phụ huynh.

## 3. Tiêu chí nghiệm thu

- Với hồ sơ chưa hoàn tất, tiêu đề “Cùng Con” và nút “Hoàn tất hồ sơ” đều hiển thị. Nhấn nút mở trình sửa hồ sơ.
- Với hồ sơ đã sẵn sàng, nút Góc của con, độ tuổi và số sao vẫn truy cập được.
- Ở 320 px, 390 px và desktop, tên, nút và thông tin phụ nằm trong khung.
