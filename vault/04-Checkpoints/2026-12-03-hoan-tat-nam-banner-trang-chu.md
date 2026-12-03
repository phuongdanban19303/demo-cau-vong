# Checkpoint: 2026-12-03 — Hoàn tất năm banner Trang chủ

## 1. Đã hoàn thành

- Gắn năm ảnh WebP 1983 × 793 px, tổng dung lượng khoảng 1,15 MB. Mỗi tranh có một tiêu đề và một tóm tắt tiếng Việt trong ảnh, với mô tả tương ứng cho trình đọc màn hình.
- Ba banner đầu mở chi tiết chủ đề. Hai banner cuối cuộn và chuyển tiêu điểm đến phần tương ứng. Popup cuối trang chờ lần cuộn tiếp theo.
- Ghi [prompt tạo ảnh](../../src/assets/illustrations/home-guidance-v3/generation-prompts.txt) và đối chiếu [tiêu chí nghiệm thu](../02-Specs/lam-moi-banner-trang-chu.md).

## 2. Kết quả xác minh

- `npm run verify` đạt cả năm bước. Vitest chạy thành công 257 test trong 60 file.
- Kiểm tra trực tiếp trên Chrome ở 360 × 640, 390 × 844 và 1366 × 900. Cả năm ảnh tải đúng, chữ vừa khung, chọn banner mở đúng đích, vuốt hoạt động trên điện thoại và chế độ giảm chuyển động giữ nguyên mục đang chọn.

## 3. Ghi chú

- Supermemory MCP không có trong phiên này. Vault lưu quyết định và kết quả xác minh.
