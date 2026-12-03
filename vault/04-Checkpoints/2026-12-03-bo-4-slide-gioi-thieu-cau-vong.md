# Checkpoint: Bộ 4 ảnh giới thiệu Cầu Vồng

- Ngày: 03/12/2026 (Asia/Bangkok).
- Yêu cầu: Tạo khoảng 4 ảnh slide theo cảm hứng bố cục Vuihoc để người dùng giao Antigravity gắn vào app; chủ đề phổ tự kỷ, giải pháp, tiến bộ của con, lịch tập và học liệu.
- Bàn giao: 4 PNG 941 × 1672 px tại `src/assets/illustrations/onboarding-cau-vong-v1/`, kèm `README.md` hướng dẫn tích hợp và `generation-prompts.txt` lưu prompt chính xác. Gói tải: `output/cau-vong-4-slide-v1.zip`.
- Hình ảnh: Sinh bằng công cụ image_gen tích hợp; dùng hai ảnh hero/mascot hiện có làm tham khảo phong cách, giữ màu pastel, nhân vật hoạt hình 2D và chữ Việt ngắn gọn. Đã xem cả 4 ảnh, kiểm tra kích thước và nội dung ZIP gồm đủ 4 PNG cùng 2 tài liệu.
- Phạm vi: Chỉ tạo tài nguyên ảnh và hướng dẫn bàn giao; chưa triển khai carousel hay thay đổi mã nguồn ứng dụng. Các thay đổi mã nguồn có sẵn khi bắt đầu phiên được giữ nguyên.
- Kiểm chứng: `npm.cmd run verify` hoàn tất với exit code 0; typecheck, lint, format, 53 file test / 236 test và production build đều đạt. Test in cảnh báo React act; build in cảnh báo chunk lớn, không làm thất bại harness.
- Môi trường: Dùng npm.cmd/npx.cmd do PowerShell chặn npm.ps1/npx.ps1 theo execution policy.
- Memory: Phiên này không có công cụ Supermemory trong danh sách tool; lưu ngữ cảnh bằng checkpoint cục bộ.
- Bước tiếp theo: Người dùng dùng prompt trong README để Antigravity gắn bộ ảnh theo thứ tự 01–04; thực hiện quy trình Story/Spec và TDD khi triển khai tính năng carousel.
