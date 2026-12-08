# Checkpoint — Góc Học Tập 24 bài giảng chung

- **Ngày**: 2026-12-08
- **Spec**: [goc-hoc-tap-24-bai.md](../02-Specs/goc-hoc-tap-24-bai.md)
- **Plan**: [plan-goc-hoc-tap-24-bai.md](../05-Plans/plan-goc-hoc-tap-24-bai.md)
- **User Story**: [goc-hoc-tap-24-bai.md](../06-User-Stories/goc-hoc-tap-24-bai.md)

## /spec & /plan

- Đối chiếu đủ 79 ID nguồn (`23` hướng dẫn `sol-*`, `40` bài tập `sheet-bt01..40`, `16` bài đọc `study-*`) trong [Bảng ánh xạ 79 nguồn → 24 bài giảng](../02-Specs/goc-hoc-tap-24-bai.md) về đúng 24 bài giảng chung thuộc 10 chủ đề (bổ sung chủ đề mới `Nhận thức trực quan` / `visual-cognition`).
- Kiểm tra chéo nội dung biên tập với [Tài liệu đối chiếu Góc Học Tập](../../output/qa/goc-hoc-tap/doi-chieu-hoc-lieu.md), `docs/nghiên cứu.docx`, và bộ tranh `output/pdf/ca-16/v5/assets/images/`. Loại bỏ hoàn toàn câu từ hoặc thao tác giữ ép trẻ mất an toàn (chỉ giữ hướng dẫn điều hòa bản thể / hỗ trợ an toàn có nguồn).
- Baseline trước thay đổi chạy `npm.cmd run verify` đạt 71 tệp test / 347 tests, build sạch.

## /build

- Tạo hệ dữ liệu và dịch vụ hợp nhất trong `src/features/solutions/`:
  - `STUDY_TOPICS`: 10 chủ đề (`studyTopics.data.ts`), bổ sung SVG pastel mới (`topic-visual-cognition.svg`, `topic-receptive-language.svg`, `topic-expressive-speech.svg`) và sticker `'visual-cognition'` trong `PlayfulSticker.tsx`.
  - `LEGACY_SOURCE_TARGETS` (`legacySourceMap.data.ts`): ánh xạ 1-1 đủ 79 mã cũ sang `lessonId`, `targetSection`, `exampleId`, `legacyTitle`, và nhãn mã hiển thị.
  - `UNIFIED_LESSONS` (`lessonsCommunication.data.ts`, `lessonsCognitionSensory.data.ts`, `lessonsEmotionSafety.data.ts`, `unifiedLessons.data.ts`): đủ 24 bài với tiêu đề `<= 7` từ, mô tả ngắn `<= 12` từ, demo Ca 16 V5 (`lesson-signal-needs-break`), video Ca lâm sàng 2 (`lesson-imitate-sounds-play`), mô phỏng 2D có nhãn `Mô phỏng` & phụ đề chữ cho các bài còn lại, Bài đọc 6 khối (`Mục tiêu`, `Hiểu kỹ năng`, `Cách thực hành`, `Ví dụ`, `Điều cần quan sát`, `Dẫn chứng & nguồn`), và Trắc nghiệm khóa kép bằng `MaterialQuizPanel`.
  - `unifiedCatalog.ts`, `studyLessonRoute.ts`, `materialSuitability.ts`, `useStudyCatalogController.ts`, `DemoVideoStage.tsx`, `StudyLessonPage.tsx`, `TopicFilterModal.tsx`, `SolutionsView.tsx`, `DemoShell.tsx`, `familyStateStorage.ts`: hỗ trợ tìm tên cũ / tiếng Việt không dấu / mã BT, lọc tuổi/chủ đề/Phù hợp với bé/Tất cả/Đã lưu, phân trang 6 thẻ/trang, khôi phục vị trí cuộn & tiêu điểm khi quay lại, gộp & xóa sạch mã lưu cũ khi bỏ lưu, tách bạch lịch sử xem/quiz cũ theo hồ sơ và tính tiến độ bài mới, giữ `sol-cog-socks` -> `cog-match-socks` hoạt động từ cả bài `Nhận biết và ghép đôi` và `Lịch tập`.

## /test & Kiểm thử trình duyệt

- **Unit & E2E Tests + Verify Harness**:
  - `npm.cmd run verify` thoát mã **0** sau lần format cuối: `typecheck` (0 lỗi), `eslint` (0 lỗi), `prettier --check` (đạt), **Vitest 72/72 tệp test · 354/354 test đạt** (gồm `unifiedCatalog.test.ts`, `materialSuitability.test.ts`, `SolutionsView.test.tsx`, `ParentPlanActivation.test.tsx`, `App.test.tsx`), và `vite build` thành công.
- **Kiểm thử trình duyệt thực tế (`vite preview` + Chrome Headless CDP)**:
  - Trên danh mục 320px (`320x680`): `scrollWidth === 320` (`overflow320: false`), hiển thị `Tất cả (24)`, 6 thẻ ở trang 1, `0` thẻ `<video>` được gắn vào DOM danh mục.
  - Tìm kiếm `ghep tat` → trả về `Nhận biết và ghép đôi`; tìm `BT09` → trả về `Báo nhu cầu và xin nghỉ`.
  - Mở `Nhận biết và ghép đôi` bằng bàn phím (`Space`), kiểm tra 320px (`overflow320: false`), nhãn `Mô phỏng`, chuyển tab `Bài đọc` bằng phím `ArrowRight`, xác nhận đủ 6 khối đọc, bấm `Bắt đầu cùng con` ở ví dụ `Ghép đôi tất giống nhau` → mở đúng hoạt động `Tìm chiếc tất giống nhau` (`cog-match-socks`).
  - Mở `?bai=study-tu-choi-xin-nghi` ở chế độ zoom 200% (`640px`, `dpr=2`) + `prefers-reduced-motion: reduce`: mở thẳng tab `Bài đọc` với ảnh Ca 16, không tràn ngang (`overflow200Zoom: false`); tab `Video` nạp `/assets/video-ca-16-v5-BD0DSZZn.mp4` và tự dừng (`paused === true`) khi rời tab sang `Trắc nghiệm`; mở khóa đủ 3 câu quiz sau khi xong Video & Bài đọc; bấm `Về danh mục` khôi phục tiêu điểm đúng nút `Mở học liệu: Báo nhu cầu và xin nghỉ`.
  - Truy cập kiểm chứng đủ cả 24 URL `?bai=<lessonId>`: `24/24` bài mở hợp lệ, `0` console error, `0` uncaught exception.

## /review & Lưu ý còn lại

- Đảm bảo nguyên tắc feature isolation (`@/` alias, export qua `src/features/solutions/index.ts`), không có `TODO`/`FIXME`/`console.log`/`any`/placeholder.
- Trong phiên kiểm thử trình duyệt, máy chưa bật Chrome remote debugging trên user profile mặc định cho `chrome_devtools` MCP, nên kiểm thử trình duyệt đã thực hiện bằng Chrome Headless qua CDP trên đúng bundle `vite build` / `vite preview` (`http://localhost:4173/`).
- Dữ liệu `LEARNING_MATERIALS` cũ vẫn giữ nguyên ở tầng dữ liệu nền để không làm gãy `Lịch tập` (`sol-cog-socks`, `roadmaps.data.ts`), gói SOS và đánh giá khuyến nghị, trong khi UI Góc Học Tập chỉ render 24 bài giảng chung.
- Cập nhật vòng phản hồi UI/UX (2026-12-08):
  - Tự động lọc danh mục Góc Học Tập theo độ tuổi của bé (`resolvedAge.studyAge`: ví dụ bé 2–4 tuổi hiển thị 19 bài phù hợp lứa tuổi, 4–6 tuổi 23 bài, chưa rõ tuổi 24 bài), và **gỡ bỏ hoàn toàn phần lọc theo độ tuổi thủ công** khỏi `TopicFilterModal.tsx`.
  - Tích hợp cả 2 video MP4 thật vào 7 bài phù hợp (`Lark20261207-210046.mp4` cho `Chú ý và chia sẻ`, `Bắt chước âm qua chơi`, `Dùng từ đơn để diễn đạt`; `video-ca-16-v5.mp4` cho `Báo nhu cầu và xin nghỉ`, `Bày tỏ mong muốn`, `Phản hồi khi nghe gọi`, `Hỗ trợ khi con quá tải`), 17 bài còn lại dùng mô phỏng 2D chuyên biệt.
  - Thiết kế lại toàn bộ tab `Bài đọc` & `Ví dụ` trong `StudyLessonPage.tsx` + `StudyCatalog.module.css` theo phong cách sách tranh ấm dịu (`bai-doc-v5.html`): thanh nhảy nhanh 5 mục + bộ đếm bước đã thử, `Bắt đầu ngay` kèm nút `Nghe`, bước thực hành tích chọn `Đã thử`, bộ đếm `Thử đếm 3 giây`, thẻ nhắc nhanh gán icon Lucide theo ngữ cảnh thay vì lặp mặt cười, khối `Ví dụ` có dải pill đánh số + nút chuyển `Trước/Sau` + checklist đồ dùng chuẩn bị + câu gợi ý có nút `Nghe mẫu`, và chừa `padding-bottom` an toàn trên `.lesson` để không bị thanh `.bottom-nav` che khuất.
- Cập nhật vòng phản hồi cuối (2026-12-08):
  - **Thu hẹp 2 video MP4 thật về đúng bài**: `Lark20261207-210046.mp4` chỉ dùng ở `Bắt chước âm qua chơi`; `video-ca-16-v5.mp4` chỉ dùng ở `Báo nhu cầu và xin nghỉ`; 22 bài còn lại (kể cả `Hỗ trợ khi con quá tải`) dùng mô phỏng 2D.
  - **Lọc phù hợp chính xác theo tuổi + dấu hiệu + đa mức giao tiếp**: Thêm `LESSON_SYMPTOM_MAP` và `LESSON_COMM_LEVELS_MAP` trong `materialSuitability.ts` để chỉ gợi ý bài khớp cả `studyAge` lẫn dấu hiệu/mức giao tiếp thực tế của bé.
  - **Câu 3/5 chọn nhiều đáp án**: Hỗ trợ `communicationLevels?: CommunicationLevel[]` (tương thích ngược `communicationLevel`) ở `ChildProfileEditor.tsx`, `ProfileSectionForm.tsx`, `assessmentQuestions.data.ts`, `journeyReadiness.ts`, `journeyDraft.ts` và `familyStateStorage.ts`.
  - **Giao diện Bài đọc pastel sáng + Âm thanh tiếng Việt thật**: Đổi palette `.readingBlocks` trong `StudyCatalog.module.css` sang nền sáng dịu mắt (xanh trời/bạc hà/tím lavender nhạt trên nền trắng), thu thanh nhảy mục `.readingRibbon` về 1 hàng duy nhất, thêm nút `Nghe` ở `Mục tiêu` kèm `unlockSpeechAudio()`, và sinh **145 file `.mp3` tiếng Việt** mới vào `public/audio/vi/` nâng `vietnameseAudioManifest.ts` lên **601 mục**.
  - **Ghim 2 bài có video demo & tab `Video ghim (2)` ở thanh lọc ngoài**: Ưu tiên đẩy `lesson-imitate-sounds-play` và `lesson-signal-needs-break` lên đầu danh sách kèm nhãn `Video mẫu`, đồng thời thêm nút lọc `Video ghim (2)` ngay cạnh `Tất cả` trong `SolutionsView.tsx` (lưu/khôi phục trạng thái tab qua `studyLessonRoute.ts`).
  - **Bỏ khối `Dẫn chứng & nguồn` trên UI Bài đọc**: Gỡ bỏ section `Dẫn chứng & nguồn` và pill `Nguồn` khỏi `StudyLessonPage.tsx` (vẫn bảo toàn dữ liệu kiểm chứng nguồn trong `unifiedLessons.data.ts`).
  - **Mở rộng lên 40 bài giảng cho phụ huynh (đủ 4 bài ở mỗi chủ đề trong 10 chủ đề)**: Bổ sung 16 bài giảng mới vào `lessonsCommunication.data.ts` (+2), `lessonsCognitionSensory.data.ts` (+9) và `lessonsEmotionSafety.data.ts` (+5), cập nhật `LESSON_SYMPTOM_MAP` & `LESSON_COMM_LEVELS_MAP` trong `materialSuitability.ts`, liên kết các trò chơi tương tác hiện có vào phần Ví dụ, và sinh thêm **112 clip `.mp3` tiếng Việt** mới nâng `vietnameseAudioManifest.ts` lên **713 mục**.
