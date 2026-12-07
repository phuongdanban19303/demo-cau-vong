# Checkpoint — Tối ưu Góc Học Tập: 3 tab khóa kép Quiz, Modal lọc 3D, tuổi gọn & phân trang

- **Ngày tạo**: 2026-12-07
- **User Story**: [toi-uu-goc-hoc-tap-1-trang-3d-pastel.md](../06-User-Stories/toi-uu-goc-hoc-tap-1-trang-3d-pastel.md)
- **Spec**: [toi-uu-goc-hoc-tap-1-trang-3d-pastel.md](../02-Specs/toi-uu-goc-hoc-tap-1-trang-3d-pastel.md)

## Các thay đổi đã thực hiện

1. **Đồng bộ mở toàn bộ học liệu sang 1 trang mới (`MaterialLessonPage` & `StudyLessonRouteView`)**:
   - Toàn bộ 62 học liệu thực hành (`LEARNING_MATERIALS` + 40 bài `SHEET_EXERCISES`) và các bài `STUDY_LESSONS` đều mở ra **1 trang mới thống nhất** (`MaterialLessonPage` / `StudyLessonPage`) với nút quay lại `← Về danh mục`, tiêu đề riêng, banner thực hành (nếu có) và URL `?bai=<id>` (hoặc state fallback khi standalone), bỏ hẳn popup `<Modal variant="sheet">`.
   - Khôi phục đúng tab lọc, chủ đề, phân trang và focus thẻ học liệu khi bấm `← Về danh mục`.

2. **Đồng bộ 3 tab (Video · Bài đọc · Trắc nghiệm), Khóa kép & Giao diện Quiz thống nhất (`LearningMaterialDetail.tsx`, `StudyLessonPage.tsx`, `MaterialQuizPanel.tsx`)**:
   - Mọi trang học liệu đều dùng chung 3 tab: **Video**, **Bài đọc**, **Trắc nghiệm**.
   - Tab **Trắc nghiệm** chỉ mở khóa khi đã hoàn thành **CẢ Video VÀ Bài đọc**; sau khi mở khóa đều dùng chung `MaterialQuizPanel` (step pills theo số câu thực tế, thanh tiến độ, option card A/B/C/D, `Câu trước` / `Câu tiếp` / `Kiểm tra kết quả` / `Làm lại quiz`).

3. **Thống kê tiến độ chuẩn & ngắn gọn (`SolutionsView.tsx`)**:
   - Gom thống kê thành **2 pill ngắn gọn, đồng nhất mẫu số** trên tổng `allEntries.length` (bao gồm cả `STUDY_LESSONS` đúng tuổi): `Đã học X/Y` và `Đạt quiz X/Y`.

4. **Tối ưu giao diện bên trong trang học liệu, Bài đọc dạng câu chuyện & Modal lọc 3D gọn (`LearningMaterialDetail.tsx`, `StudyLessonPage.tsx`, `TopicFilterModal.tsx`, `StudyCatalog.module.css`, `index.css`)**:
   - Bỏ hộp `Vì sao phù hợp` (đã hiển thị trên thẻ ngoài) và mô tả phía trên 3 tab trong trang chi tiết học liệu.
   - Chỉnh thanh tab `Video · Bài đọc · Trắc nghiệm`, nút hành động video (`Thuyết minh` / `Phát bài minh họa`) và `Lưu bài` gọn gàng trên 1 hàng (`white-space: nowrap`), không tràn viền hay rớt dòng chữ `Trắc nghiệm`.
   - Làm mới tab **Bài đọc** trên cả `StudyLessonPage` và `LearningMaterialDetail` theo phong cách **sách truyện minh họa 3D pastel** có khung tranh, thẻ `Cảnh 1 / Cảnh 2` và thẻ bước có icon trực quan; gỡ bỏ hoàn toàn nhãn nguồn `Đánh thức ngôn ngữ ở trẻ tự kỷ...` / `đánh thức 2.pdf...`.
   - Thu gọn Modal lọc chủ đề (`TopicFilterModal`) thành lưới 2 cột 3D pastel đồng nhất trên cả màn hình nhỏ để hiển thị vừa vặn không cần cuộn dài.

5. **Thanh lọc 2 tab + Nút icon phễu Modal 3D đa chủ đề (`TopicFilterModal.tsx`, `CuteFunnel3DIcon.tsx`)**:
   - Thanh lọc chính chỉ còn **2 tab** (`Phù hợp với [Tên bé]` và `Tất cả`) + **1 nút icon phễu cute 3D**.
   - Bấm nút phễu mở **Modal 3D có hiệu ứng animation** (`framer-motion` + `prefers-reduced-motion`) cho phép bật/tắt `Đã lưu` và **chọn nhiều chủ đề cùng lúc** trong 9 chủ đề.

6. **Badge độ tuổi gọn, Phân trang 6 bài/trang & Học liệu Video Ca lâm sàng 2 (`SolutionsView.tsx`, `DemoVideoStage.tsx`, `solutions.data.ts`)**:
   - Độ tuổi hiển thị gọn thành 1 pill nhỏ (`Độ tuổi học liệu: ...`), không dropdown `<select>`.
   - Phân trang cố định `6` học liệu/trang (`Trang X/Y`, `Trang trước`, `Trang sau`, số trang), tự về trang 1 khi đổi lọc/tìm kiếm.
   - Bổ sung học liệu **Gợi âm ngắn với bong bóng** (`sol-speech-ca2`, chủ đề `Tập nói & Diễn đạt`) phát trực tiếp video `Lark20261207-210046.mp4` (`<video controls />`), đầy đủ bài đọc thực hành và quiz 5 câu tương ứng.

7. **Thanh điều hướng Icon-Only nổi 3D pastel & Pill báo trang hiện tại (`ParentMobileShell.tsx`, `index.css`)**:
   - Thanh điều hướng dưới đáy chỉ hiển thị **4 icon gọn gàng** trong dock bo tròn nổi, bỏ chữ dưới icon (vẫn giữ `aria-label` và `title` chuẩn accessibility); icon đang chọn nổi khối pastel 3D + chấm chỉ báo.
   - Phần header phía trên bổ sung pill `Trang hiện tại: ...` (`mobile-active-page-pill`) kèm icon đồng bộ để người dùng luôn biết rõ đang ở trang nào; đổi tiêu đề thẻ nội dung tại `SolutionsView.tsx` thành `Kho học liệu cùng con` để không bị đúp chữ `Góc Học Tập`.
   - Tab `Trắc nghiệm` hiển thị icon tích xanh `(Đã hoàn thành)` khi đã qua và nút `Làm lại quiz` luôn hiển thị để phụ huynh có thể làm lại bất kỳ lúc nào.

8. **Bổ sung Chương 7: Phương pháp giáo dục trẻ vào Cẩm nang (`autismGuideBook.data.ts`, `AutismFlipBookDialog.tsx`)**:
   - Thêm chương `Phương pháp giáo dục trẻ` (7 chương ngắn) trình bày 5 phương pháp can thiệp được y khoa công nhận (`NDBIs & ESDM`, `ABA & PRT`, `PECS & AAC`, `TEACCH`, `SLP & OT`), kèm ví dụ phối hợp hằng ngày và trích dẫn bài nghiên cứu được bình duyệt trên PubMed (`Schreibman & Dawson, 2015`; `AAP Clinical Report — Hyman et al., 2020`).

## Kết quả Verification

- `npm run format` và `npm run verify` (`typecheck` + `lint` + `format:check` + `vitest` + `vite build`).
