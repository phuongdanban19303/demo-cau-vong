# Plan — Dấu hiệu sớm trong cẩm nang phổ tự kỷ

- **Ngày lập** 2026-12-04
- **Trạng thái** Đã triển khai
- **Đặc tả** [Dấu hiệu sớm](../02-Specs/dau-hieu-som-pho-tu-ky.md)

## Thứ tự triển khai

1. Mở rộng `src/features/home/components/HomePage.test.tsx` để kiểm tra mục lục, mốc tuổi, hướng dẫn đi khám, liên kết và giới hạn trang. Chạy test để xác nhận chương mới còn thiếu.
2. Thêm dữ liệu chương và nguồn vào `src/features/home/data/autismGuideBook.data.ts`. Dùng tổng chương từ dữ liệu trong `AutismFlipBookDialog.tsx`, hiển thị mốc tuổi và hướng dẫn trong trang. Bổ sung CSS gọn cho danh sách đọc trên điện thoại.
3. Chạy lại test Trang chủ và `npm run verify`. Đối chiếu điều hướng, nội dung và nguồn tham khảo trong bản cuối.
