# Checkpoint: Video “Hiểu đúng về phổ tự kỷ” trên Trang chủ Bố mẹ

- **Ngày**: 2026-12-09
- **Trạng thái**: Hoàn thành (`/spec` → `/build` → kiểm thử di động `390×844` → `/test`)
- **User Story**: [video-hieu-dung-ve-pho-tu-ky-trang-chu.md](../06-User-Stories/video-hieu-dung-ve-pho-tu-ky-trang-chu.md)
- **Spec**: [video-hieu-dung-ve-pho-tu-ky-trang-chu.md](../02-Specs/video-hieu-dung-ve-pho-tu-ky-trang-chu.md)

## 1. Tóm tắt thay đổi

- **Tài nguyên media**:
  - Sao chép video nguồn `videos/hieu-ve-pho-tu-ky/renders/hieu-ve-pho-tu-ky.mp4` (`1920×1080`, `30 fps`, `133.03s`, `52.76 MB`) sang `public/videos/hieu-dung-ve-pho-tu-ky.mp4`.
  - Xuất ảnh bìa `src/assets/illustrations/hieu-dung-ve-pho-tu-ky-video-cover.png` (`1672×941`, chuẩn `16:9`) qua `HOME_ILLUSTRATIONS.autismVideoCover` trong `src/assets/illustrations.ts`.
  - Bổ sung `videos/` vào `.prettierignore` để giữ sạch phạm vi `format:check`.
- **Hộp thoại phát video (`AutismVideoDialog`)**:
  - Tạo mới `src/features/home/components/AutismVideoDialog.tsx` và `src/features/home/components/AutismVideoDialog.module.css` dùng `Modal` (`variant="center"`).
  - Trình phát HTML5 `<video>` khung `16:9` có `controls`, `playsInline`, `preload="metadata"`, `poster={HOME_ILLUSTRATIONS.autismVideoCover}`, **không** đặt `autoPlay`.
  - Video chỉ phát sau thao tác chủ động của phụ huynh (nút `Phát video` hoặc thanh điều khiển gốc) và luôn gọi `pause()` + đặt lại `currentTime = 0` khi đóng hộp thoại hoặc unmount.
- **Khối “Hiểu đúng về phổ tự kỷ” trên Trang chủ (`HomePage.tsx`)**:
  - Hiển thị trọn vẹn ảnh bìa trong khung ngang `16:9` (`object-fit: contain`), chữ trên ảnh sắc nét và dễ đọc trên điện thoại; chạm ảnh bìa mở hộp thoại video.
  - Đặt **“Xem video”** làm nút hành động chính (`variant="primary"`) và **“Đọc cẩm nang”** làm nút hành động phụ (`variant="secondary"`), cân đối trên một dòng ở màn hình `390px`.
  - Bổ sung `autismVideoOpen` vào `hasAnyModalOpen` để không bật popup cuộn đáy trang khi đang xem video.
  - Giữ nguyên banner **“Hiểu về phổ tự kỷ”** cuộn/focus đúng khối này, giữ nguyên nút **“Đọc cẩm nang”** mở `AutismFlipBookDialog` và không thay đổi các phần giao diện không liên quan.

## 2. Kết quả kiểm thử

- **TDD & Unit Tests (`src/features/home/components/HomePage.test.tsx`)**:
  - Bổ sung kiểm thử cho ảnh bìa `16:9`, phân cấp nút chính/phụ, mở video từ ảnh bìa và nút “Xem video”, không tự phát trước khi thao tác, dừng khi đóng bằng nút Đóng / `Escape`, trả tiêu điểm đúng, và chặn popup đáy trang khi hộp thoại video đang mở.
  - Kết quả: `15/15` test trong `HomePage.test.tsx` đạt.
- **Kiểm thử trên điện thoại (`390×844`, Chrome DevTools)**:
  - Điều hướng từ banner “Hiểu về phổ tự kỷ” → cuộn và focus đúng khối “Hiểu đúng về phổ tự kỷ”, không mở hộp thoại ngoài ý muốn.
  - Ảnh bìa hiển thị trọn khung `16:9`, chữ trên ảnh rõ nét, hai nút “Xem video” và “Đọc cẩm nang” nằm gọn trên 1 dòng không cắt/tràn.
  - Mở hộp thoại video từ ảnh bìa và từ nút “Xem video” → video ở trạng thái dừng sẵn (`0:00 / 2:13`), phát mượt sau khi nhấn “Phát video”, dừng và đóng sạch bằng nút “Đóng” và phím `Escape`.
  - Nút “Đọc cẩm nang” vẫn mở `AutismFlipBookDialog` và lật trang bình thường.
- **Verification Harness (`npm run verify`)**:
  - `npm run typecheck`: PASS
  - `npm run lint`: PASS (`0 errors`)
  - `npm run format:check`: PASS
  - `npm run test`: PASS (`73/73` test files, `387/387` tests)
  - `npm run build`: PASS (`dist/` build thành công trong `10.38s`)

## 3. Việc còn lại / Ghi chú

- Không có hạng mục tồn đọng. Sẵn sàng bàn giao hoặc commit/PR.
