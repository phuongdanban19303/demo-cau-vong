# Đặc tả Tính năng 2/3 — Truyện Xã Hội (Social Stories 4–5 tranh)

- **Ngày tạo:** 2026-12-10
- **Trạng thái:** Implemented
- **User Stories:** [[06-User-Stories/truyen-xa-hoi]]
- **Kế hoạch triển khai:** [[05-Plans/plan-truyen-xa-hoi]]

---

## 1. Mục tiêu & Nguyên tắc lâm sàng (Carol Gray Social Stories)

- Giúp trẻ phổ tự kỷ **dự đoán trước trình tự sự kiện** và **biết cách ứng phó an toàn** trong các tình huống dễ gây quá tải giác quan hoặc lo âu chuyển tiếp.
- Tuân thủ nguyên tắc viết Truyện Xã Hội tích cực:
  - Câu ngắn, rõ nghĩa (1–2 câu/trang), ưu tiên câu mô tả & góc nhìn so với câu hướng dẫn.
  - Tránh ngôn từ cấm đoán/trách phạt (_“không được khóc”_, _“hư”_); thay bằng gợi ý hành vi thay thế an toàn (_“Con có thể bịt tai hoặc chỉ thẻ Ồn quá”_).
  - Tự động cá nhân hóa tên con (`{childName}`) để trẻ cảm thấy gần gũi.

## 2. Phạm vi giao diện & Kiến trúc

### 2.1 Feature slice độc lập: `src/features/social-stories/`

- `types/socialStory.types.ts`:
  - `SocialStoryCategory = 'sensory' | 'routine' | 'social'`
  - `SocialStoryPage`: `id`, `stepLabel`, `title`, `textTemplate`, `cueBadge`, `accentTone`
  - `SocialStory`: `id`, `title`, `shortSummary`, `category`, `categoryLabel`, `durationLabel`, `coverImage`, `accentTone`, `parentPrepTip`, `pages: SocialStoryPage[]`, tùy chọn `practiceVideoSrc?: string`, `practiceStageBg?: string`, `practiceChapters?: SocialStoryVideoChapter[]`, `practiceTips?: string[]` (khi có `practiceVideoSrc`, thẻ và hộp thoại chuyển sang chế độ **Xem video thực hành cùng con** kèm sân khấu 3D và dải nút ngôi sao tua nhanh thay vì trình đọc trang tĩnh).
- `data/socialStories.data.ts`:
  - 4 mục hoàn chỉnh:
    1. `haircut` — **Khi con đi cắt tóc** (`sensory`, **Video thực hành • 3 phút** — `/videos/khi-con-di-cat-toc.mp4`, 5 ngôi sao).
    2. `bedtime` — **Đến giờ đi ngủ** (`routine`, **Video thực hành • 3 phút** — `/videos/den-gio-di-ngu.mp4`, 5 ngôi sao).
    3. `loud-noise` — **Khi nghe tiếng ồn lớn** (`sensory`, **Video thực hành • 2–3 phút** — `/videos/khi-nghe-tieng-on-lon.mp4`, sân khấu 3D `loud-noise-stage-bg.webp`, 4 ngôi sao tương tác 2 chiều: `🔊 Nghe ồn` → `🎧 Che tai` → `✋ Báo bố mẹ` → `🌬️ Thở êm`).
    4. `wait-turn` — **Chờ đến lượt chơi** (`social`, **Video thực hành • 2–3 phút** — `/videos/cho-den-luot-choi.mp4`, sân khấu 3D `wait-turn-stage-bg.webp`, 4 ngôi sao tương tác 2 chiều: `🛝 Quan sát` → `👣 Đứng chờ` → `🖐️ Đếm 1-2-3` → `🎉 Đến lượt`).
- `services/socialStoryUtils.ts`:
  - `formatStoryText(template: string, childName?: string): string` — thay `{childName}` bằng tên bé (hoặc `"Con"` nếu rỗng/khoảng trắng).
  - `filterSocialStories(stories, category)`: lọc theo chủ đề (`'all' | SocialStoryCategory`).
  - `markSocialStoryCompleted(completedIds, storyId)`: thêm không trùng lặp.
- `components/SocialStoriesLibrary.tsx` + `.module.css`:
  - Header dịu mắt với bộ lọc chip (`Tất cả`, `Giác quan`, `Sinh hoạt`, `Xã hội`).
  - Lưới thẻ truyện responsive (1 cột trên mobile `390px`, 2 cột trên desktop `1280px`), mỗi thẻ gồm: ảnh bìa 3D 16:9, badge chủ đề + số trang, badge `Đã đọc` nếu đã hoàn thành, tiêu đề ngắn, 1 dòng mô tả ngắn, nút **`Đọc cùng con`** (chính) và nút **`Mẹo bố mẹ`** (phụ mở modal hướng dẫn ngắn gọn).
- `components/SocialStoryReader.tsx` + `.module.css`:
  - Trình đọc toàn màn hình (`role="dialog"`, `aria-modal="true"`), nền kem pastel dịu giác quan.
  - Khung ảnh lớn 16:9 kèm badge bước hiện tại (`Trang 1/5`), câu chuyện chữ to rõ, nút **`Đọc to`** / **`Dừng đọc`** (dùng `speakVietnamese` / `stopVietnameseSpeech`).
  - Thanh chấm tiến độ bấm chuyển trang được, nút **`Trang trước`**, **`Trang tiếp`**, và nút **`Hoàn thành truyện`** ở trang cuối.
  - Khi hoàn thành, hiển thị màn hình chúc mừng nhẹ (tôn trọng `prefers-reduced-motion`) với nút `Đọc lại từ đầu` và `Quay lại thư viện`.

### 2.2 Tích hợp vào ứng dụng

- **Góc Học Tập (`DemoShell.tsx` — tab `materials`):**
  - Thêm thanh 2 sub-tab đồng bộ class `schedule-subtabs`: **`Bài học bố mẹ`** | **`Truyện Xã Hội`**.
  - `Bài học bố mẹ`: giữ nguyên hoàn toàn hành vi hiện tại (`SolutionsView` khi đã có hồ sơ, `Khóa Góc Học Tập` khi chưa có hồ sơ).
  - `Truyện Xã Hội`: mở ngay `SocialStoriesLibrary` cho mọi phụ huynh (kể cả chưa hoàn tất hồ sơ).
- **Lưu trữ bền vững (`FamilyState` & `familyStateStorage.ts`):**
  - Thêm field tùy chọn `completedSocialStoryIds?: string[]` trong `FamilyState`, normalize an toàn trong `familyStateStorage.ts` (tương thích ngược 100% với schema v5 hiện tại).

## 3. Ràng buộc trải nghiệm & Kiểm thử

- Không tràn ngang (`scrollWidth <= innerWidth`) trên cả Mobile (`390×844`) và Desktop (`1280×800`).
- Tôn trọng `prefers-reduced-motion`.
- Unit test cho `socialStoryUtils.ts` + Component test cho `SocialStoriesLibrary` & `SocialStoryReader` + Integration test trong `DemoShell` kiểm tra chuyển sub-tab `Truyện Xã Hội`, đọc hết trang, đánh dấu hoàn thành và giữ trạng thái sau khi tải lại.
- Chạy `npm run verify` đạt 100% trước khi checkpoint.
