# Spec: Nâng cấp trang Truyện Xã Hội Video & Giao diện Mẹo Bố Mẹ 3D

- **Trạng thái:** Approved
- **Ngày tạo:** 2026-12-11
- **User Story:** [[06-User-Stories/toi-uu-truyen-xa-hoi-video-va-meo-bo-me-3d]]
- **Kế hoạch triển khai:** [[05-Plans/plan-toi-uu-truyen-xa-hoi-video-va-meo-bo-me-3d]]

---

## 1. Bối cảnh & Vấn đề hiện tại

Toàn bộ 4 mục Truyện Xã Hội (`haircut`, `bedtime`, `loud-noise`, `wait-turn`) đã chuyển sang **Video thực hành tương tác 2 chiều**, nhưng giao diện thư viện và hộp thoại **Mẹo bố mẹ** vẫn còn điểm cũ & phẳng:

1. Header trang `SocialStoriesLibrary` vẫn ghi **“Truyện Xã Hội 4–5 tranh”**, **“Đã đọc X/4 truyện”**, và **“Đọc trước 15–30 phút...”**.
2. Thẻ truyện và thanh lọc có thiết kế phẳng, chưa nổi bật tín hiệu video tương tác và các nhịp ngôi sao bên trong.
3. Hộp thoại **Mẹo bố mẹ** chỉ gồm văn bản + danh sách `<ul><li>` đơn điệu, thiếu hình ảnh trực quan 3D và thiếu lối nhảy nhanh tới từng nhịp thực hành trong video.

## 2. Yêu cầu chức năng & Thiết kế 3D dịu giác quan

### 2.1 Biểu tượng Zdog 3D cho Thư viện Video (`ZdogIcon3D`)

- Bổ sung variant `'social-video-stage'` vào `src/components/ui/ZdogIcon3D.tsx`: khung rạp chiếu pastel 3D với nút Play nổi phía trước, ngôi sao vàng xoay nhẹ và hạt sáng dịu mắt; hỗ trợ kéo xoay (`interactive`) và tôn trọng `prefers-reduced-motion`.

### 2.2 Trang Truyện Xã Hội Video 3D (`SocialStoriesLibrary`)

- **Hero 3D Pastel tối ưu cân đối (Desktop & Mobile)**:
  - Hàng đầu trải hết chiều ngang: bên trái là nhãn **“Video Truyện Xã Hội”**, bên phải là huy hiệu **“Đã xem X/4 video”** nằm gọn trên **1 hàng duy nhất**, không rớt dòng hay để khoảng trống thừa bên phải trên mobile.
  - Hàng nội dung chính đặt tiêu đề + mô tả ngắn **“Xem video và thực hành cùng con trước 15–30 phút để bé biết điều sắp diễn ra và giữ bình tĩnh.”** cân đối bên cạnh bệ `ZdogIcon3D name="social-video-stage"`, kèm thanh tiến độ 3D mảnh trải đều và dải chip lọc 3D (`Tất cả`, `Giác quan`, `Sinh hoạt`, `Xã hội`) gọn trên 1 hàng.
- **Thẻ Video 3D**:
  - Khung ảnh bìa 16:9 bổ sung **nút Play tròn 3D phát sáng nhẹ** ở trung tâm để nhận diện ngay là video tương tác.
  - Bổ sung dải xem trước các **ngôi sao thực hành** ngay trên thẻ (`👋 Chào chú`, `⭐ Áo sao`...).
  - Hai nút hành động 3D có độ nhấn xúc giác (`Xem video thực hành` và `Mẹo bố mẹ`).

### 2.3 Giao diện Mẹo Bố Mẹ 3D (`ParentPracticeTipModal` + `ParentTip3DScene`)

- Tách modal mẹo thành component độc lập `ParentPracticeTipModal.tsx` dùng `Modal variant="center"` với tông màu 3D theo `accentTone` của câu chuyện.
- **Sân khấu 3D Three.js (`ParentTip3DScene.tsx`)**:
  - Dựng mô hình 3D pastel xoay nhẹ + nghiêng theo con trỏ (kèm fallback SVG 3D đẹp mắt khi không có WebGL / môi trường test jsdom, dọn dẹp tài nguyên WebGL khi unmount):
    - `haircut`: Ghế sao & chú ong vo ve 3D tông mint.
    - `bedtime`: Trăng lưỡi liềm, mây bông & sao ước 3D tông lavender.
    - `loud-noise`: Tai nghe chống ồn êm ái & bong bóng thở 3D tông sky.
    - `wait-turn`: Khối bậc 1–2–3 sân chơi & ngôi sao lượt chơi 3D tông peach.
- **Thẻ tóm tắt chuẩn bị 3D**: Hiển thị `parentPrepTip` nổi khối dịu mắt kèm nhãn chuẩn bị ngắn.
- **Thẻ bước thực hành 3D (`1`, `2`, `3`)**: Thay thế `<ul><li>` phẳng bằng 3 thẻ clay 3D có quả cầu số nổi bật, hiệu ứng spring mượt từ `framer-motion` (tôn trọng `prefers-reduced-motion`). Không hiển thị dải “Nhịp ngôi sao trong video” trong modal mẹo để giữ nội dung gọn gàng, tập trung.
- **Nút CTA 3D nổi khối**: `Xem video thực hành cùng {safeChildName}` cố định đáy hộp thoại với độ lún 3D khi nhấn.

## 3. Tiêu chí nghiệm thu (TDD)

- **AC-1**: `SocialStoriesLibrary` hiển thị `Video Truyện Xã Hội`, `Đã xem X/4 video`, mô tả xem video trước 15–30 phút (không còn `4–5 tranh` hay `Đã đọc X/4 truyện`), và render `ZdogIcon3D` (`data-zdog-icon="social-video-stage"`).
- **AC-2**: Mở **Mẹo bố mẹ** hiển thị `ParentTip3DScene` đúng theo `story.id` (`data-testid="parent-tip-3d-<id>"`), hiển thị thẻ chuẩn bị 3D và 3 thẻ bước 3D đánh số `1`, `2`, `3`, KHÔNG hiển thị phần `Nhịp ngôi sao trong video`.
- **AC-3**: Bấm nút CTA 3D trong modal **Mẹo bố mẹ** sẽ đóng modal mẹo và mở `SocialStoryReader` cho câu chuyện đó.
- **AC-4**: Giữ nguyên tương thích chế độ static fallback của `SocialStoryReader` và luồng lưu trạng thái hoàn thành (`completedSocialStoryIds`) trong `DemoShell`.
- **AC-5**: `npm run verify` vượt qua 100% và giao diện sạch đẹp trên Mobile & Desktop.
