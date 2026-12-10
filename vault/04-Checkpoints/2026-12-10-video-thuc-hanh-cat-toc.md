# Checkpoint — Video Thực Hành Cùng Con “Khi con đi cắt tóc”

- **Ngày:** 2026-12-10
- **Đặc tả:** [[02-Specs/truyen-xa-hoi]]
- **Trạng thái:** Verified (`npm run verify` đạt 100%)

## Thay đổi chính

1. **Tạo tài sản 3D đồng bộ & Video hoạt hình tương tác bằng HyperFrames:**
   - Bổ sung nhân vật mới `output/shared/characters-3d/chu-tho-cat-toc.jpg` và 2 bối cảnh chuẩn (`bg-phong-khach-nha.jpg`, `bg-tiem-cat-toc.jpg`) vào [characters.json](file:///e:/Trung/Code/demo-cau-vong/output/shared/characters-3d/characters.json).
   - Dựng dự án HyperFrames tại `output/videos/khi-con-di-cat-toc/` theo phong cách hoạt hình tương tác 5 ngôi sao (`👋 Chào chú` → `⭐ Áo sao` → `🐝 Chú ong` → `🖐️ 1-2-3` → `✨ Tóc mát`), giọng Việt đa vai tốc độ ~1.2x, tích hợp sẵn nhịp dừng 5–6 giây “Chơi cùng An!” để bố mẹ thực hành ngay cùng con.
   - Xuất master MP4 (`renders/khi-con-di-cat-toc.mp4`) và đóng gói bản tối ưu web `faststart` vào `public/videos/khi-con-di-cat-toc.mp4` (`26.7 MB`, `1920×1080`, `30 fps`, `2m 52s`).

2. **Tích hợp vào Thư viện Truyện Xã Hội (`src/features/social-stories/`):**
   - Thêm thuộc tính tùy chọn `practiceVideoSrc?: string` vào `SocialStory` ([socialStory.types.ts](file:///e:/Trung/Code/demo-cau-vong/src/features/social-stories/types/socialStory.types.ts)) và gán cho truyện `haircut` ([socialStories.data.ts](file:///e:/Trung/Code/demo-cau-vong/src/features/social-stories/data/socialStories.data.ts)).
   - Thay thế hoàn toàn nút **“Đọc cùng con”** và trình đọc 5 trang tĩnh của **“Khi con đi cắt tóc”** bằng nút **“Xem video thực hành”** (`Video thực hành • 3 phút`) và hộp thoại trình phát video thực hành toàn màn hình trong [SocialStoriesLibrary.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/social-stories/components/SocialStoriesLibrary.tsx) và [SocialStoryReader.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/social-stories/components/SocialStoryReader.tsx).
   - Bổ sung unit/component test TDD trong [SocialStoriesLibrary.test.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/social-stories/components/SocialStoriesLibrary.test.tsx).
