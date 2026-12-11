# Checkpoint — Nâng cấp trang Truyện Xã Hội Video & Giao diện Mẹo Bố Mẹ 3D

- **Ngày:** 2026-12-11
- **Spec:** [[02-Specs/toi-uu-truyen-xa-hoi-video-va-meo-bo-me-3d]]
- **User Story:** [[06-User-Stories/toi-uu-truyen-xa-hoi-video-va-meo-bo-me-3d]]
- **Plan:** [[05-Plans/plan-toi-uu-truyen-xa-hoi-video-va-meo-bo-me-3d]]
- **Trạng thái:** Completed & Verified

---

## Tóm tắt thay đổi

1. **Biểu tượng 3D Zdog mới (`src/components/ui/ZdogIcon3D.tsx`):**
   - Thêm variant `'social-video-stage'` (màn hình rạp chiếu pastel 3D, nút Play nổi và ngôi sao vàng xoay nhẹ, hỗ trợ tương tác kéo xoay và `prefers-reduced-motion`).
2. **Trang Truyện Xã Hội đồng bộ Video & 3D Pastel (`src/features/social-stories/components/SocialStoriesLibrary.tsx`, `.module.css`):**
   - Cập nhật đầu trang cân đối trên cả Desktop & Mobile: hàng trên trải hết chiều ngang với nhãn **“Video Truyện Xã Hội”** (trái) và **“Đã xem X/4 video”** (phải) gọn trên 1 hàng; hàng dưới là tiêu đề, mô tả **“Xem video và thực hành cùng con trước 15–30 phút...”** cân đối bên cạnh bệ `ZdogIcon3D`, thanh tiến độ 3D mảnh trải đều và 4 nút lọc 3D gọn trên 1 hàng kể cả màn hình 390px.
   - Thẻ truyện 3D theo tông màu (`mint`, `lavender`, `sky`, `peach`), nút Play tròn 3D giữa ảnh bìa, dải xem trước các nhịp thực hành và cặp nút 3D (`Xem video thực hành` & `Mẹo bố mẹ`).
3. **Giao diện Mẹo Bố Mẹ 3D tinh gọn (`ParentPracticeTipModal.tsx`, `ParentTip3DScene.tsx`):**
   - Sân khấu 3D Three.js tương tác riêng cho từng truyện (`haircut`, `bedtime`, `loud-noise`, `wait-turn`), nghiêng theo con trỏ, tự dọn tài nguyên WebGL và có fallback SVG 3D.
   - Hộp thoại trung tâm 3D tập trung vào 3 khối chính: sân khấu 3D có badge chủ đề/thời lượng, thẻ chuẩn bị clay 3D, 3 thẻ bước đánh số 3D nổi khối (đã bỏ phần “Nhịp ngôi sao trong video” để tránh rườm rà), thanh cuộn pastel mảnh và nút CTA 3D cố định dưới đáy hộp thoại.

## Kết quả kiểm thử & QA

- **Automated Verification (`npm run verify`):** Typecheck, ESLint, Prettier, Vitest (toàn bộ 84 bộ test) và Vite production build đều đạt 100%.
- **Visual QA (Chrome DevTools — Desktop `1280×800` & Mobile `390×844`):**
  - Không lỗi console, không tràn ngang trên cả Desktop & Mobile.
  - Sân khấu 3D WebGL hiển thị mượt cho các truyện, tách thoáng với badge thời lượng, nút CTA 3D cố định đáy modal và chạm trực tiếp nút ngôi sao mở thẳng đúng mốc thời gian trong video.
