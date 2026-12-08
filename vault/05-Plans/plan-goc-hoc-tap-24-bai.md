# Plan: Biên tập lại Góc Học Tập — 24 Bài giảng chung trong 10 Chủ đề

- **Trạng thái**: Implemented
- **Ngày lập**: 2026-12-08
- **Spec liên quan**: [goc-hoc-tap-24-bai.md](../02-Specs/goc-hoc-tap-24-bai.md)
- **Tuân thủ**: `AGENTS.md` (TDD Red → Green → Refactor, Feature Isolation, No-Placeholder, Checkpoint)

---

## 1. Mục tiêu thay đổi

Hợp nhất 79 nguồn (`23` `sol-*`, `40` `sheet-bt*`, `16` `study-*`) thành **24 bài giảng chung** trong **10 chủ đề**, hoàn thiện danh mục 2D pastel, trang chi tiết 3 tab đồng bộ (Video/Mô phỏng 2D, Bài đọc 6 khối có ví dụ tương tác & dẫn chứng `docs/`, Trắc nghiệm khóa kép), tương thích ngược toàn bộ `?bai=<mã-cũ>`, trạng thái lưu, lịch sử hồ sơ và hoạt động `Lịch tập`.

---

## 2. Danh sách File dự kiến thay đổi

| File                                                                                            | Mục đích                                                                                                         |
| :---------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------- |
| `src/assets/cards/*.svg`, `src/assets/illustrations.ts`, `src/components/ui/PlayfulSticker.tsx` | Thêm sticker `'visual-cognition'` và minh họa 2D pastel cho chủ đề mới & các bài giảng                           |
| `src/features/solutions/types/solution.types.ts`, `studyLesson.types.ts`                        | Bổ sung `StudyTopicId` (`'visual-cognition'`), kiểu `UnifiedLesson`, `LegacySourceMapping`                       |
| `src/features/solutions/data/studyTopics.data.ts`                                               | Cấu hình đủ 10 chủ đề                                                                                            |
| `src/features/solutions/data/legacySourceMap.data.ts`                                           | Ánh xạ đủ 79 mã cũ → 24 `lessonId` + `targetSection`/`exampleId` + tên cũ để tìm kiếm                            |
| `src/features/solutions/data/unifiedLessons.data.ts`                                            | Dữ liệu đầy đủ 24 bài giảng (mô phỏng 2D/video, bài đọc 6 khối, ví dụ theo mức, nguồn kiểm chứng, quiz)          |
| `src/features/solutions/services/studyLessonRoute.ts`                                           | Lưu/khôi phục `searchQuery` & `ageFilter`, giải mã `?bai=<mã-cũ>`                                                |
| `src/features/solutions/services/materialSuitability.ts`                                        | Đánh giá mức độ phù hợp theo hồ sơ cho 24 bài + tổng hợp từ 79 mã nguồn                                          |
| `src/features/solutions/services/unifiedCatalog.ts`                                             | Helper tìm kiếm không dấu/tên cũ/BT, lọc tuổi/chủ đề/đã lưu, gộp saved IDs & tính tiến độ                        |
| `src/features/solutions/components/DemoVideoStage.tsx`                                          | Hỗ trợ mô phỏng 2D theo tình huống từng bài, nhãn `Mô phỏng`, Ca 16 V5, Ca lâm sàng 2, dừng khi rời tab          |
| `src/features/solutions/components/StudyLessonPage.tsx`                                         | Mẫu trang chi tiết thống nhất 3 tab (`Video`, `Bài đọc` 6 khối + chọn ví dụ + `Bắt đầu cùng con`, `Trắc nghiệm`) |
| `src/features/solutions/components/TopicFilterModal.tsx`                                        | Thêm chọn độ tuổi (pill) và đủ 10 chủ đề                                                                         |
| `src/features/solutions/components/SolutionsView.tsx`                                           | Danh mục 24 bài chung, tìm kiếm không dấu, khôi phục bộ lọc/từ khóa/trang/cuộn/tiêu điểm, bỏ lưu sạch            |
| `src/features/solutions/components/StudyCatalog.module.css`, `src/styles/index.css`             | CSS cho 6 khối bài đọc, chọn ví dụ, mở rộng diễn giải/ví dụ bổ sung, responsive 320px & `prefers-reduced-motion` |
| `src/features/demo-shell/types/familyState.types.ts`, `familyStateStorage.ts`, `DemoShell.tsx`  | Lưu `completedReadingIds` theo hồ sơ, gộp/xóa sạch `savedMaterialIds` cũ, mở `onStartActivity`                   |
| `src/features/solutions/**/*.test.ts(x)`, `src/App.test.tsx`                                    | Bộ test TDD đầy đủ cho 79 ID, 24 bài, 10 chủ đề, tìm kiếm, route cũ, saved, khôi phục, quiz, `Lịch tập`          |

---

## 3. Thứ tự TDD (Red → Green → Refactor)

1. **Pha Red**: Viết test trong `src/features/solutions/services/unifiedCatalog.test.ts`, `materialSuitability.test.ts`, `SolutionsView.test.tsx` kiểm tra:
   - Ánh xạ đủ 79 mã cũ (`23` `sol-*` + `40` `sheet-bt*` + `16` `study-*`) về 24 bài & 10 chủ đề.
   - Đếm từ thẻ (`<= 7` tiêu đề, `<= 12` mô tả), tìm kiếm tên cũ / không dấu / BT, lọc tuổi & `Nhận thức trực quan`.
   - Route `?bai=<mã-cũ>` mở đúng bài & ví dụ, gộp/xóa `savedMaterialIds` không hồi sinh, giữ lịch sử cũ và tính tiến độ bài mới độc lập.
   - 2 bài mẫu (`Nhận biết và ghép đôi` + `Báo nhu cầu và xin nghỉ`) và toàn bộ 24 bài mở được 3 tab, khóa kép quiz, nút `Bắt đầu cùng con` ở ví dụ ghép tất (`cog-match-socks`).
   - Chạy `npm.cmd run test` xác nhận fail đúng các test mới.
2. **Pha Green**:
   - Triển khai trước 2 bài mẫu (`lesson-recognize-match-pairs` và `lesson-signal-needs-break`) cùng khung UI chung, kiểm tra toàn bộ luồng.
   - Triển khai đủ 22 bài còn lại đã đối chiếu nguồn `docs/`.
   - Hoàn thiện `SolutionsView`, `TopicFilterModal`, `DemoVideoStage`, `StudyLessonPage`, `DemoShell`, `familyStateStorage`.
3. **Pha Refactor & `/test`**:
   - Tách helper gọn sạch, kiểm tra zero placeholder (`TODO`, `FIXME`, `any`, `console.log`), chạy `npm.cmd run format` và `npm.cmd run verify`.
   - Kiểm tra responsive 320 px+, zoom 200%, bàn phím, `prefers-reduced-motion`, và luồng `sol-cog-socks` từ cả ví dụ bài mới lẫn `Lịch tập`.

---

## 4. Phân công Subagent

- `browser` (hoặc kiểm thử trình duyệt cục bộ): Kiểm tra hiển thị 320 px, zoom 200%, bàn phím, `prefers-reduced-motion` và luồng mở học cả 24 bài khi `vite preview` chạy.
