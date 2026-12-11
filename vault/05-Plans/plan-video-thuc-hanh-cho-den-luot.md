# Kế hoạch Triển khai — Video Thực Hành Tương Tác 2 Chiều “Chờ đến lượt chơi” (`wait-turn`)

- **Ngày lập:** 2026-12-11
- **Đặc tả:** [[02-Specs/truyen-xa-hoi]]
- **User Stories:** [[06-User-Stories/truyen-xa-hoi]]
- **Trạng thái:** Approved & In Progress

## 1. Mục tiêu

- Tạo trọn gói video hoạt hình 3D Pixar tương tác 2 chiều (Bố mẹ ↔ Con) bằng HyperFrames (`output/videos/cho-den-luot-choi/`), thời lượng 2–3 phút (~145–165 giây), tốc độ giọng nói 1.2x đa vai (Kể chuyện, Bố, Mẹ, Bé An, Bạn nhỏ, Hướng dẫn chơi), nhạc nền pastel sân chơi vui dịu và hiệu ứng âm thanh êm tai.
- Tái sử dụng nhất quán bộ nhân vật 3D Pixar từ `output/shared/characters-3d/` (`an-nam-6tuoi.jpg`, `be-gai-6-tuoi.png`, `bo.png`, `me.jpg`) trên bối cảnh chuẩn mới “Sân chơi nắng dịu” (`bg-san-choi-cau-truot.jpg`, đồng bộ `bg-san-truong.jpg`) có cầu trượt gỗ pastel bo tròn và chấm tròn xanh mint làm điểm đứng chờ.
- Thay thế hoàn toàn trình đọc trang tĩnh của truyện `wait-turn` trong `src/features/social-stories/` bằng trình phát video thực hành có nền sân khấu 3D 9:16 (`src/assets/illustrations/social-stories/wait-turn-stage-bg.webp`) và dải **4 nút ngôi sao 3D nổi** (`🛝 Quan sát`, `👣 Đứng chờ`, `🖐️ Đếm 1-2-3`, `🎉 Đến lượt`).

## 2. Cấu trúc kịch bản & 6 cảnh HyperFrames (`1920×1080`, 30 fps)

- **HUD phía trên (`0..76px`):** Tiêu đề gọn `🛝 Chờ đến lượt chơi` (bỏ từ “Xã hội”) + 4 thẻ ngôi sao `🛝 Quan sát`, `👣 Đứng chờ`, `🖐️ Đếm 1-2-3`, `🎉 Đến lượt` (hoàn thành hóa sao vàng ★). Khung phim `1776×999` nằm hoàn toàn dưới HUD (`top: 78px`), không che đầu nhân vật.
- **Cảnh 0 (`scene-00-prep`, ~14s):** Mở màn ấm áp tại Sân chơi nắng dịu — Mẹ, Bố và Bé An háo hức nhìn cầu trượt gỗ pastel, giới thiệu 4 ngôi sao chờ lượt.
- **Cảnh 1 (`scene-01-observe`, ~33s — Bước 1 `🛝 Quan sát`):** Bạn nhỏ chuẩn bị trượt, Bố cúi ngang tầm mắt chỉ nhẹ nói chuyện cùng An, An gật đầu mỉm cười → Thẻ tương tác 2 chiều “Chơi cùng An!” (Bố mẹ chơi đồ chơi 2 giây rồi hỏi _“Bây giờ đang là lượt của ai nào?”_, chờ con chỉ/gật đầu rồi xác nhận, nhịp dừng 5s).
- **Cảnh 2 (`scene-02-wait-spot`, ~32s — Bước 2 `👣 Đứng chờ`):** Bố nắm nhẹ tay An đứng gọn vào chấm tròn xanh mint, làm mẫu giữ hai tay êm bên người; An bắt chước đứng ngay ngắn, Bố giơ ngón cái khen → Thẻ tương tác 2 chiều (chọn vị trí trên sàn/thảm, cùng đứng gọn giữ tay êm 5 giây, vỗ nhẹ vai khen).
- **Cảnh 3 (`scene-03-count-123`, ~34s — Bước 3 `🖐️ Đếm 1-2-3`):** Bạn nhỏ trượt vèo xuống vui vẻ; Bố giơ rõ bàn tay ngang tầm mắt An đếm chậm _“Một… Hai… Ba!”_ đồng bộ 3 quả bóng pastel `1 – 2 – 3` sáng lần lượt; An đếm theo bình tĩnh → Thẻ tương tác 2 chiều (giơ tay đối diện chạm từng ngón tay đếm chậm 1–2–3 cùng con).
- **Cảnh 4 (`scene-04-my-turn`, ~31s — Bước 4 `🎉 Đến lượt`):** Bạn nhỏ trượt xong vẫy tay _“Đến lượt An rồi!”_, Bố mở tay mời An lên cầu trượt và đập tay (high-five) ăn mừng → Thẻ tương tác 2 chiều (sau tiếng “Ba!”, bố mẹ trao ngay đồ chơi/mở tay mời lượt con, đập tay high-five và ôm khen đủ 4 sao).
- **Cảnh 5 (`scene-05-outro`, ~16s):** An trượt cầu trượt vui vẻ, Bố Mẹ và bạn nhỏ vỗ tay chúc mừng; phụ đề cuối tắt hoàn toàn trước khi hiện dải chúc mừng `★ ★ ★ ★ An gom đủ 4 ngôi sao chờ đến lượt rồi!`.

## 3. Danh sách tệp tạo mới / cập nhật

- **Kho 3D dùng chung:** `output/shared/characters-3d/bg-san-choi-cau-truot.jpg`, cập nhật `output/shared/characters-3d/characters.json`.
- **Dự án HyperFrames:** `output/videos/cho-den-luot-choi/` (`index.html`, `compositions/hud-schedule.html`, 6 file `compositions/scene-00..05*.html`, `assets/scenes/*.jpg`, `assets/audio/*.mp3`, `timeline-summary.json`).
- **Video web tối ưu `faststart`:** `public/videos/cho-den-luot-choi.mp4`.
- **Nền sân khấu 3D:** `src/assets/illustrations/social-stories/wait-turn-stage-bg.webp`.
- **Mã nguồn app (`src/features/social-stories/`):**
  - `data/socialStories.data.ts`: gắn `practiceVideoSrc`, `practiceStageBg`, `practiceChapters` (4 chương), `durationLabel: '2–3 phút'`, `parentPrepTip`, `practiceTips` cho `wait-turn`.
  - `components/SocialStoryReader.tsx`: động hóa số ngôi sao hiển thị (`practiceChapters.length`) cho `aria-label`, caption và màn hình hoàn thành (hỗ trợ cả truyện 4 sao và 5 sao).
- **Kiểm thử TDD:**
  - `src/features/social-stories/components/SocialStoriesLibrary.test.tsx`: cập nhật test trình đọc tĩnh sang `loud-noise` và bổ sung test đầy đủ cho chế độ video thực hành 4 ngôi sao của `wait-turn` (bao gồm mẹo bố mẹ riêng, stage backdrop, tua 4 chương, hoàn thành 4 ngôi sao).

## 4. Cổng kiểm duyệt

1. `hyperframes check --json` = 0 lỗi + kiểm duyệt ảnh `snapshot` toàn bộ 6 cảnh (đầu nhân vật không bị che, phụ đề không chồng banner).
2. Mở **HyperFrames Preview** cho người dùng duyệt trước khi render MP4 + nén `faststart`.
3. Thực hiện TDD (Red → Green → Refactor) và chạy `npm run verify` đạt 100%, ghi checkpoint vào `vault/04-Checkpoints/`.
