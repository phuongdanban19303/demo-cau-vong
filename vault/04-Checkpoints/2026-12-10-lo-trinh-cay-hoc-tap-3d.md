# Checkpoint: Trang Lộ Trình Cây Học Tập 3D (Góc Bố Mẹ)

- **Ngày:** 2026-12-10
- **Spec:** [[02-Specs/lo-trinh-cay-hoc-tap-3d]]
- **Plan:** [[05-Plans/plan-lo-trinh-cay-hoc-tap-3d]]
- **Trạng thái:** Hoàn thành & Verified (`npm run verify` — 84/84 test files, 416/416 tests, build thành công)

## Tóm tắt thay đổi

1. **Feature mới `src/features/learning-path/`**:
   - `services/learningPathBuilder.ts`: Tự động gom 40 bài học chuẩn (`UNIFIED_LESSONS`) thành 10 cụm kỹ năng, chấm điểm phù hợp theo hồ sơ bé (`evaluateUnifiedLessonSuitability`), ưu tiên đưa cụm bé cần nhất lên đầu, và tạo cấu trúc nhánh cây (`single-left`, `single-right`, `pair`) + nút Cột mốc cuối cụm.
   - `components/PathGlyph3D.tsx` & `components/PathNode3D.tsx`: Bộ 10 icon 3D clay pastel + nút tròn nổi khối 3D với trạng thái `completed`, `current` (halo thở dịu nhẹ, tôn trọng `prefers-reduced-motion`), `upcoming` (khóa mềm).
   - `components/PathLessonSheet.tsx`: Bottom Sheet gọn khi chạm vào nút để xem chi tiết, trạng thái `Video · Đọc · Quiz` và nút **Học ngay**.
   - `components/LearningPathPage.tsx`: Trang riêng biệt toàn màn hình (Phương án B), tối giản chữ tối đa, tích hợp 4 ảnh nhân vật mascot 3D clay pastel (`src/assets/illustrations/learning-path/`) và mở `StudyLessonPage` nội tuyến (nút `Về lộ trình`).
   - `components/LearningPathEntryCard.tsx`: Thẻ lối vào nhân vật 3D cho `HomePage` (variant `home`) và `Góc Học Tập` (variant `compact`).
2. **Tích hợp điều hướng (Phương án B)**:
   - Giữ nguyên 4 tab dưới cùng (`Trang chủ`, `Góc Học Tập`, `Lịch học`, `Cài đặt`).
   - Mở trang Lộ trình toàn màn hình (`activeOverlay = 'learning-path'`, `hideBottomNav = true`) từ Trang chủ và Góc Học Tập.
3. **Tài liệu & Kiểm thử**:
   - User Story, Spec, Plan đã lưu trong `vault/`.
   - 6 test mới (`learningPathBuilder.test.ts` + `learningPath.test.tsx`) đạt 100%, toàn bộ 416/416 tests pass.

## Bản nâng cấp Tối ưu chống lan man & Gợi ý học thêm (Recommend)

- **Cây Trọng Tâm (Focus Path)**: Giới hạn tối đa **3 chặng ưu tiên cao nhất**, mỗi chặng tối đa **3 bài cốt lõi** (tổng 6–9 bài) kết hợp ưu tiên nền tảng cho mức hỗ trợ 2–3 / giao tiếp sớm.
- **Nhịp tuần nhẹ (`Tuần này`)**: Tự động đánh dấu 2 bài chưa xong đầu tiên (`▶ Học tiếp` và `Tuần này`).
- **Dải Gợi ý học thêm (`PathRecommendStrip`)**: Đề xuất 3 bài ngoài Cây Trọng Tâm dựa trên **Ghi nhanh 7 ngày gần nhất** (`dailyCheckIns`: ngủ, ăn uống, tiêu hóa, cảm xúc, giao tiếp), **Bước tiếp theo**, và **Bổ trợ theo lứa tuổi**.
- **Bỏ qua bài con đã làm tốt**: Nút `Con đã làm tốt · Bỏ qua` trong `PathLessonSheet` lưu qua `materialFeedback[id] = 'not-relevant'` để rút gọn cây tức thì.
- **Xác minh**: `typecheck`, `lint`, `format:check`, **10/10 tests `learning-path`**, và `vite build` đều pass.
