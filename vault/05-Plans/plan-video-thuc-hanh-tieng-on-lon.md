# Kế hoạch Triển khai — Video Thực Hành Tương Tác 2 Chiều “Khi nghe tiếng ồn lớn” (`loud-noise`)

- **Ngày lập:** 2026-12-11
- **Đặc tả:** [[02-Specs/truyen-xa-hoi]]
- **User Stories:** [[06-User-Stories/truyen-xa-hoi]]
- **Trạng thái:** Approved & In Progress

## 1. Mục tiêu

- Tạo trọn gói video hoạt hình 3D Pixar tương tác 2 chiều (Bố mẹ ↔ Con) bằng HyperFrames (`output/videos/khi-nghe-tieng-on-lon/`), thời lượng 2–3 phút (~145–165s), giọng Việt đa vai tốc độ 1.2x, âm thanh minh họa tiếng ồn cực êm `-18 dB`.
- Thay thế trình đọc trang tĩnh của truyện `loud-noise` bằng trình phát video thực hành kèm nền sân khấu 3D 9:16 (`loud-noise-stage-bg.webp`) và dải **4 nút ngôi sao 3D nổi** (`🔊 Nghe ồn`, `🎧 Che tai`, `✋ Báo bố mẹ`, `🌬️ Thở êm`).

## 2. Danh sách tệp tạo mới / cập nhật

- **Kho 3D dùng chung:** `output/shared/characters-3d/bg-goc-yen-tinh.jpg`, `output/shared/characters-3d/characters.json`.
- **Dự án HyperFrames:** `output/videos/khi-nghe-tieng-on-lon/` (`index.html`, `compositions/hud-schedule.html`, 6 file `compositions/scene-00..05*.html`, `assets/scenes/*.jpg`, `assets/audio/*.mp3`, `timeline-summary.json`).
- **Video web tối ưu `faststart`:** `public/videos/khi-nghe-tieng-on-lon.mp4`.
- **Nền sân khấu 3D:** `src/assets/illustrations/social-stories/loud-noise-stage-bg.webp`.
- **Mã nguồn app (`src/features/social-stories/`):**
  - `types/socialStory.types.ts` (thêm `practiceParentTips?: string[]`)
  - `data/socialStories.data.ts` (cập nhật `loud-noise` + `practiceParentTips` cho các video thực hành)
  - `components/SocialStoryReader.tsx` (động hóa số ngôi sao theo `practiceChapters.length`)
  - `components/SocialStoriesLibrary.tsx` (render `practiceParentTips` riêng theo từng truyện)
- **Kiểm thử TDD:**
  - `src/features/social-stories/components/SocialStoriesLibrary.test.tsx`
  - `src/features/demo-shell/components/SocialStoriesFlow.test.tsx`

## 3. Cổng kiểm duyệt

1. `hyperframes check --json` = 0 lỗi + kiểm tra ảnh `snapshot` toàn bộ 6 cảnh.
2. Mở **HyperFrames Preview** cho người dùng duyệt trước khi render MP4 + nén `faststart`.
3. Thực hiện TDD (Red → Green → Refactor) và chạy `npm run verify` đạt 100%.
