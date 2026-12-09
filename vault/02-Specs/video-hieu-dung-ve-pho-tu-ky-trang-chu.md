# Spec: Xem Video “Hiểu đúng về phổ tự kỷ” trên Trang chủ Bố mẹ

- **Trạng thái**: Implemented
- **Ngày tạo**: 2026-12-09
- **User Story liên quan**: [video-hieu-dung-ve-pho-tu-ky-trang-chu.md](../06-User-Stories/video-hieu-dung-ve-pho-tu-ky-trang-chu.md)

## 1. Mục tiêu & Ngữ cảnh

Bổ sung trải nghiệm xem video **“Hiểu đúng về phổ tự kỷ”** ngay trong khối **“Hiểu đúng về phổ tự kỷ”** nằm dưới mục **“Khám phá thêm”** trên Trang chủ bố mẹ (`src/features/home/components/HomePage.tsx`). Phụ huynh có thể nhận diện video qua ảnh bìa ngang `16:9` sắc nét trên điện thoại, mở trình phát trong hộp thoại khi chạm ảnh bìa hoặc nút chính **“Xem video”**, trong khi vẫn giữ nguyên nút phụ **“Đọc cẩm nang”**, banner điều hướng và toàn bộ bố cục các phần khác của Trang chủ.

## 2. Yêu cầu chức năng (Functional Requirements)

- [ ] Xuất ảnh bìa `src/assets/illustrations/hieu-dung-ve-pho-tu-ky-video-cover.png` qua `HOME_ILLUSTRATIONS.autismVideoCover` trong `src/assets/illustrations.ts`.
- [ ] Phục vụ file video `public/videos/hieu-dung-ve-pho-tu-ky.mp4` (sao chép từ `videos/hieu-ve-pho-tu-ky/renders/hieu-ve-pho-tu-ky.mp4`) để trình phát HTML5 `<video>` nạp trực tiếp và hỗ trợ tua (HTTP Range).
- [ ] Trong khối “Hiểu đúng về phổ tự kỷ” (`orientationSectionRef`):
  - Hiển thị trọn ảnh bìa trong khung ngang `16:9` (`aspect-ratio: 16 / 9`, `object-fit: contain`) để toàn bộ chữ trên ảnh dễ đọc trên điện thoại, không bị cắt xén hay bị che chữ.
  - Bọc ảnh bìa trong nút tương tác có `aria-label` rõ ràng để phụ huynh chạm ảnh bìa mở hộp thoại xem video.
  - Đặt nút **“Xem video”** làm hành động chính (`variant="primary"`) và nút **“Đọc cẩm nang”** làm hành động phụ (`variant="secondary"`).
- [ ] Tạo hộp thoại `AutismVideoDialog` dùng `Modal` (`variant="center"`):
  - Hiển thị thẻ `<video>` khung `16:9` với `controls`, `playsInline`, `preload="metadata"`, `poster={HOME_ILLUSTRATIONS.autismVideoCover}` và không đặt `autoPlay` (video chỉ phát sau thao tác chủ động của phụ huynh).
  - Cung cấp nút phát rõ ràng khi video chưa bắt đầu (không che thanh điều khiển gốc) và luôn hiển thị thanh điều khiển gốc (`controls`).
  - Khi đóng hộp thoại (nút Đóng, bấm nền, phím `Escape` hoặc unmount), gọi `pause()` và đặt `currentTime = 0`.
- [ ] Gắn trạng thái `autismVideoOpen` vào `hasAnyModalOpen` trong `HomePage.tsx` để không kích hoạt popup cuộn cuối trang khi phụ huynh đang xem video.
- [ ] Giữ nguyên banner **“Hiểu về phổ tự kỷ”** dẫn tới `orientationSectionRef`, nút **“Đọc cẩm nang”** mở `AutismFlipBookDialog` và không thay đổi các khối không liên quan.

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **AC-1 (Ảnh bìa & phân cấp nút)**: Given phụ huynh ở Trang chủ, When quan sát khối “Hiểu đúng về phổ tự kỷ”, Then thấy ảnh bìa `hieu-dung-ve-pho-tu-ky-video-cover.png` hiển thị trọn vẹn trong khung `16:9`, nút chính “Xem video” (`btn-primary`) và nút phụ “Đọc cẩm nang” (`btn-secondary`).
- [ ] **AC-2 (Mở video từ ảnh bìa & nút Xem video)**: Given phụ huynh ở Trang chủ, When chạm ảnh bìa hoặc chạm nút “Xem video”, Then hộp thoại video mở ra với thẻ `<video controls>` trỏ tới `/videos/hieu-dung-ve-pho-tu-ky.mp4`, không có thuộc tính `autoplay` và không tự phát trước khi phụ huynh thao tác.
- [ ] **AC-3 (Phát theo thao tác & dừng khi đóng)**: Given hộp thoại video đang mở, When phụ huynh bấm phát rồi đóng hộp thoại (nút Đóng hoặc `Escape`), Then `play()` chỉ được gọi khi phụ huynh bấm phát, và `pause()` được gọi khi đóng hộp thoại đồng thời hộp thoại đóng sạch và trả tiêu điểm về nút mở.
- [ ] **AC-4 (Cẩm nang & Banner giữ nguyên)**: Given phụ huynh ở Trang chủ, When chạm nút “Đọc cẩm nang”, Then mở `AutismFlipBookDialog` như cũ; When chọn banner “Hiểu về phổ tự kỷ”, Then cuộn và focus đúng khối “Hiểu đúng về phổ tự kỷ”.
- [ ] **AC-5 (Không bật popup chồng lấn)**: Given hộp thoại video đang mở, When có sự kiện cuộn chạm đáy trang, Then không mở popup cuối trang.
- [ ] **AC-6 (Kiểm thử di động 390×844 & Verification)**: Kiểm thử thực tế trên trình duyệt di động (`390×844`) toàn bộ luồng mở/đóng video, mở cẩm nang, điều hướng banner; `npm run verify` đạt 100%.

## 4. Thiết kế kỹ thuật & Ranh giới

- **Feature slice**: `src/features/home/`
  - Mới: `src/features/home/components/AutismVideoDialog.tsx`, `src/features/home/components/AutismVideoDialog.module.css`
  - Cập nhật: `src/features/home/components/HomePage.tsx`, `src/features/home/components/HomePage.module.css`, `src/features/home/components/HomePage.test.tsx`
- **Shared assets**:
  - `src/assets/illustrations.ts` (thêm `autismVideoCover`)
  - `public/videos/hieu-dung-ve-pho-tu-ky.mp4`
- **Public API (`src/features/home/index.ts`)**: Không thay đổi props công khai của `HomePage`.
- **Ràng buộc**: Không deep-import giữa các feature; tuân thủ strict TypeScript, no-placeholder, `prefers-reduced-motion`.
