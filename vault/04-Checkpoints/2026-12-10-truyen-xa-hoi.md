# Checkpoint — Tính năng 2/3: Truyện Xã Hội (Social Stories 4–5 tranh)

- **Ngày:** 2026-12-10
- **Spec:** [[02-Specs/truyen-xa-hoi]]
- **Plan:** [[05-Plans/plan-truyen-xa-hoi]]
- **Trạng thái:** Completed & Verified

---

## Những gì đã hoàn thành

1. **Bộ 4 tranh minh họa 3D Pixar-style đồng bộ (WebP 960×540, 33–55 KB/tấm):**
   - `src/assets/illustrations/social-stories/haircut.webp`
   - `src/assets/illustrations/social-stories/bedtime.webp`
   - `src/assets/illustrations/social-stories/loud-noise.webp`
   - `src/assets/illustrations/social-stories/wait-turn.webp`
2. **Feature slice độc lập `src/features/social-stories/` (sẵn sàng tái sử dụng ở Góc của con):**
   - 4 Truyện Xã Hội chuẩn Carol Gray (4–5 trang/truyện): _Khi con đi cắt tóc_, _Đến giờ đi ngủ_, _Khi nghe tiếng ồn lớn_, _Chờ đến lượt chơi_.
   - Cá nhân hóa tự động tên bé (`{childName}`) qua `formatStoryText`.
   - `SocialStoriesLibrary`: bộ lọc chủ đề (`Tất cả`, `Giác quan`, `Sinh hoạt`, `Xã hội`), badge tiến độ `Đã đọc X/4 truyện`, nút `Đọc cùng con` và modal `Mẹo bố mẹ`.
   - `SocialStoryReader`: trình đọc toàn màn hình dịu giác quan, đọc to tiếng Việt (`speakVietnamese` / `stopVietnameseSpeech`), chấm tiến độ, điều khiển phím mũi tên & Escape, màn hình chúc mừng hoàn thành (xếp dọc gọn gàng trên mobile 390px).
3. **Tích hợp & Lưu trữ bền vững:**
   - Thêm 2 sub-tab **`Bài học bố mẹ`** | **`Truyện Xã Hội`** trong tab Góc Học Tập (`DemoShell.tsx`); `Truyện Xã Hội` mở được ngay kể cả khi chưa hoàn tất hồ sơ 5 câu hỏi.
   - Lưu `completedSocialStoryIds` trong `FamilyState` (`familyState.types.ts` & `familyStateStorage.ts`).
4. **Kiểm thử & Xác minh:**
   - Unit + Component tests: `socialStoryUtils.test.ts`, `SocialStoriesLibrary.test.tsx`.
   - Integration test: `SocialStoriesFlow.test.tsx` (kiểm tra chuyển sub-tab, đọc hết truyện, lưu bền vững sau reload).
   - Responsive UI QA trực quan trên Mobile (`390×844`) & Desktop (`1280×800`): 4/4 ảnh WebP tải sắc nét, 0 lỗi console, không tràn ngang.
   - Đã chạy `npm run verify` (`typecheck`, `lint`, `format:check`, `test`, `build`).
