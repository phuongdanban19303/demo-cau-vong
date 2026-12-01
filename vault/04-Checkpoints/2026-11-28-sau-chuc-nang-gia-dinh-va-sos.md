# Checkpoint: Gói An toàn SOS & 6 Chức năng Gia đình + 3 Tình huống Minh họa

- **Ngày**: 2026-11-28
- **Spec liên quan**: `vault/02-Specs/sau-chuc-nang-gia-dinh-va-an-toan-sos.md` (Trạng thái: Implemented)
- **Supermemory MCP**: Không khả dụng trong phiên này; toàn bộ đặc tả, quyết định rà soát và nhật ký kiểm thử đã được ghi trực tiếp vào `vault/`.

## 1. Tóm tắt thay đổi đã hoàn tất

1. **Chuẩn hóa nội dung an toàn trước SOS**:
   - Xóa ngoại lệ cho phép ghì chặt trẻ (`sol-emo-1` trong `src/features/solutions/data/solutions.data.ts`).
   - Xóa hướng dẫn quấn/cuộn chăn và tự xếp lịch cuộn chăn (`solutions.data.ts`, `roadmaps.data.ts`, `vietnameseAudioManifest.ts`), đồng thời thêm `sanitizeLegacyTimetableTasks` chạy khi nạp dữ liệu cũ ở `DemoShell`.
   - Thống nhất hướng dẫn SOS tại `src/features/safety-sos/` dùng chung cho cả Góc bố mẹ và Lộ trình, luôn hiện hướng dẫn trợ giúp khẩn cấp `115` và tối đa 1 lưu ý riêng của gia đình.
2. **Chức năng 1 — Bảng giao tiếp nhanh "Con cần…" (`src/features/quick-need/`)**:
   - Hiện trên mọi màn hình Góc của con (Trang chủ con, `ActivitySession`, `KidGameSession`, `EntertainmentAppView`), không yêu cầu sao hay mã phụ huynh.
   - Đủ 5 thẻ (`Nghỉ`, `Dừng`, `Giúp con`, `Đau`, `Ồn quá`), bố mẹ chọn 1–2 thẻ ưu tiên, âm thanh tùy chọn, bản in thẻ, và tác dụng thực tế (`Nghỉ` tạm dừng giữ nguyên trạng thái, `Dừng` kết thúc giữ phần đã làm, `Ồn quá` chọn góc yên tĩnh, `Đau` nhắc người lớn hỗ trợ không suy đoán y khoa).
3. **Chức năng 2 — SOS ngay trên trang đầu Góc bố mẹ (`src/features/safety-sos/` + `DemoShell.tsx`)**:
   - Nút đỏ `SOS khẩn cấp` đặt đầu tiên trong header Góc bố mẹ, thấy ngay trên màn hình di động mà không phải cuộn. Không tự phát âm thanh hay hiệu ứng.
   - Đóng SOS không tự tạo sự việc ABC; chỉ sau khi bấm `Con đã an toàn` mới mời ghi ABC (cho phép bỏ qua).
4. **Chức năng 3 & 4 — Nhật ký ABC ngoài buổi tập & "Âm và lời của con" (`src/features/family-records/`)**:
   - Tách rõ **Điều đã quan sát** và **Gia đình nghĩ có thể do…**, hỗ trợ "Chưa rõ", quan sát thể chất tùy chọn (`Đau`, `Mệt`, `Thiếu ngủ`), ghi lần con xin hỗ trợ thành công, sửa/xóa/chống trùng lặp (`deduplicateRecordSave`), phân biệt ngày chưa ghi với ngày gia đình chủ động xác nhận không có sự việc.
   - Mẫu ghi **Âm và lời của con** nhập chữ với hoàn cảnh, cử chỉ, phản hồi của người lớn, diễn biến sau đó, 4 nhận xét chăm sóc có thể sửa (`Con có vẻ vui`, `Có thể con đang tự điều hòa`, `Có thể con đang giao tiếp`, `Chưa rõ ý`), liên kết bản ghi ABC và đưa chi tiết có xem trước/chỉnh sửa vào Hồ sơ Hiểu Con mà không tự gán ý định hay chấm điểm.
5. **Chức năng 5 — Chuyển hoạt động ngoài đời "Bây giờ → Tiếp theo" (`src/features/now-next/`)**:
   - Thiết lập cặp việc (`Xem tivi → Đi tắm` mẫu nhanh hoặc tự chọn/sửa `Tiếp theo`), đếm ngược hình/âm thanh tùy chọn, con bấm `Thêm một chút` hoặc `Cần giúp`, bố mẹ gia hạn (hủy cảnh báo cũ để tránh phát hai lần) hoặc cùng chuyển việc và lưu ghi chú hữu ích. Quy tắc ví sao và khóa giải trí cũ được giữ nguyên.
6. **Chức năng 6 — Hồ sơ "Hiểu Con" một trang & Cho ông bà xem (`src/features/understanding-profile/`)**:
   - Đủ 7 mục, chỉnh sửa/xóa, chọn tối đa 1 lưu ý cho SOS, chọn chia sẻ riêng từng mục cho chế độ `Cho ông bà xem` & bản in 1 trang (`@media print` ẩn toàn bộ điều hướng và không bao giờ hiển thị nhật ký ABC/đau/khủng hoảng).
7. **Tích hợp 3 tình huống trình diễn + `Xem tivi → Đi tắm` (`src/features/demo-showcase/`)**:
   - Nạp **Dữ liệu minh họa** cô lập hoàn toàn nhờ snapshot sao lưu dữ liệu thật (`showcaseFamilyBackup`) và nút `Thoát dữ liệu minh họa` để khôi phục nguyên trạng.

## 2. Kết quả kiểm tra

- `npm run typecheck`: Pass (`tsc -p tsconfig.app.json --noEmit && tsc -p tsconfig.node.json --noEmit`).
- `npm run lint`: Pass (0 lỗi, 0 cảnh báo).
- `npm run format:check`: Pass (`All matched files use Prettier code style!`).
- `npm run test`: Pass **17/17 tệp test (89/89 test case)** bao gồm E2E đầy đủ cho 6 chức năng và 3 kịch bản minh họa + luồng `Xem tivi → Đi tắm`.
- `npx vite build --outDir dist-verify`: Build production thành công (đã dọn thư mục tạm `dist-verify`). Lưu ý môi trường Windows bị giới hạn quyền ghi `node_modules/.tmp/tsconfig.*.tsbuildinfo` khi chạy `tsc -b` trong `npm run build`.
- Kiểm thử trình duyệt Chrome trực tiếp qua subagent `browser`: Bị chặn do trình duyệt Chrome trên máy chưa bật Remote Debugging (`DevToolsActivePort` không tồn tại tại `C:\Users\trung\AppData\Local\Google\Chrome\User Data\DevToolsActivePort`), đã tắt dev server Vite sạch sẽ.
