# Spec: Trang Lộ Trình Cây Học Tập 3D (Góc Bố Mẹ)

> **Ngày:** 2026-12-10
> **Trạng thái:** Approved (User chốt Phương án B + Tự động sắp xếp theo hồ sơ bé)
> **Feature slice:** `src/features/learning-path/`

---

## 1. Mục tiêu & Phạm vi

Xây dựng trang **Lộ trình Cây Học Tập 3D** riêng biệt cho Góc Bố Mẹ:

- **Điều hướng (Phương án B):** Giữ nguyên 4 tab cố định (`Trang chủ`, `Góc Học Tập`, `Lịch học`, `Cài đặt`). Mở trang Lộ trình toàn màn hình qua `activeOverlay = 'learning-path'` (ẩn thanh bottom nav) từ:
  1. Thẻ lối vào nhân vật 3D trên **Trang chủ** (`HomePage`).
  2. Nút lối vào nhanh trên đầu **Góc Học Tập** (`SolutionsView` / tab `materials`).
- **Tự động cá nhân hóa:** Xây dựng từ 24 bài học chuẩn (`UNIFIED_LESSONS`) và bộ chấm điểm `evaluateUnifiedLessonSuitability`. Các cụm kỹ năng được sắp xếp **ưu tiên cụm bé cần nhất lên đầu**.
- **Tối giản chữ (Minimal Text):** Trên bản đồ cây chỉ hiện **Icon 3D + nhãn siêu ngắn (2–4 từ) + hình ảnh nhân vật 3D clay pastel**. Chi tiết bài học chỉ hiển thị trong **Bottom Sheet** khi người dùng chạm vào nút.
- **Cấu trúc Cây có nhánh nhỏ:** Thân chính dọc theo từng cụm, cành cong SVG nối sang các nhánh trái / nhánh phải / nhánh đôi song song, kết thúc mỗi cụm bằng nút **Cột mốc Sao 3D**.
- **Học liền mạch & Khóa mềm:** Chạm bất kỳ nút nào đều mở được Bottom Sheet và bấm **"Học ngay"** để mở trực tiếp `StudyLessonPage` ngay trong luồng trang Lộ trình; bấm quay lại sẽ trở về đúng bản đồ cây với trạng thái tiến độ cập nhật tức thì.

---

## 2. Kiến trúc & Dữ liệu

### 2.1. Feature mới: `src/features/learning-path/`

```text
src/features/learning-path/
├── components/
│   ├── LearningPathPage.tsx          # Trang toàn màn hình Cây Lộ Trình + StudyLessonPage nội tuyến
│   ├── LearningPathPage.module.css   # Giao diện 3D clay pastel, đường cây SVG, responsive, reduced-motion
│   ├── PathNode3D.tsx                # Nút tròn 3D nổi khối (completed / current / upcoming / milestone)
│   ├── PathLessonSheet.tsx           # Bottom Sheet gọn khi chạm nút bài học
│   └── LearningPathEntryCard.tsx     # Thẻ lối vào nhân vật 3D dùng cho Trang chủ & Góc Học Tập
├── data/
│   └── pathVisuals.data.ts           # Cấu hình màu pastel, nhãn siêu ngắn (2-3 từ), icon 3D & mascot cho 10 topic
├── services/
│   ├── learningPathBuilder.ts        # Thuật toán gom cụm, xếp hạng ưu tiên theo hồ sơ bé, tạo layout nhánh cây
│   └── learningPathBuilder.test.ts   # Unit test (TDD)
├── types/
│   └── learningPath.types.ts         # Kiểu dữ liệu Cluster, BranchRow, PathNode, LearningPathTree
├── learningPath.test.tsx             # Component & integration test (TDD)
└── index.ts                          # Barrel export
```

### 2.2. Thuật toán xây dựng Cây (`buildLearningPathTree`)

1. **Đầu vào:** `lessons` (`UNIFIED_LESSONS`), `matchInput` (`ChildMaterialMatchInput` từ hồ sơ bé), `completedVideoIds`, `completedReadingIds`, `passedMaterialQuizIds`, `viewedMaterialIds`.
2. **Đánh giá từng bài:**
   - Gọi `evaluateUnifiedLessonSuitability(lesson, matchInput)` lấy `score`, `isSuitable`, `fitSummaryText`.
   - Kiểm tra độ tuổi `lessonMatchesAge(lesson, studyAge)`.
   - Tính tiến độ từng bài bằng `computeUnifiedProgress(...)`: một bài được tính là `completed` khi `done` (hoặc `videoDone || readingDone || quizDone` theo đúng chuẩn `computeUnifiedProgress`).
3. **Gom theo cụm (`topicId`) & Xếp hạng ưu tiên cụm:**
   - Mỗi cụm gồm các bài thuộc cùng `topicId`, sắp xếp bài trong cụm theo: phù hợp độ tuổi → `score` giảm dần → thứ tự gốc.
   - Điểm ưu tiên của cụm = `max(score) * 2 + avg(score) + (có bài isSuitable ? 25 : 0) + (ưu tiên nền tảng mặc định khi chưa có hồ sơ)`.
   - Sắp xếp các cụm theo điểm ưu tiên giảm dần → **cụm bé cần nhất luôn nằm trên cùng**.
4. **Phân nhánh kiểu Cây (`BranchRow[]`) trong từng cụm:**
   - Bài 1 (cốt lõi nhất của cụm): nhánh đơn rẽ trái hoặc phải (`single-left` / `single-right`).
   - Nếu còn từ 2 bài trở lên: ghép cặp thành nhánh đôi song song (`pair`) rẽ 2 bên thân cây, giúp hình dáng giống cây phân nhánh rõ ràng và gọn chiều dọc.
   - Bài lẻ còn lại: nhánh đơn xen kẽ phía ngược lại.
   - Kết thúc mỗi cụm: nút `milestone` (Cột mốc Sao 3D) ở chính giữa thân cây, trạng thái `completed` khi tất cả bài trong cụm đã hoàn thành.
5. **Xác định nút `current`:**
   - Bài học **đầu tiên chưa hoàn thành** theo thứ tự duyệt từ trên xuống dưới trên toàn bộ cây được đánh dấu `status: 'current'`.

---

## 3. Quy chuẩn UI / UX & Dịu giác quan

- **Màu sắc:** Pastel dịu mắt theo từng cụm (Sky Blue, Mint Green, Warm Butter, Soft Lavender, Peach Blossom). Không dùng đỏ cảnh báo gắt, không có cơ chế phạt mất chuỗi.
- **Chuyển động:** Nút `current` có nhịp thở halo chậm (`3.2s`), tôn trọng `@media (prefers-reduced-motion: reduce)` và `MotionConfig reducedMotion="user"`.
- **Tối giản text:**
  - Thanh đầu trang: Nút quay lại + biểu tượng sao (`3/24 ★`) + pill tuổi bé + nút nhảy nhanh về bài đang học (`▶`).
  - Header cụm: Icon 3D + tên cụm ngắn (`<= 3` từ) + chấm tiến độ tròn.
  - Nút bài học: Icon 3D nổi khối (`button` có độ dày 3D mềm) + nhãn ngắn (`<= 4` từ).
  - Bottom Sheet: Chỉ hiện tên bài, 1 dòng lý do ngắn (nếu phù hợp), 3 icon trạng thái `Video · Đọc · Quiz` và nút **"Học ngay"**.

---

## 4. Tiêu chí Nghiệm thu

- `npm run verify` pass 100% (typecheck, lint, format:check, unit/component tests, build).
- Không vi phạm feature isolation (chỉ import qua `@/features/<feature>`).
- Không có `TODO`, `FIXME`, `console.log`, `any`.
