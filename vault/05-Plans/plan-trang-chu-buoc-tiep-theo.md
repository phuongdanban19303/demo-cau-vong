# Plan: Trang chủ theo tiến độ

- **Ngày lập**: 2026-12-03
- **Đặc tả**: [Trang chủ theo tiến độ](../02-Specs/trang-chu-buoc-tiep-theo.md)

1. Viết test cho CTA ở 0/3, 2/3, 3/3 và lối vào Lịch tập. Chạy test trước khi đổi giao diện.
2. Cập nhật `HomePage`, data chủ đề và CSS module trong feature `home`. Nối Lịch tập qua API điều hướng của `DemoShell`.
3. Rà soát test luồng phụ huynh và giới hạn việc tìm nút hồ sơ trong header để phân biệt với CTA trong nội dung Trang chủ.
4. Chạy `npm run verify` và kiểm tra luồng trên Chrome ở khổ điện thoại và desktop.
