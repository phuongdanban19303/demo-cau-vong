# Checkpoint: 2026-12-01 — Đặc tả nháp MVP mobile phụ huynh và bé

## 1. Đã hoàn thành

- Ghi đặc tả Draft tại `vault/02-Specs/mvp-mobile-phu-huynh-va-be.md`; chưa triển khai giao diện hoặc thay đổi code sản phẩm.
- Ghi nhận yêu cầu: đánh giá dấu hiệu → mục tiêu → học liệu → lịch tương ứng → thực hành → phần trăm kết quả và theo dõi tiến bộ.
- Giữ Góc con, bài phù hợp theo khả năng, tương tác bố mẹ, cộng sao và đổi giải trí; bỏ đăng nhập, Hiểu con, ABC và chức năng chuyên gia trong thiết kế mới.
- Phân biệt yêu cầu người dùng với đề xuất của agent, đặc biệt nguồn phát hiện hành vi, điều hướng, lưu cục bộ và mốc buổi đầu.
- Reviewer độc lập đã đọc bản thiết kế và báo không còn câu hỏi quan trọng ngăn lập kế hoạch.
- Giữ nguyên các thay đổi mã nguồn và vault index đã có trong workspace.

## 2. Kết quả Verification (`npm.cmd run verify`)

- `typecheck`: PASS.
- `lint`: PASS.
- `format:check`: PASS.
- `test`: PASS — 24 files, 127 tests.
- `build`: PASS.
- Harness kiểm tra trạng thái code hiện tại; không chứng minh các yêu cầu của bản thiết kế mới đã được triển khai.
- PowerShell chặn shim `npm.ps1`/`npx.ps1`; dùng `npm.cmd`/`npx.cmd` thành công, không thay execution policy.

## 3. Ghi chú vào Supermemory

- Không có công cụ Supermemory khả dụng trong phiên; lưu ngữ cảnh ở checkpoint này.
- Tiếp theo: nhận phản hồi về bản Draft rồi lập kế hoạch triển khai. Chưa chuyển sang pha plan/build.
- Nội dung câu hỏi đánh giá, ánh xạ dấu hiệu-học liệu và thông tin sức khỏe cần được rà soát riêng; công thức sản phẩm không phải thang đánh giá lâm sàng chuẩn hóa.
