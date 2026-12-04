# Plan — Ghi nhanh hôm nay

- **Ngày lập** 2026-12-04
- **Trạng thái** Đã triển khai
- **Đặc tả** [Ghi nhanh hôm nay](../02-Specs/ghi-nhanh-hom-nay.md)

## Các bước triển khai

1. Trong `family-records`, viết test cho bảng ghi nhanh, lưu lỗi và lịch sử bảy ngày. Sau khi thấy test lỗi, thêm bảng ghi nhanh, dữ liệu bản ghi và nhóm lịch sử theo ngày.
2. Trong `demo-shell`, kiểm tra mặc định của workspace cũ, chuẩn hóa bản ghi và nhận diện dữ liệu khi chuyển workspace. Lưu bằng cập nhật nguyên tử và dùng cùng mã bản ghi khi thử lại.
3. Nối thẻ vào Trang chủ, giữ một modal hoạt động mỗi lần. Viết kiểm thử từ App cho luồng chọn mục, lưu, xem và tải lại. Chạy kiểm thử mục tiêu và `npm run verify` sau khi tích hợp.

## Phân công

- Giao phần giao diện và kiểm thử thao tác trong `family-records` cho subagent độc lập.
- Giao dữ liệu, quy tắc lịch sử và lưu trữ tương thích ngược cho subagent độc lập.
- Tích hợp Trang chủ, xác nhận luồng App và rà soát toàn bộ thay đổi.
