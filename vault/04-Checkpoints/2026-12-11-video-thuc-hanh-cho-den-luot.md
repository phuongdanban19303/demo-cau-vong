# Checkpoint — Video Thực Hành Tương Tác 2 Chiều “Chờ đến lượt chơi” (`wait-turn`)

- **Ngày:** 2026-12-11
- **Đặc tả:** [[02-Specs/truyen-xa-hoi]]
- **User Story:** [[06-User-Stories/truyen-xa-hoi]] (US-05)
- **Kế hoạch:** [[05-Plans/plan-video-thuc-hanh-cho-den-luot]]
- **Trạng thái:** Verified (`npm run verify` đạt 100% — 84/84 test files, 426/426 tests, build thành công)

## Thay đổi chính

1. **Tài sản 3D Pixar đồng bộ & Dự án HyperFrames (`output/videos/cho-den-luot-choi/`):**
   - Tạo bối cảnh chuẩn “Sân chơi nắng dịu” có cầu trượt gỗ pastel bo tròn & chấm tròn xanh mint đứng chờ tại [bg-san-choi-cau-truot.jpg](file:///e:/Trung/Code/demo-cau-vong/output/shared/characters-3d/bg-san-choi-cau-truot.jpg) và đăng ký vào [characters.json](file:///e:/Trung/Code/demo-cau-vong/output/shared/characters-3d/characters.json).
   - Sinh 7 khung hình 3D Pixar nhất quán tái sử dụng Bé An, Bé gái, Bố, Mẹ thể hiện rõ tương tác ánh mắt & hành động 2 chiều qua 4 vòng thực hành.
   - Dựng 6 cảnh + dải HUD 4 ngôi sao (`🛝 Quan sát` → `👣 Đứng chờ` → `🖐️ Đếm 1-2-3` → `🎉 Đến lượt`), 21 câu thoại tiếng Việt đa vai tốc độ 1.2x (`-16 LUFS`), nhạc nền sân chơi pastel tự giảm âm khi thoại và SFX dịu giác quan.
   - `hyperframes check --json`: **0 lỗi**; đã duyệt 14 snapshot + 3 khung xác minh và được người dùng duyệt Preview.
   - Render master `renders/cho-den-luot-choi.mp4` (`75.3 MB`) và nén tối ưu web `-movflags +faststart` vào [cho-den-luot-choi.mp4](file:///e:/Trung/Code/demo-cau-vong/public/videos/cho-den-luot-choi.mp4) (`22.8 MB`, `1920×1080`, `30 fps`, `2 phút 29 giây`, AAC 48 kHz stereo).

2. **Tích hợp vào Thư viện Truyện Xã Hội (`src/features/social-stories/`):**
   - Tạo nền sân khấu 3D Pixar 9:16 nhẹ (`33.1 KB`) tại [wait-turn-stage-bg.webp](file:///e:/Trung/Code/demo-cau-vong/src/assets/illustrations/social-stories/wait-turn-stage-bg.webp).
   - Cập nhật truyện `wait-turn` trong [socialStories.data.ts](file:///e:/Trung/Code/demo-cau-vong/src/features/social-stories/data/socialStories.data.ts): chuyển hoàn toàn sang chế độ **Xem video thực hành** (`Video thực hành • 2–3 phút`), gắn `practiceStageBg`, 4 nút ngôi sao tua nhanh (`12s / 45s / 74s / 105s`), và mẹo thực hành 2 chiều riêng cho bố mẹ.
   - Tôn trọng `prefers-reduced-motion` trong [SocialStoryReader.module.css](file:///e:/Trung/Code/demo-cau-vong/src/features/social-stories/components/SocialStoryReader.module.css).
   - Hoàn thiện test TDD (Red → Green) trong [SocialStoriesLibrary.test.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/social-stories/components/SocialStoriesLibrary.test.tsx) và [SocialStoriesFlow.test.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/demo-shell/components/SocialStoriesFlow.test.tsx).

## Kết quả kiểm chứng

- `npm run typecheck`: Pass (0 lỗi)
- `npm run lint`: Pass (0 lỗi)
- `npm run format:check`: Pass (100% Prettier)
- `npm run test`: Pass (`84/84` test files, `426/426` tests)
- `npm run build`: Pass (`dist/` build thành công trong `7.12s`)
