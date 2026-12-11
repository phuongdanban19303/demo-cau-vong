# Checkpoint — Video Thực Hành Tương Tác 2 Chiều “Khi nghe tiếng ồn lớn”

- **Ngày:** 2026-12-11
- **Đặc tả:** [[02-Specs/truyen-xa-hoi]]
- **User Stories:** [[06-User-Stories/truyen-xa-hoi]]
- **Kế hoạch:** [[05-Plans/plan-video-thuc-hanh-tieng-on-lon]]
- **Trạng thái:** Verified (`npm run verify` đạt 100%)

## Thay đổi chính

1. **Tài sản 3D Pixar đồng bộ & Video hoạt hình tương tác 2 chiều bằng HyperFrames:**
   - Tạo bối cảnh mới `output/shared/characters-3d/bg-goc-yen-tinh.jpg` (_Góc yên tĩnh tại nhà_) và đăng ký vào [characters.json](file:///e:/Trung/Code/demo-cau-vong/output/shared/characters-3d/characters.json).
   - Dựng dự án HyperFrames tại `output/videos/khi-nghe-tieng-on-lon/` (`1920×1080`, `30 fps`, `151.20s` ≈ 2 phút 31 giây) tái sử dụng Bé An, Bố, Mẹ và `bg-phong-khach-nha.jpg` với 10 khung hình 3D tương tác ánh mắt & hành động Trước/Sau qua 4 ngôi sao (`🔊 Nghe ồn` → `🎧 Che tai` → `✋ Báo bố mẹ` → `🌬️ Thở êm`), giọng Việt đa vai tốc độ 1.2x, tiếng còi xe `"bíp… bíp…"` ấm dịu tai (`-17.8 dB`) tại mốc 14s, 4 vòng thực hành 2 chiều (Vai Bố mẹ – Vai Bé) và vòng tròn thở bong bóng 2 nhịp.
   - Đạt `hyperframes check --json` (0 lỗi), duyệt 16 snapshot & Preview, render `delivery` MP4 và nén `faststart` vào `public/videos/khi-nghe-tieng-on-lon.mp4` (`25.87 MB`, `151.20s`, `h264 + aac`).

2. **Tích hợp vào Thư viện Truyện Xã Hội & Sân khấu 3D (`src/features/social-stories/`):**
   - Tạo ảnh nền trang trí 3D Pixar 9:16 tại [loud-noise-stage-bg.webp](file:///e:/Trung/Code/demo-cau-vong/src/assets/illustrations/social-stories/loud-noise-stage-bg.webp) (`42 KB`).
   - Cập nhật truyện `loud-noise` trong [socialStories.data.ts](file:///e:/Trung/Code/demo-cau-vong/src/features/social-stories/data/socialStories.data.ts) sang chế độ **“Xem video thực hành”** (`Video thực hành • 2–3 phút`) kèm dải 4 nút ngôi sao tua nhanh (`13s`, `45s`, `76s`, `104s`) và `practiceTips` riêng cho tương tác 2 chiều.
   - Động hóa số ngôi sao trong [SocialStoryReader.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/social-stories/components/SocialStoryReader.tsx) theo `practiceChapters.length` (`4 ngôi sao` cho `loud-noise`, giữ `5 ngôi sao` cho `haircut` & `bedtime`), giữ nguyên hỗ trợ `prefers-reduced-motion`.
   - Bổ sung và cập nhật bộ test TDD trong [SocialStoriesLibrary.test.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/social-stories/components/SocialStoriesLibrary.test.tsx) và [SocialStoriesFlow.test.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/demo-shell/components/SocialStoriesFlow.test.tsx).
