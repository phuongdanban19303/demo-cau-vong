# Checkpoint: 2026-12-03 — Task 0: Xác lập baseline và khôi phục harness

## 1. Ghi nhận xác nhận phạm vi

- Chủ sản phẩm gửi `vault/05-Plans/prompt-antigravity-hanh-trinh-phu-huynh.md` yêu cầu triển khai Tasks 0–8 (phạm vi frontend demo, đăng nhập demo, dữ liệu lưu trên trình duyệt).
- Các tài liệu story/spec/ADR/plan chuyển từ Draft sang triển khai, chỉ ghi `Implemented` sau khi hoàn tất Task 8 và có đầy đủ bằng chứng nghiệm thu.

## 2. Kết quả baseline trước sửa (`npm.cmd run verify`)

- `typecheck`: PASS
- `lint`: PASS
- `format:check`: PASS
- `test`: FAIL — 5/38 file fail, 21/173 test fail (152 pass)
- `build`: chưa chạy trong `verify` vì dừng tại `test`

## 3. Phân loại 5 suite fail baseline

| Suite                                                         | Số lỗi | Nguyên nhân                                                                                                                                                                           | Quyết định xử lý                                                                                                                                                                                                                                  |
| ------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/features/demo-showcase/demoShowcaseIntegration.test.tsx` | 4      | Tìm button `Góc bố mẹ` (đã đổi thành Home-first CTA `Bắt đầu lộ trình của bé`), kỳ vọng `Dữ liệu minh họa`, `Hồ sơ Hiểu Con`, `Nhật ký ABC`, `Cho ông bà xem`, `NowNextParentManager` | Giữ các bất biến còn hiệu lực: Quick Need pause/stop trong `ChildMode`, Star Game pause/resume, SOS modal không sinh log/sao, và `NowNextChildCard` xử lý `Thêm một chút` khi có plan. Không phục hồi feature đã bỏ.                              |
| `src/features/now-next/nowNextFlow.test.tsx`                  | 5      | Tìm `Góc bố mẹ` từ Home và `NowNextParentManager` không còn mount trong `Lịch tập` (`NowNextParentManager` vẫn được test ở `nowNext.test.tsx`)                                        | Seed `nowNextPlan` hợp lệ qua `localStorage` để giữ nguyên cả 5 bất biến thực thi phía `ChildMode` (`NowNextChildCard`, `NowNextReminder` 30s/10s, ẩn khi chưa gán, dọn khi xong).                                                                |
| `src/features/quick-need/needRequests.test.tsx`               | 7      | Dùng gate `Dành cho bố mẹ` cũ và seed không có `onboardingState.completed`, assert `abcIncidents` đã bỏ, gọi `Cho ông bà xem` / `Dữ liệu minh họa` / `Nhật ký ABC`                    | Seed parent active hợp lệ để giữ nguyên toàn bộ 5 case gửi/xác nhận/reload của `Nghỉ`, `Dừng`, `Giúp con`, `Đau`, `Ồn quá` và bất biến không cộng sao/log; kiểm tra ẩn `Con vừa cần hỗ trợ` ở Góc con và lưu nháp `result` chưa có `supportedAt`. |
| `src/features/demo-shell/components/FamilyPrivacy.test.tsx`   | 3      | Tìm `Dữ liệu minh họa`, `Cho ông bà xem`, `Hồ sơ Hiểu Con` đã bỏ                                                                                                                      | Giữ bất biến cách ly `ChildMode` (ẩn nav/reset/settings, phải qua `Mở Góc bố mẹ?`) và bất biến `QuickNeedPrintModal` tách riêng khỏi nội dung riêng tư qua `Cài đặt phụ huynh` → `Bản in thẻ`.                                                    |
| `src/features/demo-shell/components/JournalState.test.tsx`    | 2      | Tìm `Góc bố mẹ`, `Nhật ký ABC`, `Hồ sơ Hiểu Con` trong `DemoShell`                                                                                                                    | Kiểm chứng bất biến SOS mở/đóng an toàn không tạo log/sao và migration v3→v4 backup nguyên vẹn + không render dữ liệu `understandingProfile` cũ trong `DemoShell`.                                                                                |
