# Spec: Tích hợp bài học theo dấu hiệu cá nhân hóa & Theo dõi thay đổi qua các tuần / giai đoạn

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-02

## 1. Mục tiêu & Ngữ cảnh

Thay vì tách **Luồng Demo Kén ăn (5 bước)** thành một luồng độc lập ở trang **Hôm nay**, nội dung can thiệp kén ăn và bài học theo dấu hiệu của bé được tích hợp thẳng vào 4 chức năng chính của ứng dụng:

1. **Học liệu (`SolutionsView`)**: Cá nhân hóa và ưu tiên các bài học khớp với **dấu hiệu cụ thể của con** từ Bước 1 (bao gồm **SOS 6 nấc & Khay 80/20**, **Nối chuỗi thực phẩm Food Chaining**, **Tư thế 90–90–90 & Thang Bristol** và các nhóm kỹ năng khác), kèm câu hỏi kiểm tra nhanh hiểu đúng ngay trong chi tiết bài học.
2. **Lịch tập (`RoadmapView` & `roadmaps.data.ts`)**: Gắn nhãn **Giai đoạn** cho từng tuần (`Giai đoạn 1: Làm quen & An toàn`, `Giai đoạn 2: Tập thử & Mở rộng`, `Giai đoạn 3: Duy trì & Tự lập`) và phân tầng bài thực hành theo tuần/giai đoạn.
3. **Tiến bộ (`ProgressView` & `progressCalculator.ts`)**: Bổ sung khối **Thay đổi qua các tuần & giai đoạn** tổng hợp tỉ lệ tự làm, đạt gồm hỗ trợ, số buổi hoàn thành và quan sát hành vi/dấu hiệu theo từng tuần/giai đoạn kèm mức chênh lệch so với Tuần 1 (và nút nạp dữ liệu minh họa nhiều tuần).
4. **Hôm nay (`ParentTodayView`)**: Gỡ bỏ nút mở luồng demo 5 bước tách rời để giữ màn hình Hôm nay tập trung vào các việc cần làm trong ngày.

## 2. Yêu cầu chức năng (Functional Requirements)

- [ ] **Gỡ luồng tách rời trên Hôm nay**: `ParentTodayView` trong `DemoShell` không còn thẻ `Mở Luồng Demo Kén ăn (5 bước)`.
- [ ] **Học liệu cá nhân hóa theo dấu hiệu (`SolutionsView` & `solutions.data.ts`)**:
  - Bổ sung bài học `sol-gi-3` (**Nối chuỗi thực phẩm Food Chaining**) vào `LEARNING_MATERIALS` và `RECOMMENDATION_RULES`.
  - Nhận `observedSymptoms` và `childName` từ `DemoShell`: đánh dấu badge **`Khớp dấu hiệu: ...`** cho các bài khớp với dấu hiệu của bé và sắp xếp lên đầu danh sách.
  - Trong modal chi tiết bài học có mục **Kiểm tra nhanh hiểu đúng** (khi bài học có câu hỏi đi kèm) để phụ huynh củng cố kiến thức.
- [ ] **Giai đoạn theo tuần trong Lịch tập (`RoadmapView` & `roadmaps.data.ts`)**:
  - Hiển thị badge **Giai đoạn** tương ứng với `Tuần` đang chọn (`Tuần 1` → Giai đoạn 1, `Tuần 2–3` → Giai đoạn 2, `Tuần 4+` → Giai đoạn 3).
  - Kế hoạch kén ăn nhiều tuần phân bổ bài theo giai đoạn (làm quen khay 80/20 → nối chuỗi Food Chaining → mở rộng đa dạng & duy trì Bristol).
- [ ] **Theo dõi thay đổi qua các tuần & giai đoạn trong Tiến bộ (`ProgressView` & `progressCalculator.ts`)**:
  - Hàm `buildWeeklyStageProgression` tổng hợp theo từng tuần (`Tuần 1..N`) và giai đoạn (`Giai đoạn 1..3`): số buổi, `% tự làm`, `% đạt gồm hỗ trợ`, quan sát dấu hiệu, và chênh lệch (`+Δ%`) so với Tuần 1.
  - Hiển thị mục **Thay đổi qua các tuần & giai đoạn** trong `ProgressView`, hỗ trợ nút nạp dữ liệu mẫu nhiều tuần (`Tạo dữ liệu mẫu nhiều tuần`) khi chưa có lịch sử dài ngày.

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **Given** phụ huynh hoàn thành Bước 1 với dấu hiệu `Kén ăn theo màu/vị` và `Táo bón / đầy hơi`, **When** vào **Học liệu**, **Then** các bài học liên quan (`Khay 80/20 / SOS Feeding`, `Nối chuỗi thực phẩm Food Chaining`, `Nhật ký Tiêu hóa Bristol`) hiển thị badge `Khớp dấu hiệu` và nằm đầu danh sách, đồng thời có phần **Kiểm tra nhanh** khi mở bài học.
- [ ] **Given** phụ huynh vào **Lịch tập**, **When** chuyển giữa `Tuần 1`, `Tuần 2`, `Tuần 4`, **Then** hiển thị nhãn giai đoạn tương ứng (`Giai đoạn 1`, `Giai đoạn 2`, `Giai đoạn 3`).
- [ ] **Given** bé có nhật ký thực hành ở Tuần 1 (tự làm 25%) và Tuần 2 (tự làm 75%), **When** mở **Tiến bộ**, **Then** mục **Thay đổi qua các tuần & giai đoạn** hiển thị cả Tuần 1 (Giai đoạn 1) và Tuần 2 (Giai đoạn 2) cùng mức cải thiện `+50% so với Tuần 1`.
- [ ] **Given** trang **Hôm nay** trong `App`, **Then** không còn nút `Mở Luồng Demo Kén ăn (5 bước)` tách rời; luồng cá nhân hóa kén ăn hoạt động xuyên suốt Bước 1 → Học liệu → Lịch tập → Tiến bộ.

## 4. Thiết kế kỹ thuật & Ranh giới

- `src/features/solutions/data/solutions.data.ts`, `src/features/solutions/components/SolutionsView.tsx`
- `src/features/assessment/data/recommendations.data.ts`
- `src/features/roadmap/data/roadmaps.data.ts`, `src/features/roadmap/components/RoadmapView.tsx`
- `src/features/progress/services/progressCalculator.ts`, `src/features/progress/components/ProgressView.tsx`
- `src/features/demo-shell/components/DemoShell.tsx`, `src/features/demo-shell/components/ParentTodayView.tsx`
