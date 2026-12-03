# Checkpoint: 2026-12-03 — Bàn giao kế hoạch hai hành trình phụ huynh

## 1. Đã hoàn thành

- Khảo sát lại code thực tế; không dùng giả định auth/module từ các trao đổi trước.
- Ghi User Stories, Spec giao diện/chức năng, ADR, implementation plan và prompt Antigravity; cập nhật mục lục vault.
- Chốt phạm vi theo chủ sản phẩm: frontend demo, đăng nhập demo và dữ liệu trình duyệt. Các tài liệu ở trạng thái Draft để duyệt trước khi build; không có product code được triển khai trong phiên bàn giao này.
- Spec có 30 acceptance criteria, hai bộ tab, hai nhánh phụ huynh, học liệu mở, readiness/activation, account separation, migration/recovery, sandbox và kiểm tra hồi quy.
- Reviewer độc lập đã kiểm tra thiết kế; bổ sung journal chuyển bản nháp, snapshot reader đa tab, horizon/giờ của lịch, sandbox, chống tái nhập legacy, tác động capabilities và metadata mở lại bài.

## 2. Baseline trước chỉnh sửa tài liệu

| Bước                        | Kết quả quan sát                                    |
| --------------------------- | --------------------------------------------------- |
| typecheck                   | PASS                                                |
| lint                        | PASS                                                |
| format:check                | PASS                                                |
| test                        | FAIL: 21 lỗi / 152 pass, 5 file fail / 33 file pass |
| build trong verify          | Chưa tới vì test fail                               |
| production build chạy riêng | PASS, có cảnh báo chunk >500 kB không chặn build    |

Các suite lỗi ổn định: demo-showcase integration (4), now-next flow (5), quick-need requests (7), FamilyPrivacy (3), JournalState (2). Phần lớn không tìm thấy entry/control đã đổi; phải phân loại fixture/kỳ vọng cũ và regression trước sửa. Plan Task 0 yêu cầu xử lý có nguyên nhân, không bỏ coverage còn giá trị.

Rerun JSON đồng thời với build có thêm một test vẽ thưởng lỗi timing; chạy riêng test đó PASS. Không ghi nhận đã sửa bug. Báo cáo tạm ở `%TEMP%/cau-vong-handoff-vitest-baseline.json`.

## 3. Verification cuối bộ tài liệu

- Đã chạy lại `npm.cmd run verify` sau khi format bộ tài liệu: exit 1 tại test; typecheck PASS, lint PASS, format:check PASS; 21 test FAIL / 152 PASS trên 38 file, cùng 5 suite lỗi baseline. Build trong harness chưa chạy vì test fail. Không có lỗi mới quan sát được từ thay đổi tài liệu.
- Production build đã được chạy riêng và PASS trong lượt khảo sát. Log verification cuối: `C:/Users/Trung/AppData/Local/Temp/cau-vong-handoff-final-verify.log`.
- Toàn bộ relative Markdown links của sáu tài liệu mới đã kiểm tra và resolve; `git diff --check` PASS. Thay đổi chỉ gồm tài liệu vault và mục lục, không sửa `src/`/tests/config.
- Lệnh chuẩn trên máy này: `npm.cmd run verify`. `npm run verify` qua `npm.ps1` bị PowerShell execution policy chặn; không thay policy của máy.
- Không sửa source/test để làm xanh harness trong một yêu cầu chỉ viết kế hoạch.

## 4. Supermemory và điểm bàn giao

- Không có tool Supermemory trong phiên; ngữ cảnh được ghi vào vault, không tuyên bố đã lưu MCP.
- Prompt: [Bàn giao Antigravity](../05-Plans/prompt-antigravity-hanh-trinh-phu-huynh.md).
- Việc còn lại thuộc triển khai: duyệt phạm vi bằng yêu cầu build, chạy lại baseline, thực hiện Tasks 0–8, kiểm thử AC-01…AC-30 và browser evidence; chỉ sau đó chuyển tài liệu thành Implemented.
